import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { eq, and } from 'drizzle-orm';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is distributor
      if (req.user!.role !== 'distributor') {
        return res.status(403).json({ error: 'Forbidden: Distributor access required' });
      }

      const { serviceType, userRole } = req.query;

      // Build query conditions
      const conditions = [];

      // Distributor can only see slabs for retailer role
      if (userRole && userRole === 'retailer') {
        conditions.push(eq(commissionSlabs.userRole, userRole as any));
      }

      if (serviceType) {
        conditions.push(eq(commissionSlabs.serviceType, serviceType as any));
      }

      // Fetch slabs
      const slabs = await db
        .select()
        .from(commissionSlabs)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(commissionSlabs.serviceType, commissionSlabs.userRole, commissionSlabs.minAmount);

      // Filter to only show retailer slabs
      const filteredSlabs = slabs.filter((slab) => slab.userRole === 'retailer');

      return res.json({
        success: true,
        slabs: filteredSlabs,
      });
    } catch (error) {
      console.error('Get commission slabs error:', error);
      return res.status(500).json({
        error: 'Failed to fetch commission slabs',
        message: String(error),
      });
    }
  },
];
