import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, users, walletTransactions, commissionSlabs as commissionSlabsTable } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { BbpsService, generateClientRefId } from '../../../../lib/eko-api-client.js';

interface PayBillRequest {
  biller_id: string;
  customer_params: Record<string, string>;
  amount: number;
}

/**
 * Process BBPS bill payment using Eko API
 * Deducts wallet balance and creates transaction record
 * Commission will be credited after successful payment
 */
export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      const { biller_id, customer_params, amount }: PayBillRequest = req.body;
      const userId = req.user!.id;

      // Validation
      if (!biller_id || !customer_params || !amount) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: biller_id, customer_params, amount',
        });
      }

      if (amount < 1) {
        return res.status(400).json({
          success: false,
          error: 'Minimum bill payment amount is ₹1',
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

      // Generate transaction ID and client reference
      const transactionId = `BBPS${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const clientRefId = generateClientRefId();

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
        description: `BBPS bill payment - ${biller_id}`,
      });

      // Create transaction record
      const txnResult = await db.insert(transactions).values({
        userId,
        transactionId,
        type: 'bbps',
        service: 'bill_payment',
        amount: amount.toFixed(2),
        status: 'pending',
        metadata: JSON.stringify({
          biller_id,
          customer_params,
          client_ref_id: clientRefId,
        }),
      });

      const insertId = Number(txnResult[0].insertId);

      // Call Eko API to process bill payment
      try {
        const ekoResponse = await BbpsService.payBill({
          biller_id,
          customer_params,
          amount,
          client_ref_id: clientRefId,
        });

        console.log('[BBPS] Eko API response:', ekoResponse);

        // Check response status
        if (ekoResponse.response_status_id === 0 && ekoResponse.data) {
          // Success or Pending
          const status = ekoResponse.data.txn_status === 0 ? 'success' : 'pending';
          
          await db
            .update(transactions)
            .set({
              status,
              externalRef: ekoResponse.data.tid,
              remarks: ekoResponse.message || 'Bill payment processed',
              updatedAt: new Date(),
            })
            .where(eq(transactions.id, insertId));

          // Calculate and credit commission
          let commissionAmount = 0;
          try {
            // Get user's commission package
            const userCommission = await db
              .select()
              .from(users)
              .where(eq(users.id, userId))
              .limit(1);

            if (userCommission[0]?.commissionPackageId) {
              // Get commission slab for BBPS
              const commissionSlabs = await db
                .select()
                .from(commissionSlabsTable)
                .where(
                  and(
                    eq(commissionSlabsTable.packageId, userCommission[0].commissionPackageId),
                    eq(commissionSlabsTable.serviceType, 'bbps')
                  )
                )
                .limit(1);

              if (commissionSlabs.length > 0) {
                const slab = commissionSlabs[0];
                // Calculate commission based on type
                if (slab.commissionType === 'percentage') {
                  commissionAmount = (amount * parseFloat(slab.commissionValue)) / 100;
                } else {
                  commissionAmount = parseFloat(slab.commissionValue);
                }

                // Credit commission to wallet
                const balanceAfterCommission = parseFloat(newBalance) + commissionAmount;
                await db
                  .update(users)
                  .set({ walletBalance: balanceAfterCommission.toFixed(2) })
                  .where(eq(users.id, userId));

                // Create commission wallet transaction
                await db.insert(walletTransactions).values({
                  userId,
                  type: 'credit',
                  amount: commissionAmount.toFixed(2),
                  balanceBefore: newBalance,
                  balanceAfter: balanceAfterCommission.toFixed(2),
                  description: `Commission for BBPS transaction - ${transactionId}`,
                  transactionId: insertId,
                });

                // Update transaction with commission
                await db
                  .update(transactions)
                  .set({ commission: commissionAmount.toFixed(2) })
                  .where(eq(transactions.id, insertId));
              }
            }
          } catch (commError) {
            console.error('[BBPS] Commission calculation error:', commError);
            // Don't fail transaction if commission fails
          }

          return res.status(201).json({
            success: true,
            message: 'Bill payment successful',
            data: {
              tid: ekoResponse.data.tid,
              amount: ekoResponse.data.amount,
              status,
              operator_ref: ekoResponse.data.operator_ref,
            },
            transaction: {
              id: insertId,
              transactionId,
              amount,
            },
            wallet: {
              previousBalance: currentBalance,
              newBalance,
              deducted: amount,
            },
            commission: commissionAmount > 0 ? {
              amount: commissionAmount,
              credited: true,
            } : null,
          });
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
              remarks: ekoResponse.message || 'Bill payment failed',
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
            description: `Refund for failed bill payment - ${biller_id}`,
          });

          return res.status(400).json({
            success: false,
            error: 'Bill payment failed',
            message: ekoResponse.message,
            refunded: true,
          });
        }
      } catch (error) {
        console.error('[BBPS] Eko API error:', error);
        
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
          description: `Refund for failed bill payment - ${biller_id}`,
        });

        return res.status(500).json({
          success: false,
          error: 'Bill payment API error',
          message: error instanceof Error ? error.message : 'Unknown error',
          refunded: true,
        });
      }
    } catch (error) {
      console.error('Error processing bill payment:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to process bill payment',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
];
