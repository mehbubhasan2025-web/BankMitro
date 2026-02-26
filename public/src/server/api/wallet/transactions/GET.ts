import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, users } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    // User is already authenticated by middleware
    const userId = req.user!.id;

    // Get query parameters
    const { limit = '50', offset = '0' } = req.query;

    // Build query
    let query = db.select({
      id: transactions.id,
      userId: transactions.userId,
      type: transactions.type,
      service: transactions.service,
      amount: transactions.amount,
      status: transactions.status,
      transactionId: transactions.transactionId,
      externalRef: transactions.externalRef,
      metadata: transactions.metadata,
      createdAt: transactions.createdAt,
      updatedAt: transactions.updatedAt
    })
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt))
    .limit(parseInt(limit as string))
    .offset(parseInt(offset as string));

    const userTransactions = await query;

    // Get user's current balance
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const currentBalance = user && user.length > 0 ? parseFloat(user[0].walletBalance || '0') : 0;

    return res.status(200).json({
      success: true,
      currentBalance,
      transactions: userTransactions,
      pagination: {
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        total: userTransactions.length
      }
    });

  } catch (error) {
    console.error('Get wallet transactions error:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch wallet transactions',
      message: String(error)
    });
  }
}];
