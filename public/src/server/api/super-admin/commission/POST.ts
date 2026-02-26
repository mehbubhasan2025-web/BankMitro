import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionConfig } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const { adminId, serviceType, rateType, rateValue, serviceFeeType, serviceFeeValue } = req.body;

      // Validate required fields
      if (!adminId || !serviceType || !rateType || rateValue === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Check if config already exists for this admin and service type
      const existing = await db
        .select()
        .from(commissionConfig)
        .where(and(eq(commissionConfig.adminId, adminId), eq(commissionConfig.serviceType, serviceType)))
        .limit(1);

      if (existing.length > 0) {
        return res.status(400).json({
          error: 'Commission configuration already exists for this admin and service type',
        });
      }

      // Create commission config
      const result = await db.insert(commissionConfig).values({
        adminId,
        serviceType,
        rateType,
        rateValue,
        serviceFeeType: serviceFeeType || 'percentage',
        serviceFeeValue: serviceFeeValue || 0,
        isActive: true,
      });

      const insertId = Number(result[0].insertId);
      const newConfig = await db
        .select()
        .from(commissionConfig)
        .where(eq(commissionConfig.id, insertId))
        .limit(1);

      return res.status(201).json({
        success: true,
        message: 'Commission configuration created successfully',
        commission: newConfig[0],
      });
    } catch (error) {
      console.error('Create commission config error:', error);
      return res.status(500).json({
        error: 'Failed to create commission configuration',
        message: String(error),
      });
    }
  },
];
