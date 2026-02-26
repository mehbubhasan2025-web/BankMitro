/**
 * Wallet Utility Functions
 * Handles all wallet operations with atomic transactions and real-time balance calculations
 */

import { db } from '../server/db/client.js';
import { users, walletTransactions } from '../server/db/schema.js';
import { eq, sql } from 'drizzle-orm';

// Generate unique transaction ID
export function generateTransactionId(): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `TXN${timestamp}${random}`;
}

// Transaction types
export type TransactionType = 
  | 'credit'
  | 'debit'
  | 'transfer_in'
  | 'transfer_out'
  | 'commission_earned'
  | 'charge_deducted'
  | 'refund'
  | 'reversal';

export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'reversed';

export interface WalletTransactionData {
  userId: number;
  type: TransactionType;
  amount: number;
  commission?: number;
  charge?: number;
  description?: string;
  remarks?: string;
  reference?: string;
  relatedUserId?: number;
  relatedUserName?: string;
  relatedUserMobile?: string;
  actionBy?: number;
  actionByName?: string;
  metadata?: Record<string, any>;
}

export interface TransactionResult {
  success: boolean;
  transactionId?: string;
  balanceBefore?: number;
  balanceAfter?: number;
  error?: string;
}

/**
 * Get user's current wallet balance
 */
export async function getUserBalance(userId: number): Promise<number> {
  const [user] = await db
    .select({ walletBalance: users.walletBalance })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    throw new Error('User not found');
  }

  return parseFloat(user.walletBalance);
}

/**
 * Execute wallet transaction with atomic balance update
 * This ensures balance consistency even with concurrent transactions
 */
export async function executeWalletTransaction(
  data: WalletTransactionData
): Promise<TransactionResult> {
  const transactionId = generateTransactionId();

  try {
    // Start database transaction
    const result = await db.transaction(async (tx) => {
      // Lock user row and get current balance
      const [user] = await tx
        .select({ 
          walletBalance: users.walletBalance,
          fullName: users.fullName,
          mobile: users.mobile
        })
        .from(users)
        .where(eq(users.id, data.userId))
        .for('update') // Row-level lock
        .limit(1);

      if (!user) {
        throw new Error('User not found');
      }

      const balanceBefore = parseFloat(user.walletBalance);
      
      // Calculate net amount
      const commission = data.commission || 0;
      const charge = data.charge || 0;
      let netAmount = data.amount;
      
      // Calculate balance change based on transaction type
      let balanceChange = 0;
      
      switch (data.type) {
        case 'credit':
        case 'transfer_in':
        case 'commission_earned':
        case 'refund':
          // Add to balance
          balanceChange = data.amount + commission - charge;
          netAmount = balanceChange;
          break;
          
        case 'debit':
        case 'transfer_out':
        case 'charge_deducted':
          // Deduct from balance
          balanceChange = -(data.amount + charge - commission);
          netAmount = Math.abs(balanceChange);
          break;
          
        case 'reversal':
          // Reverse previous transaction (add back)
          balanceChange = data.amount;
          netAmount = data.amount;
          break;
      }
      
      const balanceAfter = balanceBefore + balanceChange;
      
      // Validate sufficient balance for debit transactions
      if (balanceChange < 0 && balanceAfter < 0) {
        throw new Error(`Insufficient balance. Available: ₹${balanceBefore.toFixed(2)}, Required: ₹${Math.abs(balanceChange).toFixed(2)}`);
      }
      
      // Update user balance
      await tx
        .update(users)
        .set({ 
          walletBalance: sql`wallet_balance + ${balanceChange}` 
        })
        .where(eq(users.id, data.userId));
      
      // Create transaction record
      await tx.insert(walletTransactions).values({
        transactionId,
        userId: data.userId,
        type: data.type,
        amount: data.amount.toString(),
        commission: commission.toString(),
        charge: charge.toString(),
        netAmount: netAmount.toString(),
        balanceBefore: balanceBefore.toString(),
        balanceAfter: balanceAfter.toString(),
        relatedUserId: data.relatedUserId,
        relatedUserName: data.relatedUserName,
        relatedUserMobile: data.relatedUserMobile,
        description: data.description,
        remarks: data.remarks,
        reference: data.reference,
        status: 'completed',
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
        actionBy: data.actionBy,
        actionByName: data.actionByName,
      });
      
      return {
        success: true,
        transactionId,
        balanceBefore,
        balanceAfter,
      };
    });

    return result;
  } catch (error: any) {
    console.error('Wallet transaction failed:', error);
    return {
      success: false,
      error: error.message || 'Transaction failed',
    };
  }
}

/**
 * Credit balance to user (Super Admin only)
 */
export async function creditBalance(
  userId: number,
  amount: number,
  description: string,
  adminId: number,
  adminName: string,
  remarks?: string
): Promise<TransactionResult> {
  if (amount <= 0) {
    return {
      success: false,
      error: 'Amount must be greater than 0',
    };
  }

  return executeWalletTransaction({
    userId,
    type: 'credit',
    amount,
    description: description || 'Balance credited by Super Admin',
    remarks,
    actionBy: adminId,
    actionByName: adminName,
  });
}

/**
 * Transfer balance between users
 */
export async function transferBalance(
  fromUserId: number,
  toUserId: number,
  amount: number,
  charge: number = 0,
  description?: string
): Promise<TransactionResult> {
  if (amount <= 0) {
    return {
      success: false,
      error: 'Amount must be greater than 0',
    };
  }

  if (fromUserId === toUserId) {
    return {
      success: false,
      error: 'Cannot transfer to same user',
    };
  }

  try {
    // Get both users' information
    const [fromUser] = await db
      .select({ fullName: users.fullName, mobile: users.mobile, userId: users.userId })
      .from(users)
      .where(eq(users.id, fromUserId))
      .limit(1);

    const [toUser] = await db
      .select({ fullName: users.fullName, mobile: users.mobile, userId: users.userId })
      .from(users)
      .where(eq(users.id, toUserId))
      .limit(1);

    if (!fromUser || !toUser) {
      return {
        success: false,
        error: 'User not found',
      };
    }

    // Execute both transactions atomically
    const result = await db.transaction(async (tx) => {
      // Debit from sender
      const debitResult = await executeWalletTransaction({
        userId: fromUserId,
        type: 'transfer_out',
        amount,
        charge,
        description: description || `Transfer to ${toUser.fullName} (${toUser.userId || toUser.mobile})`,
        relatedUserId: toUserId,
        relatedUserName: toUser.fullName,
        relatedUserMobile: toUser.mobile,
      });

      if (!debitResult.success) {
        throw new Error(debitResult.error);
      }

      // Credit to receiver
      const creditResult = await executeWalletTransaction({
        userId: toUserId,
        type: 'transfer_in',
        amount,
        description: description || `Transfer from ${fromUser.fullName} (${fromUser.userId || fromUser.mobile})`,
        relatedUserId: fromUserId,
        relatedUserName: fromUser.fullName,
        relatedUserMobile: fromUser.mobile,
        reference: debitResult.transactionId, // Link transactions
      });

      if (!creditResult.success) {
        throw new Error(creditResult.error);
      }

      return debitResult;
    });

    return result;
  } catch (error: any) {
    console.error('Transfer failed:', error);
    return {
      success: false,
      error: error.message || 'Transfer failed',
    };
  }
}

/**
 * Deduct service charge
 */
export async function deductCharge(
  userId: number,
  amount: number,
  description: string,
  reference?: string
): Promise<TransactionResult> {
  return executeWalletTransaction({
    userId,
    type: 'charge_deducted',
    amount,
    description,
    reference,
  });
}

/**
 * Credit commission
 */
export async function creditCommission(
  userId: number,
  amount: number,
  description: string,
  reference?: string
): Promise<TransactionResult> {
  return executeWalletTransaction({
    userId,
    type: 'commission_earned',
    amount,
    description,
    reference,
  });
}

/**
 * Debit balance from user (Super Admin only)
 */
export async function debitBalance(
  userId: number,
  amount: number,
  description: string,
  actionBy: number,
  actionByName: string,
  remarks?: string
): Promise<WalletOperationResult> {
  return executeWalletTransaction({
    userId,
    type: 'debit',
    amount,
    description,
    remarks,
    actionBy,
    actionByName,
  });
}

/**
 * Process refund
 */
export async function processRefund(
  userId: number,
  amount: number,
  description: string,
  reference?: string,
  adminId?: number,
  adminName?: string
): Promise<TransactionResult> {
  return executeWalletTransaction({
    userId,
    type: 'refund',
    amount,
    description,
    reference,
    actionBy: adminId,
    actionByName: adminName,
  });
}
