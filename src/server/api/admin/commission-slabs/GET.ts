import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { eq, and } from 'drizzle-orm';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is admin or distributor
      if (req.user!.role !== 'admin' && req.user!.role !== 'distributor') {
        return res.status(403).json({ error: 'Forbidden: Admin or Distributor access required' });
      }

      const { serviceType, userRole } = req.query;

      // Build query conditions
      const conditions = [];

      // Admin can see slabs for distributor and retailer
      // Distributor can only see slabs for retailer
      if (req.user!.role === 'distributor') {
        conditions.push(eq(commissionSlabs.userRole, 'retailer'));
      } else if (userRole && (userRole === 'distributor' || userRole === 'retailer')) {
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

      // Filter based on user role
      const filteredSlabs = req.user!.role === 'distributor'
        ? slabs.filter((slab) => slab.userRole === 'retailer')
        : slabs.filter((slab) => slab.userRole === 'distributor' || slab.userRole === 'retailer');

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
