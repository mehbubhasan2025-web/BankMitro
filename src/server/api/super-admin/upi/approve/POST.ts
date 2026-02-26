import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { upiPaymentRequests, users, transactions } from '../../../../db/schema.js';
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

      const { requestId } = req.body;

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

      const paymentRequest = request[0];

      // Fetch the admin user
      const admin = await db
        .select()
        .from(users)
        .where(eq(users.id, paymentRequest.adminId))
        .limit(1);

      if (admin.length === 0) {
        return res.status(404).json({ error: 'Admin not found' });
      }

      const adminUser = admin[0];

      // Credit admin wallet
      const newBalance = (adminUser.walletBalance || 0) + paymentRequest.amount;

      await db
        .update(users)
        .set({ walletBalance: newBalance })
        .where(eq(users.id, adminUser.id));

      // Update payment request status
      await db
        .update(upiPaymentRequests)
        .set({
          status: 'approved',
          reviewedBy: req.user!.id,
          reviewedAt: new Date(),
        })
        .where(eq(upiPaymentRequests.id, requestId));

      // Create transaction record
      const transactionId = `UPI_${Date.now()}_${requestId}`;
      await db.insert(transactions).values({
        userId: adminUser.id,
        type: 'wallet',
        service: 'upi_load',
        amount: paymentRequest.amount.toString(),
        transactionId,
        status: 'success',
        metadata: JSON.stringify({
          upiRequestId: requestId,
          upiTransactionId: paymentRequest.upiTransactionId,
          approvedBy: req.user!.id,
          approvedByName: req.user!.fullName,
          description: `Wallet loaded via UPI - ${paymentRequest.upiTransactionId}`,
        }),
      });

      res.json({
        success: true,
        message: 'Payment request approved and wallet credited',
        data: {
          adminId: adminUser.id,
          adminName: adminUser.fullName,
          amount: paymentRequest.amount,
          newBalance,
        },
      });
    } catch (error) {
      console.error('Error approving UPI payment:', error);
      res.status(500).json({
        error: 'Failed to approve payment',
        message: String(error),
      });
    }
  },
];
