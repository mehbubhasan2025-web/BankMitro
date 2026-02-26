import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, brands, upiPaymentRequests, transactions } from '../../../db/schema.js';
import { eq, and, gte, sql } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Count total admins
    const adminCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.role, 'admin'));

    // Count total brands
    const brandCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(brands);

    // Count pending UPI requests
    const pendingUpiCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(upiPaymentRequests)
      .where(eq(upiPaymentRequests.status, 'pending'));

    // Calculate total commission (sum of all commission from transactions)
    const commissionSum = await db
      .select({ total: sql<number>`COALESCE(SUM(commission), 0)` })
      .from(transactions)
      .where(eq(transactions.status, 'success'));

    // Count active users (all roles except super_admin)
    const activeUserCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(
        and(
          eq(users.isActive, true),
          sql`role != 'super_admin'`
        )
      );

    // Count today's transactions
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTransactionCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(transactions)
      .where(gte(transactions.createdAt, today));

    const stats = {
      totalAdmins: Number(adminCount[0]?.count || 0),
      totalBrands: Number(brandCount[0]?.count || 0),
      pendingUpiRequests: Number(pendingUpiCount[0]?.count || 0),
      totalCommission: Number(commissionSum[0]?.total || 0),
      activeUsers: Number(activeUserCount[0]?.count || 0),
      todayTransactions: Number(todayTransactionCount[0]?.count || 0),
    };

    return res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard statistics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
