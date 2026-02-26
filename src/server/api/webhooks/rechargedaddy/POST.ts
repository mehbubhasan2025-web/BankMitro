/**
 * RechargeDaddy Webhook Handler
 * 
 * Receives transaction status updates from RechargeDaddy API
 * for Recharge, DTH, and BBPS services.
 * 
 * Updates transaction status and credits commission to user wallet.
 */

import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, users, walletTransactions, commissionPackages } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

interface RechargeDaddyWebhook {
  txn_id: string;
  status: 'success' | 'pending' | 'failed' | 'refunded';
  operator_ref?: string;
  amount: string;
  timestamp?: string;
  message?: string;
}

export default async function handler(req: Request, res: Response) {
  try {
    console.log('[RechargeDaddy Webhook] Received:', JSON.stringify(req.body, null, 2));

    const payload: RechargeDaddyWebhook = req.body;

    // Validate required fields
    if (!payload.txn_id || !payload.status) {
      console.error('[RechargeDaddy Webhook] Missing required fields');
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: txn_id, status',
      });
    }

    // Find transaction by external reference
    const txnList = await db
      .select()
      .from(transactions)
      .where(eq(transactions.externalRef, payload.txn_id))
      .limit(1);

    if (txnList.length === 0) {
      console.error('[RechargeDaddy Webhook] Transaction not found:', payload.txn_id);
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    const transaction = txnList[0];

    // Update transaction status
    await db
      .update(transactions)
      .set({
        status: payload.status as 'success' | 'pending' | 'failed',
        remarks: payload.message || `Status: ${payload.status}`,
        updatedAt: new Date(),
      })
      .where(eq(transactions.id, transaction.id));

    console.log('[RechargeDaddy Webhook] Transaction updated:', {
      id: transaction.id,
      transactionId: transaction.transactionId,
      status: payload.status,
    });

    // Process commission if transaction is successful
    if (payload.status === 'success') {
      await processCommission(transaction);
    }

    // Handle refund if transaction failed
    if (payload.status === 'failed' || payload.status === 'refunded') {
      await processRefund(transaction);
    }

    return res.json({
      success: true,
      message: 'Webhook processed successfully',
    });
  } catch (error) {
    console.error('[RechargeDaddy Webhook] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process webhook',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Process commission for successful transaction
 */
async function processCommission(transaction: any) {
  try {
    console.log('[Commission] Processing for transaction:', transaction.transactionId);

    // Get user details
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.id, transaction.userId))
      .limit(1);

    if (userList.length === 0) {
      console.error('[Commission] User not found:', transaction.userId);
      return;
    }

    const user = userList[0];
    const amount = parseFloat(transaction.amount);
    const service = transaction.service.toLowerCase();

    // Parse metadata
    let metadata = transaction.metadata;
    if (typeof metadata === 'string') {
      try {
        metadata = JSON.parse(metadata);
      } catch (e) {
        metadata = {};
      }
    }
    const operator = metadata?.operator || null;

    console.log('[Commission] Looking for commission:', {
      service,
      operator,
      amount,
      userRole: user.role,
      packageId: user.commissionPackageId,
    });

    let matchingSlab = null;

    // Check if user has a commission package assigned
    if (user.commissionPackageId) {
      const packageList = await db
        .select()
        .from(commissionPackages)
        .where(eq(commissionPackages.id, user.commissionPackageId))
        .limit(1);

      if (packageList.length > 0) {
        const pkg = packageList[0];
        let config: any = {};
        
        if (typeof pkg.configuration === 'string') {
          try {
            config = JSON.parse(pkg.configuration);
          } catch (e) {
            console.error('[Commission] Failed to parse package configuration');
          }
        } else if (pkg.configuration) {
          config = pkg.configuration;
        }

        // Find matching configuration in package
        if (config[service]) {
          const serviceConfig = config[service];

          // For recharge/dth, check operator-specific config
          if ((service === 'recharge' || service === 'dth') && operator && serviceConfig[operator]) {
            const operatorConfig = serviceConfig[operator];
            if (amount >= operatorConfig.minAmount && amount <= operatorConfig.maxAmount) {
              matchingSlab = {
                type: operatorConfig.type,
                rateType: operatorConfig.rateType,
                rateValue: operatorConfig.rateValue,
                source: 'package',
              };
            }
          }
          // For other services, use generic config
          else if (serviceConfig.minAmount !== undefined) {
            if (amount >= serviceConfig.minAmount && amount <= serviceConfig.maxAmount) {
              matchingSlab = {
                type: serviceConfig.type,
                rateType: serviceConfig.rateType,
                rateValue: serviceConfig.rateValue,
                source: 'package',
              };
            }
          }
        }
      }
    }

    if (!matchingSlab) {
      console.log('[Commission] No commission configuration found');
      return;
    }

    // Calculate commission
    let commissionAmount = 0;
    if (matchingSlab.rateType === 'percentage') {
      commissionAmount = (amount * parseFloat(matchingSlab.rateValue)) / 100;
    } else {
      commissionAmount = parseFloat(matchingSlab.rateValue);
    }

    // Apply commission or surcharge
    if (matchingSlab.type === 'surcharge') {
      commissionAmount = -commissionAmount;
    }

    if (commissionAmount === 0) {
      console.log('[Commission] Commission amount is zero, skipping');
      return;
    }

    console.log('[Commission] Calculated:', {
      amount: commissionAmount,
      type: matchingSlab.type,
      rateType: matchingSlab.rateType,
      rateValue: matchingSlab.rateValue,
    });

    // Credit commission to wallet
    const currentBalance = parseFloat(user.walletBalance);
    const newBalance = currentBalance + commissionAmount;

    await db
      .update(users)
      .set({ walletBalance: newBalance.toFixed(2) })
      .where(eq(users.id, user.id));

    // Create wallet transaction
    await db.insert(walletTransactions).values({
      userId: user.id,
      type: 'credit',
      amount: commissionAmount.toFixed(2),
      balanceBefore: currentBalance.toFixed(2),
      balanceAfter: newBalance.toFixed(2),
      description: `Commission for ${service} transaction #${transaction.transactionId}`,
    });

    console.log('[Commission] ✅ Credited:', {
      userId: user.id,
      amount: commissionAmount,
      balanceBefore: currentBalance,
      balanceAfter: newBalance,
    });
  } catch (error) {
    console.error('[Commission] Error:', error);
  }
}

/**
 * Process refund for failed transaction
 */
async function processRefund(transaction: any) {
  try {
    console.log('[Refund] Processing for transaction:', transaction.transactionId);

    // Check if already refunded
    if (transaction.status === 'refunded') {
      console.log('[Refund] Already refunded');
      return;
    }

    // Get user details
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.id, transaction.userId))
      .limit(1);

    if (userList.length === 0) {
      console.error('[Refund] User not found:', transaction.userId);
      return;
    }

    const user = userList[0];
    const amount = parseFloat(transaction.amount);
    const currentBalance = parseFloat(user.walletBalance);
    const newBalance = currentBalance + amount;

    // Credit refund to wallet
    await db
      .update(users)
      .set({ walletBalance: newBalance.toFixed(2) })
      .where(eq(users.id, user.id));

    // Create wallet transaction
    await db.insert(walletTransactions).values({
      userId: user.id,
      type: 'credit',
      amount: amount.toFixed(2),
      balanceBefore: currentBalance.toFixed(2),
      balanceAfter: newBalance.toFixed(2),
      description: `Refund for failed ${transaction.service} transaction #${transaction.transactionId}`,
    });

    console.log('[Refund] ✅ Credited:', {
      userId: user.id,
      amount,
      balanceBefore: currentBalance,
      balanceAfter: newBalance,
    });
  } catch (error) {
    console.error('[Refund] Error:', error);
  }
}
