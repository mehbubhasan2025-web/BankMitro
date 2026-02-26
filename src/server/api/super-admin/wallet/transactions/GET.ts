import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { walletTransactions, users } from '../../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const adminUser = (req as any).user;

    if (!adminUser || adminUser.role !== 'super_admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Fetch all wallet transactions with user details
    const transactions = await db
      .select({
        id: walletTransactions.id,
        userId: walletTransactions.userId,
        type: walletTransactions.type,
        amount: walletTransactions.amount,
        balanceBefore: walletTransactions.balanceBefore,
        balanceAfter: walletTransactions.balanceAfter,
        description: walletTransactions.description,
        createdBy: walletTransactions.createdBy,
        createdAt: walletTransactions.createdAt,
        user: {
          userId: users.userId,
          fullName: users.fullName,
          role: users.role,
        },
      })
      .from(walletTransactions)
      .leftJoin(users, eq(walletTransactions.userId, users.id))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(100);

    res.json({
      success: true,
      transactions,
    });
  } catch (error) {
    console.error('Error fetching wallet transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
}
