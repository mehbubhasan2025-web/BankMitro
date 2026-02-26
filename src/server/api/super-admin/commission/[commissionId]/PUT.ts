import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { commissionConfig } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const commissionId = parseInt(req.params.commissionId);

      if (isNaN(commissionId)) {
        return res.status(400).json({ error: 'Invalid commission ID' });
      }

      const { rateType, rateValue, serviceFeeType, serviceFeeValue } = req.body;

      // Check if config exists
      const existing = await db
        .select()
        .from(commissionConfig)
        .where(eq(commissionConfig.id, commissionId))
        .limit(1);

      if (existing.length === 0) {
        return res.status(404).json({ error: 'Commission configuration not found' });
      }

      // Update commission config
      await db
        .update(commissionConfig)
        .set({
          rateType: rateType || existing[0].rateType,
          rateValue: rateValue !== undefined ? rateValue : existing[0].rateValue,
          serviceFeeType: serviceFeeType || existing[0].serviceFeeType,
          serviceFeeValue: serviceFeeValue !== undefined ? serviceFeeValue : existing[0].serviceFeeValue,
          updatedAt: new Date(),
        })
        .where(eq(commissionConfig.id, commissionId));

      const updated = await db
        .select()
        .from(commissionConfig)
        .where(eq(commissionConfig.id, commissionId))
        .limit(1);

      return res.status(200).json({
        success: true,
        message: 'Commission configuration updated successfully',
        commission: updated[0],
      });
    } catch (error) {
      console.error('Update commission config error:', error);
      return res.status(500).json({
        error: 'Failed to update commission configuration',
        message: String(error),
      });
    }
  },
];
