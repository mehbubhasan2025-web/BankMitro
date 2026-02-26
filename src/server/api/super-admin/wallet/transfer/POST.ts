import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users, walletTransactions } from '../../../../db/schema.js';
import { eq, sql } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { fromUserId, toUserId, amount, description, remarks } = req.body;

    // Validation
    if (!fromUserId || !toUserId) {
      return res.status(400).json({
        success: false,
        message: 'Sender and receiver are required',
      });
    }

    if (fromUserId === toUserId) {
      return res.status(400).json({
        success: false,
        message: 'Sender and receiver cannot be the same',
      });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid amount is required',
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Description is required',
      });
    }

    // Get sender and receiver
    const [sender] = await db.select().from(users).where(eq(users.id, fromUserId)).limit(1);
    const [receiver] = await db.select().from(users).where(eq(users.id, toUserId)).limit(1);

    if (!sender) {
      return res.status(404).json({
        success: false,
        message: 'Sender not found',
      });
    }

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'Receiver not found',
      });
    }

    // Check sender balance
    const senderBalance = parseFloat(sender.walletBalance);
    if (senderBalance < amount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient balance. Available: ₹${senderBalance.toFixed(2)}, Required: ₹${amount.toFixed(2)}`,
      });
    }

    // Perform transfer (deduct from sender, add to receiver)
    await db
      .update(users)
      .set({
        walletBalance: sql`${users.walletBalance} - ${amount}`,
      })
      .where(eq(users.id, fromUserId));

    await db
      .update(users)
      .set({
        walletBalance: sql`${users.walletBalance} + ${amount}`,
      })
      .where(eq(users.id, toUserId));

    // Record transaction for sender (debit)
    await db.insert(walletTransactions).values({
      userId: fromUserId,
      type: 'debit',
      amount: amount.toString(),
      description: `Transfer to ${receiver.fullName} - ${description}`,
      remarks: remarks || null,
      balanceBefore: sender.walletBalance,
      balanceAfter: (senderBalance - amount).toFixed(2),
      status: 'completed',
      createdBy: 'super_admin',
    });

    // Record transaction for receiver (credit)
    const receiverBalance = parseFloat(receiver.walletBalance);
    await db.insert(walletTransactions).values({
      userId: toUserId,
      type: 'credit',
      amount: amount.toString(),
      description: `Transfer from ${sender.fullName} - ${description}`,
      remarks: remarks || null,
      balanceBefore: receiver.walletBalance,
      balanceAfter: (receiverBalance + amount).toFixed(2),
      status: 'completed',
      createdBy: 'super_admin',
    });

    res.json({
      success: true,
      message: `Successfully transferred ₹${amount.toFixed(2)} from ${sender.fullName} to ${receiver.fullName}`,
      data: {
        fromUser: {
          id: sender.id,
          name: sender.fullName,
          newBalance: (senderBalance - amount).toFixed(2),
        },
        toUser: {
          id: receiver.id,
          name: receiver.fullName,
          newBalance: (receiverBalance + amount).toFixed(2),
        },
        amount: amount.toFixed(2),
      },
    });
  } catch (error: any) {
    console.error('Wallet transfer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to transfer balance',
      error: error.message,
    });
  }
}
