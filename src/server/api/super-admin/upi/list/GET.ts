import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { upiPaymentRequests, users } from '../../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { authenticate } from '../../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const { status } = req.query;

      // Build query
      const queryBuilder = db
        .select({
          id: upiPaymentRequests.id,
          adminId: upiPaymentRequests.adminId,
          adminName: users.fullName,
          adminEmail: users.email,
          amount: upiPaymentRequests.amount,
          upiTransactionId: upiPaymentRequests.upiTransactionId,
          paymentScreenshot: upiPaymentRequests.upiScreenshot,
          status: upiPaymentRequests.status,
          rejectionReason: upiPaymentRequests.rejectionReason,
          createdAt: upiPaymentRequests.createdAt,
          reviewedAt: upiPaymentRequests.reviewedAt,
        })
        .from(upiPaymentRequests)
        .leftJoin(users, eq(upiPaymentRequests.adminId, users.id))
        .orderBy(desc(upiPaymentRequests.createdAt));

      // Filter by status if provided
      const requests = status && typeof status === 'string'
        ? await queryBuilder.where(eq(upiPaymentRequests.status, status as 'pending' | 'approved' | 'rejected'))
        : await queryBuilder;

      res.json({ success: true, requests });
    } catch (error) {
      console.error('Error fetching UPI payment requests:', error);
      res.status(500).json({
        error: 'Failed to fetch payment requests',
        message: String(error),
      });
    }
  },
];
