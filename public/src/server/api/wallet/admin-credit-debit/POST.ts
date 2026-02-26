import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, transactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate, requireAdmin } from '../../../../lib/auth-middleware.js';

export default [authenticate, requireAdmin, async function handler(req: Request, res: Response) {
  try {
    // User is already authenticated and verified as admin by middleware
    const { userId, amount, type, description, reference } = req.body;

    // Validate input
    if (!userId || !amount || !type) {
      return res.status(400).json({ error: 'Missing required fields: userId, amount, type' });
    }

    if (type !== 'credit' && type !== 'debit') {
      return res.status(400).json({ error: 'Invalid type. Must be credit or debit' });
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Get target user
    const targetUser = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!targetUser || targetUser.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const currentBalance = parseFloat(targetUser[0].walletBalance || '0');

    // Check if debit would result in negative balance
    if (type === 'debit' && currentBalance < amountNum) {
      return res.status(400).json({ 
        error: 'Insufficient balance',
        currentBalance,
        requestedAmount: amountNum
      });
    }

    // Calculate new balance
    const newBalance = type === 'credit' 
      ? currentBalance + amountNum 
      : currentBalance - amountNum;

    // Update user wallet balance
    await db.update(users)
      .set({ 
        walletBalance: newBalance.toFixed(2),
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));

    // Create transaction record
    const transactionData = {
      userId: userId,
      type: 'wallet' as const,
      service: `admin_${type}`,
      amount: amountNum.toFixed(2),
      status: 'success' as const,
      transactionId: reference || `ADMIN-${type.toUpperCase()}-${Date.now()}`,
      externalRef: reference,
      metadata: JSON.stringify({ description: description || `Admin ${type} - ${amountNum}`, balanceAfter: newBalance.toFixed(2) }),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.insert(transactions).values(transactionData);
    const insertId = Number(result[0].insertId);
    const newTransaction = await db.select().from(transactions).where(eq(transactions.id, insertId)).limit(1);

    return res.status(200).json({
      success: true,
      message: `Successfully ${type}ed ${amountNum} to user wallet`,
      transaction: newTransaction[0],
      previousBalance: currentBalance,
      newBalance: newBalance,
      user: {
        id: targetUser[0].id,
        name: targetUser[0].fullName,
        email: targetUser[0].email,
        role: targetUser[0].role
      }
    });

  } catch (error) {
    console.error('Admin credit/debit error:', error);
    return res.status(500).json({ 
      error: 'Failed to process wallet transaction',
      message: String(error)
    });
  }
}];
