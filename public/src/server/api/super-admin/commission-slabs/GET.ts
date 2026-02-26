import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { eq, and } from 'drizzle-orm';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const { serviceType, userRole } = req.query;

      // Build query conditions
      const conditions = [];
      if (serviceType) {
        conditions.push(eq(commissionSlabs.serviceType, serviceType as any));
      }
      if (userRole) {
        conditions.push(eq(commissionSlabs.userRole, userRole as any));
      }

      // Fetch slabs
      const slabs = conditions.length > 0
        ? await db.select().from(commissionSlabs).where(and(...conditions))
        : await db.select().from(commissionSlabs);

      return res.status(200).json({
        success: true,
        slabs,
      });
    } catch (error) {
      console.error('Fetch commission slabs error:', error);
      return res.status(500).json({
        error: 'Failed to fetch commission slabs',
        message: String(error),
      });
    }
  },
];
