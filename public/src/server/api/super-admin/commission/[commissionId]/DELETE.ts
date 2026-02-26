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

      // Check if config exists
      const config = await db
        .select()
        .from(commissionConfig)
        .where(eq(commissionConfig.id, commissionId))
        .limit(1);

      if (config.length === 0) {
        return res.status(404).json({ error: 'Commission configuration not found' });
      }

      // Delete commission config
      await db.delete(commissionConfig).where(eq(commissionConfig.id, commissionId));

      return res.status(200).json({
        success: true,
        message: 'Commission configuration deleted successfully',
      });
    } catch (error) {
      console.error('Delete commission config error:', error);
      return res.status(500).json({
        error: 'Failed to delete commission configuration',
        message: String(error),
      });
    }
  },
];
