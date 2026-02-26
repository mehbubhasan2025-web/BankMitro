import type { Request, Response } from 'express';
import { transferBalance, getUserBalance } from '../../../../lib/wallet-utils.js';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq, or } from 'drizzle-orm';

/**
 * POST /api/wallet/transfer
 * Transfer balance from one user to another
 * Available to all authenticated users
 */
export default async function handler(req: Request, response: Response) {
  try {
    const { recipientIdentifier, amount, charge, description } = req.body;
    const senderUser = (req as any).user;

    // Validate required fields
    if (!recipientIdentifier || !amount) {
      return response.status(400).json({
        error: 'Missing required fields',
        message: 'recipientIdentifier (userId or mobile) and amount are required',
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

    // Minimum transfer amount
    if (amountNum < 100) {
      return response.status(400).json({
        error: 'Minimum transfer amount is ₹100',
      });
    }

    // Validate charge (optional)
    const chargeNum = charge ? parseFloat(charge) : 0;
    if (isNaN(chargeNum) || chargeNum < 0) {
      return response.status(400).json({
        error: 'Invalid charge',
        message: 'Charge must be a non-negative number',
      });
    }

    // Find recipient by userId or mobile
    const [recipient] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        userId: users.userId,
        mobile: users.mobile,
        walletBalance: users.walletBalance,
      })
      .from(users)
      .where(
        or(
          eq(users.userId, recipientIdentifier),
          eq(users.mobile, recipientIdentifier)
        )
      )
      .limit(1);

    if (!recipient) {
      return response.status(404).json({
        error: 'Recipient not found',
        message: `No user found with identifier: ${recipientIdentifier}`,
      });
    }

    // Prevent self-transfer
    if (recipient.id === senderUser.id) {
      return response.status(400).json({
        error: 'Invalid transfer',
        message: 'Cannot transfer to yourself',
      });
    }

    // Check sender's balance
    const senderBalance = await getUserBalance(senderUser.id);
    const totalRequired = amountNum + chargeNum;

    if (senderBalance < totalRequired) {
      return response.status(400).json({
        error: 'Insufficient balance',
        message: `Insufficient balance. Available: ₹${senderBalance.toFixed(2)}, Required: ₹${totalRequired.toFixed(2)} (Amount: ₹${amountNum.toFixed(2)} + Charge: ₹${chargeNum.toFixed(2)})`,
        currentBalance: senderBalance,
        requestedAmount: totalRequired,
      });
    }

    // Execute transfer
    const result = await transferBalance(
      senderUser.id,
      recipient.id,
      amountNum,
      chargeNum,
      description
    );

    if (!result.success) {
      return response.status(400).json({
        error: 'Transfer failed',
        message: result.error,
      });
    }

    // Return success response
    return response.status(200).json({
      success: true,
      message: `Successfully transferred ₹${amountNum.toFixed(2)} to ${recipient.fullName}`,
      data: {
        transactionId: result.transactionId,
        sender: {
          id: senderUser.id,
          userId: senderUser.userId,
          fullName: senderUser.fullName,
          balanceBefore: result.balanceBefore,
          balanceAfter: result.balanceAfter,
        },
        recipient: {
          id: recipient.id,
          userId: recipient.userId,
          fullName: recipient.fullName,
          mobile: recipient.mobile,
        },
        amount: amountNum,
        charge: chargeNum,
        totalDeducted: totalRequired,
      },
    });
  } catch (error: any) {
    console.error('Transfer error:', error);
    return response.status(500).json({
      error: 'Internal server error',
      message: error.message || 'Failed to transfer balance',
    });
  }
}
