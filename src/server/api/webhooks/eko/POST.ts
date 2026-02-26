import type { Request, Response } from 'express';
import crypto from 'crypto';
import { db } from '../../../db/client.js';
import { transactions, users, walletTransactions, commissionSlabs, commissionPackages } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getSecret } from '#airo/secrets';

/**
 * Eko Webhook Endpoint
 * Receives real-time transaction status updates from Eko
 * 
 * Security: HMAC-SHA256 signature verification
 * Services: AEPS, DMT, BBPS, Recharge, CMS, PAN Card
 * 
 * Features:
 * - Transaction status updates
 * - Automatic refunds on failure
 * - Commission processing on success
 * - Comprehensive logging
 * - Wallet reconciliation
 */

interface EkoWebhookPayload {
  client_ref_id: string;  // Our transaction ID
  tid: string;            // Eko transaction ID
  status: number;         // Transaction status code (0=Success, 1=Pending, 2=Failed, 3=Reversed)
  response_status_id: number;
  response_type_id: number;
  amount?: number;
  balance?: number;
  bank_ref_num?: string;
  message?: string;
  timestamp?: string;
  service_type?: string;  // AEPS, DMT, BBPS, etc.
  operator?: string;      // For recharge/DTH
}

interface WebhookLog {
  timestamp: string;
  transactionId: string;
  ekoTid: string;
  status: string;
  service: string;
  amount: number;
  userId: number;
  action: string;
  details: any;
}

// In-memory webhook log (consider moving to database for production)
const webhookLogs: WebhookLog[] = [];

function logWebhookEvent(log: WebhookLog) {
  webhookLogs.push(log);
  // Keep only last 1000 logs
  if (webhookLogs.length > 1000) {
    webhookLogs.shift();
  }
  console.log('[Webhook Event]', JSON.stringify(log, null, 2));
}

export default async function handler(req: Request, res: Response) {
  const startTime = Date.now();
  
  try {
    console.log('\n========== EKO WEBHOOK RECEIVED ==========');
    console.log('[Webhook] Timestamp:', new Date().toISOString());
    console.log('[Webhook] Headers:', JSON.stringify(req.headers, null, 2));
    console.log('[Webhook] Body:', JSON.stringify(req.body, null, 2));

    // Verify HMAC signature
    const signature = req.headers['x-eko-signature'] as string;
    if (!signature) {
      console.error('[Webhook] ❌ Missing signature header');
      return res.status(401).json({
        success: false,
        error: 'Missing signature',
      });
    }

    // Get Eko secret key for signature verification
    const secretKey = getSecret('EKO_SECRET_KEY');
    if (!secretKey) {
      console.error('[Webhook] ❌ EKO_SECRET_KEY not configured');
      return res.status(500).json({
        success: false,
        error: 'Webhook configuration error',
      });
    }

    // Verify signature
    const payload = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac('sha256', String(secretKey))
      .update(payload)
      .digest('hex');

    if (signature !== expectedSignature) {
      console.error('[Webhook] ❌ Invalid signature');
      console.error('[Webhook] Expected:', expectedSignature);
      console.error('[Webhook] Received:', signature);
      return res.status(401).json({
        success: false,
        error: 'Invalid signature',
      });
    }

    console.log('[Webhook] ✅ Signature verified successfully');

    // Parse webhook payload
    const data: EkoWebhookPayload = req.body;

    if (!data.client_ref_id) {
      console.error('[Webhook] ❌ Missing client_ref_id');
      return res.status(400).json({
        success: false,
        error: 'Missing transaction reference',
      });
    }

    // Find transaction in database
    const txnList = await db
      .select()
      .from(transactions)
      .where(eq(transactions.transactionId, data.client_ref_id))
      .limit(1);

    if (txnList.length === 0) {
      console.error('[Webhook] ❌ Transaction not found:', data.client_ref_id);
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
      });
    }

    const transaction = txnList[0];
    console.log('[Webhook] ✅ Found transaction:', {
      id: transaction.id,
      transactionId: transaction.transactionId,
      service: transaction.service,
      amount: transaction.amount,
      currentStatus: transaction.status,
      userId: transaction.userId,
    });

    // Map Eko status codes to our status
    let newStatus: 'pending' | 'success' | 'failed' = 'pending';
    let statusMessage = '';
    
    // Eko status codes:
    // 0 = Success
    // 1 = Pending
    // 2 = Failed
    // 3 = Reversed
    if (data.status === 0) {
      newStatus = 'success';
      statusMessage = 'Transaction completed successfully';
    } else if (data.status === 2) {
      newStatus = 'failed';
      statusMessage = data.message || 'Transaction failed';
    } else if (data.status === 3) {
      newStatus = 'failed';
      statusMessage = 'Transaction reversed';
    } else {
      statusMessage = 'Transaction pending';
    }

    console.log('[Webhook] Status mapping:', {
      ekoStatus: data.status,
      currentStatus: transaction.status,
      newStatus: newStatus,
      message: statusMessage,
    });

    // Only update if status has changed
    if (transaction.status === newStatus) {
      console.log('[Webhook] ℹ️  Status unchanged, skipping update');
      
      logWebhookEvent({
        timestamp: new Date().toISOString(),
        transactionId: transaction.transactionId,
        ekoTid: data.tid,
        status: newStatus,
        service: transaction.service,
        amount: parseFloat(transaction.amount),
        userId: transaction.userId,
        action: 'no_change',
        details: { message: 'Status already ' + newStatus },
      });
      
      return res.json({
        success: true,
        message: 'Status unchanged',
        transaction_id: transaction.id,
        status: newStatus,
      });
    }

    // Update transaction status
    await db
      .update(transactions)
      .set({
        status: newStatus,
        externalRef: data.tid || transaction.externalRef,
        remarks: statusMessage,
        updatedAt: new Date(),
      })
      .where(eq(transactions.id, transaction.id));

    console.log('[Webhook] ✅ Transaction status updated:', transaction.status, '->', newStatus);

    // Get user details
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.id, transaction.userId))
      .limit(1);

    if (userList.length === 0) {
      console.error('[Webhook] ❌ User not found:', transaction.userId);
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const user = userList[0];
    const transactionAmount = parseFloat(transaction.amount);

    // Handle wallet updates based on status change
    if (newStatus === 'success' && transaction.status === 'pending') {
      console.log('[Webhook] 💰 Transaction succeeded');
      console.log('[Webhook] ℹ️  Wallet was already debited during transaction initiation');
      
      // Calculate and credit commission
      await processCommission(transaction, user);
      
      logWebhookEvent({
        timestamp: new Date().toISOString(),
        transactionId: transaction.transactionId,
        ekoTid: data.tid,
        status: 'success',
        service: transaction.service,
        amount: transactionAmount,
        userId: user.id,
        action: 'success_confirmed',
        details: {
          message: 'Transaction successful, commission processed',
          bankRef: data.bank_ref_num,
        },
      });
      
    } else if (newStatus === 'failed' && transaction.status === 'pending') {
      console.log('[Webhook] ❌ Transaction failed, initiating refund');
      
      // Refund the amount to user's wallet
      const currentBalance = parseFloat(user.walletBalance);
      const newBalance = currentBalance + transactionAmount;

      // Update user wallet balance
      await db
        .update(users)
        .set({ walletBalance: newBalance.toFixed(2) })
        .where(eq(users.id, user.id));

      // Create refund wallet transaction
      await db.insert(walletTransactions).values({
        userId: user.id,
        type: 'credit',
        amount: transactionAmount.toFixed(2),
        balanceBefore: currentBalance.toFixed(2),
        balanceAfter: newBalance.toFixed(2),
        description: `Refund for failed ${transaction.service} transaction #${transaction.transactionId}`,
        transactionId: transaction.id,
      });

      console.log('[Webhook] ✅ Refunded ₹', transactionAmount, 'to user', user.id);
      console.log('[Webhook] Balance:', currentBalance, '->', newBalance);

      logWebhookEvent({
        timestamp: new Date().toISOString(),
        transactionId: transaction.transactionId,
        ekoTid: data.tid,
        status: 'failed',
        service: transaction.service,
        amount: transactionAmount,
        userId: user.id,
        action: 'refund_processed',
        details: {
          refundAmount: transactionAmount,
          balanceBefore: currentBalance,
          balanceAfter: newBalance,
          reason: statusMessage,
        },
      });
    }

    const processingTime = Date.now() - startTime;
    console.log('[Webhook] ✅ Webhook processed successfully in', processingTime, 'ms');
    console.log('========== WEBHOOK PROCESSING COMPLETE ==========\n');

    return res.json({
      success: true,
      message: 'Webhook processed successfully',
      transaction_id: transaction.id,
      status: newStatus,
      processing_time_ms: processingTime,
    });
  } catch (error) {
    const processingTime = Date.now() - startTime;
    console.error('\n========== WEBHOOK ERROR ==========');
    console.error('[Webhook] ❌ Error processing webhook:', error);
    console.error('[Webhook] Processing time:', processingTime, 'ms');
    console.error('===================================\n');
    
    return res.status(500).json({
      success: false,
      error: 'Failed to process webhook',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Process commission for successful transactions
 */
async function processCommission(transaction: any, user: any) {
  try {
    console.log('[Commission] Processing commission for transaction:', transaction.transactionId);
    
    // Get commission slab for this service and user role
    const amount = parseFloat(transaction.amount);
    const service = transaction.service.toLowerCase();
    
    // Parse metadata if it's a JSON string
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
      console.log('[Commission] User has package assigned, checking package configuration');
      
      const packageList = await db
        .select()
        .from(commissionPackages)
        .where(eq(commissionPackages.id, user.commissionPackageId))
        .limit(1);
      
      if (packageList.length > 0) {
        const pkg = packageList[0];
        console.log('[Commission] Found package:', pkg.packageName);
        
        // Parse package configuration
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
                id: pkg.id,
                type: operatorConfig.type,
                rateType: operatorConfig.rateType,
                rateValue: operatorConfig.rateValue,
                operator: operator,
                source: 'package',
              };
              console.log('[Commission] Using package operator config:', operator);
            }
          }
          // For other services, use generic config
          else if (serviceConfig.minAmount !== undefined) {
            if (amount >= serviceConfig.minAmount && amount <= serviceConfig.maxAmount) {
              matchingSlab = {
                id: pkg.id,
                type: serviceConfig.type,
                rateType: serviceConfig.rateType,
                rateValue: serviceConfig.rateValue,
                operator: null,
                source: 'package',
              };
              console.log('[Commission] Using package generic config');
            }
          }
        }
      }
    }
    
    // If no package config found, fall back to commission slabs
    if (!matchingSlab) {
      console.log('[Commission] No package config, checking commission slabs');
      
      // Query commission slabs
      const slabs = await db
        .select()
        .from(commissionSlabs)
        .where(
          and(
            eq(commissionSlabs.serviceType, service),
            eq(commissionSlabs.userRole, user.role)
          )
        );
    
      if (slabs.length === 0) {
        console.log('[Commission] ℹ️  No commission slab found for', service, user.role);
        return;
      }
      
      // Find matching slab (with operator match if applicable)
      // First try to find operator-specific slab
      if (operator) {
        matchingSlab = slabs.find(
          (slab) =>
            slab.operator === operator &&
            amount >= parseFloat(slab.minAmount) &&
            amount <= parseFloat(slab.maxAmount)
        );
      }
      
      // If no operator-specific slab, try generic slab
      if (!matchingSlab) {
        matchingSlab = slabs.find(
          (slab) =>
            slab.operator === null &&
            amount >= parseFloat(slab.minAmount) &&
            amount <= parseFloat(slab.maxAmount)
        );
      }
      
      if (matchingSlab) {
        matchingSlab = { ...matchingSlab, source: 'slab' };
      }
    }
    
    if (!matchingSlab) {
      console.log('[Commission] ℹ️  No matching slab for amount:', amount);
      return;
    }
    
    console.log('[Commission] ✅ Found matching configuration:', {
      source: matchingSlab.source,
      id: matchingSlab.id,
      type: matchingSlab.type,
      rateType: matchingSlab.rateType,
      rateValue: matchingSlab.rateValue,
      operator: matchingSlab.operator,
    });
    
    // Calculate commission
    let commissionAmount = 0;
    if (matchingSlab.rateType === 'percentage') {
      commissionAmount = (amount * parseFloat(matchingSlab.rateValue)) / 100;
    } else {
      commissionAmount = parseFloat(matchingSlab.rateValue);
    }
    
    // If it's a surcharge, make it negative
    if (matchingSlab.type === 'surcharge') {
      commissionAmount = -commissionAmount;
    }
    
    console.log('[Commission] Calculated commission:', commissionAmount);
    
    // Credit commission to user wallet
    if (commissionAmount !== 0) {
      const currentBalance = parseFloat(user.walletBalance);
      const newBalance = currentBalance + commissionAmount;
      
      await db
        .update(users)
        .set({ walletBalance: newBalance.toFixed(2) })
        .where(eq(users.id, user.id));
      
      // Create commission wallet transaction
      await db.insert(walletTransactions).values({
        userId: user.id,
        type: commissionAmount > 0 ? 'credit' : 'debit',
        amount: Math.abs(commissionAmount).toFixed(2),
        balanceBefore: currentBalance.toFixed(2),
        balanceAfter: newBalance.toFixed(2),
        description: `${matchingSlab.type === 'commission' ? 'Commission' : 'Surcharge'} for ${service} transaction #${transaction.transactionId}`,
        transactionId: transaction.id,
      });
      
      console.log('[Commission] ✅ Commission credited:', {
        amount: commissionAmount,
        balanceBefore: currentBalance,
        balanceAfter: newBalance,
      });
    }
    
  } catch (error) {
    console.error('[Commission] ❌ Error processing commission:', error);
    // Don't throw - commission failure shouldn't fail the webhook
  }
}

/**
 * Get webhook logs (for debugging)
 * This could be exposed as a separate endpoint for admins
 */
export function getWebhookLogs(limit = 100) {
  return webhookLogs.slice(-limit);
}
