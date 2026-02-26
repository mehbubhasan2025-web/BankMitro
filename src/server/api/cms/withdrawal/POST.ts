import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, users, walletTransactions, commissionSlabs as commissionSlabsTable } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { CmsService, validateMobile, validateIFSC, validateAccountNumber, generateClientRefId, getBankCode } from '../../../../lib/eko-api-client.js';

interface WithdrawalRequest {
  customer_mobile: string;
  account_number: string;
  ifsc: string;
  amount: number;
  bank_name: string;
  account_name: string;
}

/**
 * Process CMS cash withdrawal using Eko API
 * Deducts wallet balance and creates transaction record
 */
export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      const { customer_mobile, account_number, ifsc, amount, bank_name, account_name }: WithdrawalRequest = req.body;
      const userId = req.user!.id;

      // Validation
      if (!customer_mobile || !validateMobile(customer_mobile)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid mobile number. Must be 10 digits starting with 6-9.',
        });
      }

      if (!account_number || !validateAccountNumber(account_number)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid account number. Must be 9-18 digits.',
        });
      }

      if (!ifsc || !validateIFSC(ifsc)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid IFSC code. Format: ABCD0123456',
        });
      }

      if (!amount || amount < 1000) {
        return res.status(400).json({
          success: false,
          error: 'Minimum withdrawal amount is ₹1,000',
        });
      }

      if (amount > 200000) {
        return res.status(400).json({
          success: false,
          error: 'Maximum withdrawal amount is ₹2,00,000 per transaction',
        });
      }

      if (!bank_name) {
        return res.status(400).json({
          success: false,
          error: 'Bank name is required',
        });
      }

      if (!account_name) {
        return res.status(400).json({
          success: false,
          error: 'Account holder name is required',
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

      // Check wallet balance (amount + processing fee)
      const processingFee = 50;
      const totalAmount = amount + processingFee;

      if (currentBalance < totalAmount) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient wallet balance',
          currentBalance,
          required: totalAmount,
        });
      }

      // Generate transaction ID and client reference
      const transactionId = `CMS_WD${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const clientRefId = generateClientRefId();
      const bankCode = getBankCode(bank_name);

      // Deduct amount from wallet
      const newBalance = currentBalance - totalAmount;
      await db
        .update(users)
        .set({ walletBalance: newBalance.toFixed(2) })
        .where(eq(users.id, userId));

      // Create wallet transaction record
      await db.insert(walletTransactions).values({
        userId,
        type: 'debit',
        amount: totalAmount.toFixed(2),
        balanceBefore: currentBalance.toFixed(2),
        balanceAfter: newBalance.toFixed(2),
        description: `CMS cash withdrawal - ${bank_name} (${account_number})`,
      });

      // Create transaction record
      const txnResult = await db.insert(transactions).values({
        userId,
        transactionId,
        type: 'cms',
        service: 'cash_withdrawal',
        amount: amount.toFixed(2),
        fee: processingFee.toFixed(2),
        status: 'pending',
        metadata: JSON.stringify({
          customer_mobile,
          account_number,
          account_name,
          ifsc,
          bank_name,
          bank_code: bankCode,
          client_ref_id: clientRefId,
        }),
      });

      const insertId = Number(txnResult[0].insertId);

      // Call Eko API to process withdrawal
      try {
        const ekoResponse = await CmsService.withdrawal({
          customer_mobile,
          account_number,
          ifsc,
          amount,
          bank_code: bankCode,
          client_ref_id: clientRefId,
        });

        console.log('[CMS Withdrawal] Eko API response:', ekoResponse);

        // Check response status
        if (ekoResponse.response_status_id === 0 && ekoResponse.data) {
          // Success or Pending
          const status = ekoResponse.data.txn_status === 0 ? 'success' : 'pending';
          
          await db
            .update(transactions)
            .set({
              status,
              externalRef: ekoResponse.data.tid,
              remarks: ekoResponse.message || 'Cash withdrawal processed',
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
              // Get commission slab for CMS
              const commissionSlabs = await db
                .select()
                .from(commissionSlabsTable)
                .where(
                  and(
                    eq(commissionSlabsTable.packageId, userCommission[0].commissionPackageId),
                    eq(commissionSlabsTable.serviceType, 'cms')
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
                  description: `Commission for CMS withdrawal - ${transactionId}`,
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
            console.error('[CMS Withdrawal] Commission calculation error:', commError);
            // Don't fail transaction if commission fails
          }

          return res.status(201).json({
            success: true,
            message: 'Cash withdrawal successful',
            data: {
              tid: ekoResponse.data.tid,
              amount: ekoResponse.data.amount,
              fee: ekoResponse.data.fee,
              status,
              bank_ref: ekoResponse.data.bank_ref,
            },
            transaction: {
              id: insertId,
              transactionId,
              amount,
              fee: processingFee,
            },
            wallet: {
              previousBalance: currentBalance,
              newBalance,
              deducted: totalAmount,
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
              remarks: ekoResponse.message || 'Cash withdrawal failed',
              updatedAt: new Date(),
            })
            .where(eq(transactions.id, insertId));

          // Create refund wallet transaction
          await db.insert(walletTransactions).values({
            userId,
            type: 'credit',
            amount: totalAmount.toFixed(2),
            balanceBefore: newBalance.toFixed(2),
            balanceAfter: currentBalance.toFixed(2),
            description: `Refund for failed cash withdrawal - ${bank_name}`,
          });

          return res.status(400).json({
            success: false,
            error: 'Cash withdrawal failed',
            message: ekoResponse.message,
            refunded: true,
          });
        }
      } catch (error) {
        console.error('[CMS Withdrawal] Eko API error:', error);
        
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
          amount: totalAmount.toFixed(2),
          balanceBefore: newBalance.toFixed(2),
          balanceAfter: currentBalance.toFixed(2),
          description: `Refund for failed cash withdrawal - ${bank_name}`,
        });

        return res.status(500).json({
          success: false,
          error: 'Cash withdrawal API error',
          message: error instanceof Error ? error.message : 'Unknown error',
          refunded: true,
        });
      }
    } catch (error) {
      console.error('Error processing cash withdrawal:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to process cash withdrawal',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
];
