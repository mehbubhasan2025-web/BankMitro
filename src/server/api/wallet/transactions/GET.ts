import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { walletTransactions, users } from '../../../db/schema.js';
import { eq, and, gte, lte, desc, sql } from 'drizzle-orm';

/**
 * GET /api/wallet/transactions
 * Get wallet transaction history with filters and pagination
 * Available to all authenticated users
 */
export default async function handler(req: Request, response: Response) {
  try {
    const user = (req as any).user;
    const {
      page = '1',
      limit = '20',
      type,
      status,
      startDate,
      endDate,
    } = req.query;

    // Parse pagination
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    // Validate pagination
    if (isNaN(pageNum) || pageNum < 1) {
      return response.status(400).json({
        error: 'Invalid page number',
      });
    }

    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return response.status(400).json({
        error: 'Invalid limit (must be between 1 and 100)',
      });
    }

    // Build filters
    const filters: any[] = [eq(walletTransactions.userId, user.id)];

    if (type) {
      filters.push(eq(walletTransactions.type, type as string));
    }

    if (status) {
      filters.push(eq(walletTransactions.status, status as string));
    }

    if (startDate) {
      filters.push(gte(walletTransactions.createdAt, new Date(startDate as string)));
    }

    if (endDate) {
      filters.push(lte(walletTransactions.createdAt, new Date(endDate as string)));
    }

    // Get total count
    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(walletTransactions)
      .where(and(...filters));

    const totalCount = Number(countResult.count);
    const totalPages = Math.ceil(totalCount / limitNum);

    // Get transactions
    const transactions = await db
      .select()
      .from(walletTransactions)
      .where(and(...filters))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(limitNum)
      .offset(offset);

    // Get user's current balance
    const [currentUser] = await db
      .select({ walletBalance: users.walletBalance })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);

    const currentBalance = currentUser ? parseFloat(currentUser.walletBalance) : 0;

    // Format transactions
    const formattedTransactions = transactions.map((txn) => ({
      id: txn.id,
      transactionId: txn.transactionId,
      type: txn.type,
      amount: parseFloat(txn.amount),
      commission: parseFloat(txn.commission),
      charge: parseFloat(txn.charge),
      netAmount: parseFloat(txn.netAmount),
      balanceBefore: parseFloat(txn.balanceBefore),
      balanceAfter: parseFloat(txn.balanceAfter),
      relatedUser: txn.relatedUserId
        ? {
            id: txn.relatedUserId,
            name: txn.relatedUserName,
            mobile: txn.relatedUserMobile,
          }
        : null,
      description: txn.description,
      remarks: txn.remarks,
      reference: txn.reference,
      status: txn.status,
      metadata: txn.metadata ? JSON.parse(txn.metadata) : null,
      actionBy: txn.actionBy
        ? {
            id: txn.actionBy,
            name: txn.actionByName,
          }
        : null,
      createdAt: txn.createdAt,
      updatedAt: txn.updatedAt,
    }));

    return response.status(200).json({
      success: true,
      currentBalance,
      data: {
        transactions: formattedTransactions,
        pagination: {
          page: pageNum,
          limit: limitNum,
          totalCount,
          totalPages,
          hasNextPage: pageNum < totalPages,
          hasPreviousPage: pageNum > 1,
        },
      },
    });
  } catch (error: any) {
    console.error('Get transactions error:', error);
    return response.status(500).json({
      error: 'Internal server error',
      message: error.message || 'Failed to fetch transactions',
    });
  }
}
