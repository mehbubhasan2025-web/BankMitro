/**
 * RechargeDaddy Callback/Webhook Handler
 * 
 * POST /api/sms_recharge/rechdaddyback
 * 
 * This endpoint receives transaction status updates from RechargeDaddy.
 * Configure this URL in your RechargeDaddy dashboard as the callback URL.
 * 
 * Callback URL: http://bankmitro.in/api/sms_recharge/rechdaddyback
 */

import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, walletTransactions, users, commissionPackages } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

interface RechargeDaddyCallback {
  txn_id?: string;           // RechargeDaddy transaction ID
  status?: string;           // success, failed, pending
  operator_ref?: string;     // Operator reference number
  amount?: string;           // Transaction amount
  message?: string;          // Status message
  timestamp?: string;        // Callback timestamp
  // Additional fields that might be sent
  mobile?: string;
  operator?: string;
  type?: string;
}

export default async function handler(req: Request, res: Response) {
  try {
    console.log('[RechargeDaddy Callback] Received:', JSON.stringify(req.body, null, 2));

    const callbackData: RechargeDaddyCallback = req.body;

    // Validate required fields
    if (!callbackData.txn_id || !callbackData.status) {
      console.error('[RechargeDaddy Callback] Missing required fields:', callbackData);
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: txn_id and status',
      });
    }

    // Find transaction by external reference
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.externalRef, callbackData.txn_id))
      .limit(1);

    if (!transaction) {
      console.error('[RechargeDaddy Callback] Transaction not found:', callbackData.txn_id);
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    console.log('[RechargeDaddy Callback] Found transaction:', {
      id: transaction.id,
      transactionId: transaction.transactionId,
      currentStatus: transaction.status,
      newStatus: callbackData.status,
    });

    // Map RechargeDaddy status to our status
    let newStatus: 'pending' | 'success' | 'failed' = 'pending';
    if (callbackData.status.toLowerCase() === 'success') {
      newStatus = 'success';
    } else if (callbackData.status.toLowerCase() === 'failed' || callbackData.status.toLowerCase() === 'failure') {
      newStatus = 'failed';
    }

    // Update transaction status
    await db
      .update(transactions)
      .set({
        status: newStatus,
        metadata: JSON.stringify({
          ...JSON.parse(transaction.metadata || '{}'),
          operatorRef: callbackData.operator_ref,
          callbackMessage: callbackData.message,
          callbackTimestamp: callbackData.timestamp || new Date().toISOString(),
        }),
      })
      .where(eq(transactions.id, transaction.id));

    console.log('[RechargeDaddy Callback] Transaction updated:', {
      id: transaction.id,
      status: newStatus,
    });

    // Handle success - credit commission
    if (newStatus === 'success') {
      await processCommission(transaction);
    }

    // Handle failure - refund if not already refunded
    if (newStatus === 'failed' && transaction.status !== 'failed') {
      await processRefund(transaction);
    }

    // Send success response to RechargeDaddy
    return res.json({
      success: true,
      message: 'Callback processed successfully',
      transaction_id: transaction.transactionId,
    });
  } catch (error) {
    console.error('[RechargeDaddy Callback] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process callback',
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
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, transaction.userId))
      .limit(1);

    if (!user) {
      console.error('[Commission] User not found:', transaction.userId);
      return;
    }

    // Calculate commission
    let commissionAmount = 0;
    const transactionAmount = parseFloat(transaction.amount);
    const metadata = JSON.parse(transaction.metadata || '{}');
    const operator = metadata.operator?.toLowerCase();

    // Try package-based commission first
    if (user.commissionPackageId) {
      const [pkg] = await db
        .select()
        .from(commissionPackages)
        .where(eq(commissionPackages.id, user.commissionPackageId))
        .limit(1);

      if (pkg && pkg.configuration) {
        const config = JSON.parse(pkg.configuration);
        let rateConfig = null;

        // For recharge/DTH, try operator-specific rate first
        if ((transaction.service === 'recharge' || transaction.service === 'dth') && operator) {
          rateConfig = config[transaction.service]?.[operator];
        }

        // Fall back to generic service rate
        if (!rateConfig) {
          rateConfig = config[transaction.service];
        }

        if (rateConfig) {
          // Check amount range
          const minAmount = parseFloat(rateConfig.minAmount || '0');
          const maxAmount = parseFloat(rateConfig.maxAmount || '999999');

          if (transactionAmount >= minAmount && transactionAmount <= maxAmount) {
            const rateValue = parseFloat(rateConfig.rateValue || '0');

            if (rateConfig.rateType === 'percentage') {
              commissionAmount = (transactionAmount * rateValue) / 100;
            } else if (rateConfig.rateType === 'flat') {
              commissionAmount = rateValue;
            }

            // Handle surcharge (negative commission)
            if (rateConfig.type === 'surcharge') {
              commissionAmount = -Math.abs(commissionAmount);
            }

            console.log('[Commission] Calculated from package:', {
              packageId: pkg.id,
              service: transaction.service,
              operator,
              rateType: rateConfig.rateType,
              rateValue,
              amount: transactionAmount,
              commission: commissionAmount,
            });
          }
        }
      }
    }

    // If no commission calculated, skip
    if (commissionAmount === 0) {
      console.log('[Commission] No commission configured for this transaction');
      return;
    }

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
      type: commissionAmount >= 0 ? 'credit' : 'debit',
      amount: Math.abs(commissionAmount).toFixed(2),
      balanceBefore: currentBalance.toFixed(2),
      balanceAfter: newBalance.toFixed(2),
      description: `Commission for ${transaction.service} transaction #${transaction.transactionId}`,
      metadata: JSON.stringify({
        transactionId: transaction.transactionId,
        service: transaction.service,
        operator,
        commissionType: commissionAmount >= 0 ? 'commission' : 'surcharge',
      }),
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

    // Get user details
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, transaction.userId))
      .limit(1);

    if (!user) {
      console.error('[Refund] User not found:', transaction.userId);
      return;
    }

    // Check if already refunded
    const existingRefund = await db
      .select()
      .from(walletTransactions)
      .where(
        and(
          eq(walletTransactions.userId, transaction.userId),
          eq(walletTransactions.type, 'credit')
        )
      )
      .limit(100);

    const alreadyRefunded = existingRefund.some((wt) => {
      const desc = wt.description.toLowerCase();
      return desc.includes('refund') && desc.includes(transaction.transactionId);
    });

    if (alreadyRefunded) {
      console.log('[Refund] Already refunded:', transaction.transactionId);
      return;
    }

    // Refund amount to wallet
    const refundAmount = parseFloat(transaction.amount);
    const currentBalance = parseFloat(user.walletBalance);
    const newBalance = currentBalance + refundAmount;

    await db
      .update(users)
      .set({ walletBalance: newBalance.toFixed(2) })
      .where(eq(users.id, user.id));

    // Create wallet transaction
    await db.insert(walletTransactions).values({
      userId: user.id,
      type: 'credit',
      amount: refundAmount.toFixed(2),
      balanceBefore: currentBalance.toFixed(2),
      balanceAfter: newBalance.toFixed(2),
      description: `Refund for failed ${transaction.service} transaction #${transaction.transactionId}`,
      metadata: JSON.stringify({
        transactionId: transaction.transactionId,
        service: transaction.service,
        reason: 'Transaction failed',
      }),
    });

    console.log('[Refund] ✅ Processed:', {
      userId: user.id,
      amount: refundAmount,
      balanceBefore: currentBalance,
      balanceAfter: newBalance,
    });
  } catch (error) {
    console.error('[Refund] Error:', error);
  }
}
