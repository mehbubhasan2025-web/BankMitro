import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { upiPaymentRequests } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticate } from '../../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const { requestId, reason } = req.body;

      if (!requestId) {
        return res.status(400).json({ error: 'Request ID is required' });
      }

      // Fetch the UPI payment request
      const request = await db
        .select()
        .from(upiPaymentRequests)
        .where(
          and(
            eq(upiPaymentRequests.id, requestId),
            eq(upiPaymentRequests.status, 'pending')
          )
        )
        .limit(1);

      if (request.length === 0) {
        return res.status(404).json({ error: 'Payment request not found or already processed' });
      }

      // Update payment request status
      await db
        .update(upiPaymentRequests)
        .set({
          status: 'rejected',
          rejectionReason: reason || 'Rejected by super admin',
          reviewedBy: req.user!.id,
          reviewedAt: new Date(),
        })
        .where(eq(upiPaymentRequests.id, requestId));

      res.json({
        success: true,
        message: 'Payment request rejected',
      });
    } catch (error) {
      console.error('Error rejecting UPI payment:', error);
      res.status(500).json({
        error: 'Failed to reject payment',
        message: String(error),
      });
    }
  },
];
