import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionConfig, users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      // Fetch all commission configs with admin names
      const configs = await db
        .select({
          id: commissionConfig.id,
          adminId: commissionConfig.adminId,
          adminName: users.fullName,
          serviceType: commissionConfig.serviceType,
          rateType: commissionConfig.rateType,
          rateValue: commissionConfig.rateValue,
          serviceFeeType: commissionConfig.serviceFeeType,
          serviceFeeValue: commissionConfig.serviceFeeValue,
          isActive: commissionConfig.isActive,
          createdAt: commissionConfig.createdAt,
        })
        .from(commissionConfig)
        .leftJoin(users, eq(commissionConfig.adminId, users.id));

      return res.status(200).json({
        success: true,
        commissions: configs,
      });
    } catch (error) {
      console.error('Get commission configs error:', error);
      return res.status(500).json({
        error: 'Failed to fetch commission configurations',
        message: String(error),
      });
    }
  },
];
