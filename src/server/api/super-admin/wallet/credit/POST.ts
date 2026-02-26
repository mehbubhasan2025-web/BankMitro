import type { Request, Response } from 'express';
import { creditBalance } from '../../../../../lib/wallet-utils.js';
import { db } from '../../../../db/client.js';
import { users } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * POST /api/super-admin/wallet/credit
 * Credit balance to any user (Super Admin only)
 */
export default async function handler(req: Request, response: Response) {
  try {
    const { userId, amount, description, remarks } = req.body;
    const adminUser = (req as any).user;

    // Validate required fields
    if (!userId || !amount) {
      return response.status(400).json({
        error: 'Missing required fields',
        message: 'userId and amount are required',
      });
    }

    // Validate amount
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return response.status(400).json({
        error: 'Invalid amount',
        message: 'Amount must be a positive number',
      });
    }

    // Check if target user exists
    const [targetUser] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        userId: users.userId,
        mobile: users.mobile,
        walletBalance: users.walletBalance,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!targetUser) {
      return response.status(404).json({
        error: 'User not found',
        message: `No user found with ID ${userId}`,
      });
    }

    // Execute credit transaction
    const result = await creditBalance(
      userId,
      amountNum,
      description || 'Balance credited by Super Admin',
      adminUser.id,
      adminUser.fullName,
      remarks
    );

    if (!result.success) {
      return response.status(400).json({
        error: 'Transaction failed',
        message: result.error,
      });
    }

    // Return success response
    return response.status(200).json({
      success: true,
      message: `Successfully credited ₹${amountNum.toFixed(2)} to ${targetUser.fullName}`,
      data: {
        transactionId: result.transactionId,
        user: {
          id: targetUser.id,
          userId: targetUser.userId,
          fullName: targetUser.fullName,
          mobile: targetUser.mobile,
        },
        amount: amountNum,
        balanceBefore: result.balanceBefore,
        balanceAfter: result.balanceAfter,
      },
    });
  } catch (error: any) {
    console.error('Credit balance error:', error);
    return response.status(500).json({
      error: 'Internal server error',
      message: error.message || 'Failed to credit balance',
    });
  }
}
