import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

interface CreateSlabRequest {
  serviceType: 'aeps' | 'dmt' | 'bbps' | 'cms' | 'recharge' | 'pancard';
  userRole: 'admin' | 'distributor' | 'retailer';
  minAmount: number;
  maxAmount: number;
  rateType: 'percentage' | 'flat';
  rateValue: number;
}

export default async function handler(req: Request, res: Response) {
  try {
    const { serviceType, userRole, minAmount, maxAmount, rateType, rateValue } = req.body as CreateSlabRequest;

    // Validation
    if (!serviceType || !userRole || minAmount === undefined || maxAmount === undefined || !rateType || rateValue === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
      });
    }

    if (minAmount < 0 || maxAmount < 0 || rateValue < 0) {
      return res.status(400).json({
        success: false,
        error: 'Amounts and rate value must be non-negative',
      });
    }

    if (minAmount >= maxAmount) {
      return res.status(400).json({
        success: false,
        error: 'Min amount must be less than max amount',
      });
    }

    if (rateType === 'percentage' && rateValue > 100) {
      return res.status(400).json({
        success: false,
        error: 'Percentage rate cannot exceed 100',
      });
    }

    // Insert slab
    const result = await db.insert(commissionSlabs).values({
      serviceType: serviceType as any,
      userRole,
      minAmount: minAmount.toString(),
      maxAmount: maxAmount.toString(),
      rateType,
      rateValue: rateValue.toString(),
      isActive: true,
    });

    const insertId = Number(result[0].insertId);
    const newSlab = await db.select().from(commissionSlabs).where(eq(commissionSlabs.id, insertId)).limit(1);

    return res.status(201).json({
      success: true,
      slab: {
        ...newSlab[0],
        minAmount: parseFloat(newSlab[0].minAmount),
        maxAmount: parseFloat(newSlab[0].maxAmount),
        rateValue: parseFloat(newSlab[0].rateValue),
      },
    });
  } catch (error) {
    console.error('Create commission slab error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create commission slab',
      message: String(error),
    });
  }
}
