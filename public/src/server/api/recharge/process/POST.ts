import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, users, walletTransactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { rechargeDaddyClient } from '../../../../lib/rechargedaddy-client.js';

interface RechargeRequest {
  mobile: string;
  operator: string;
  amount: number;
  serviceType: 'mobile' | 'dth';
  customerId?: string; // For DTH
}

/**
 * Process mobile/DTH recharge
 * Deducts wallet balance and creates transaction record
 * Commission will be credited via webhook after Eko confirms success
 */
export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      const { mobile, operator, amount, serviceType, customerId }: RechargeRequest = req.body;
      const userId = req.user!.id;

      // Validation
      if (!mobile || !operator || !amount || !serviceType) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields',
        });
      }

      if (serviceType === 'dth' && !customerId) {
        return res.status(400).json({
          success: false,
          error: 'Customer ID is required for DTH recharge',
        });
      }

      if (amount < 10) {
        return res.status(400).json({
          success: false,
          error: 'Minimum recharge amount is ₹10',
        });
      }

      // Get user details
      const userList = await db.select().from(users).where(eq(users.id, userId)).limit(1);

      if (userList.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      const user = userList[0];
      const currentBalance = parseFloat(user.walletBalance);

      // Check wallet balance
      if (currentBalance < amount) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient wallet balance',
          currentBalance,
          required: amount,
        });
      }

      // Generate transaction ID
      const transactionId = `RCH${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Deduct amount from wallet
      const newBalance = currentBalance - amount;
      await db
        .update(users)
        .set({ walletBalance: newBalance.toFixed(2) })
        .where(eq(users.id, userId));

      // Create wallet transaction record
      await db.insert(walletTransactions).values({
        userId,
        type: 'debit',
        amount: amount.toFixed(2),
        balanceBefore: currentBalance.toFixed(2),
        balanceAfter: newBalance.toFixed(2),
        description: `${serviceType === 'mobile' ? 'Mobile' : 'DTH'} recharge - ${mobile} (${operator})`,
      });

      // Create transaction record with operator in metadata
      const txnResult = await db.insert(transactions).values({
        userId,
        transactionId,
        service: serviceType === 'mobile' ? 'recharge' : 'dth',
        type: 'recharge',
        amount: amount.toFixed(2),
        status: 'pending',
        metadata: JSON.stringify({
          mobile,
          operator, // Store operator for commission calculation
          customerId: customerId || null,
          serviceType,
        }),
      });

      const insertId = Number(txnResult[0].insertId);

      // Call RechargeDaddy API to process recharge
      if (rechargeDaddyClient.isConfigured()) {
        try {
          let apiResponse;
          
          if (serviceType === 'mobile') {
            apiResponse = await rechargeDaddyClient.mobileRecharge({
              mobile,
              operator,
              amount,
            });
          } else {
            apiResponse = await rechargeDaddyClient.dthRecharge({
              customerId: customerId!,
              operator,
              amount,
            });
          }

          console.log('[Recharge] RechargeDaddy response:', apiResponse);

          // Update transaction with API response
          if (apiResponse.status === 'success' || apiResponse.status === 'pending') {
            await db
              .update(transactions)
              .set({
                status: apiResponse.status,
                externalRef: apiResponse.txnId || null,
                remarks: apiResponse.message || 'Recharge initiated',
                updatedAt: new Date(),
              })
              .where(eq(transactions.id, insertId));
          } else {
            // Failed - refund wallet
            await db
              .update(users)
              .set({ walletBalance: currentBalance.toFixed(2) })
              .where(eq(users.id, userId));

            await db
              .update(transactions)
              .set({
                status: 'failed',
                remarks: apiResponse.message || 'Recharge failed',
                updatedAt: new Date(),
              })
              .where(eq(transactions.id, insertId));

            // Create refund wallet transaction
            await db.insert(walletTransactions).values({
              userId,
              type: 'credit',
              amount: amount.toFixed(2),
              balanceBefore: newBalance.toFixed(2),
              balanceAfter: currentBalance.toFixed(2),
              description: `Refund for failed ${serviceType} recharge - ${mobile}`,
            });

            return res.status(400).json({
              success: false,
              error: 'Recharge failed',
              message: apiResponse.message,
              refunded: true,
            });
          }
        } catch (error) {
          console.error('[Recharge] RechargeDaddy API error:', error);
          
          // Refund wallet on API error
          await db
            .update(users)
            .set({ walletBalance: currentBalance.toFixed(2) })
            .where(eq(users.id, userId));

          await db
            .update(transactions)
            .set({
              status: 'failed',
              remarks: 'API error - wallet refunded',
              updatedAt: new Date(),
            })
            .where(eq(transactions.id, insertId));

          await db.insert(walletTransactions).values({
            userId,
            type: 'credit',
            amount: amount.toFixed(2),
            balanceBefore: newBalance.toFixed(2),
            balanceAfter: currentBalance.toFixed(2),
            description: `Refund for failed ${serviceType} recharge - ${mobile}`,
          });

          return res.status(500).json({
            success: false,
            error: 'Recharge API error',
            message: error instanceof Error ? error.message : 'Unknown error',
            refunded: true,
          });
        }
      } else {
        console.warn('[Recharge] RechargeDaddy not configured, transaction pending');
        // If not configured, leave as pending for manual processing
      }

      return res.status(201).json({
        success: true,
        message: 'Recharge initiated successfully',
        transaction: {
          id: insertId,
          transactionId,
          mobile,
          operator,
          amount,
          status: 'pending',
          serviceType,
        },
        wallet: {
          previousBalance: currentBalance,
          newBalance,
          deducted: amount,
        },
      });
    } catch (error) {
      console.error('Error processing recharge:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to process recharge',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
];
