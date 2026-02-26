import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { commissionSlabs } from '../../../../db/schema.js';
import { authenticate } from '../../../../../lib/auth-middleware.js';
import { eq } from 'drizzle-orm';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const slabId = parseInt(req.params.slabId);

      // Check if slab exists
      const existingSlab = await db
        .select()
        .from(commissionSlabs)
        .where(eq(commissionSlabs.id, slabId))
        .limit(1);

      if (existingSlab.length === 0) {
        return res.status(404).json({ error: 'Commission slab not found' });
      }

      // Delete commission slab
      await db.delete(commissionSlabs).where(eq(commissionSlabs.id, slabId));

      return res.status(200).json({
        success: true,
        message: 'Commission slab deleted successfully',
      });
    } catch (error) {
      console.error('Delete commission slab error:', error);
      return res.status(500).json({
        error: 'Failed to delete commission slab',
        message: String(error),
      });
    }
  },
];
