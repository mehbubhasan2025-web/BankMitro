import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { and, eq, lte, gte } from 'drizzle-orm';

interface CalculateCommissionRequest {
  serviceType: 'aeps' | 'dmt' | 'bbps' | 'cms' | 'recharge' | 'pancard';
  amount: number;
  userRole: 'admin' | 'distributor' | 'retailer';
}

export default async function handler(req: Request, res: Response) {
  try {
    const { serviceType, amount, userRole } = req.body as CalculateCommissionRequest;

    // Validation
    if (!serviceType || !amount || !userRole) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: serviceType, amount, userRole',
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be greater than 0',
      });
    }

    // Find matching commission slab
    const slabs = await db
      .select()
      .from(commissionSlabs)
      .where(
        and(
          eq(commissionSlabs.serviceType, serviceType as any),
          eq(commissionSlabs.userRole, userRole as any),
          eq(commissionSlabs.isActive, true),
          lte(commissionSlabs.minAmount, amount.toString()),
          gte(commissionSlabs.maxAmount, amount.toString())
        )
      )
      .limit(1);

    if (slabs.length === 0) {
      return res.status(200).json({
        success: true,
        commission: 0,
        rateType: null,
        rateValue: null,
        message: 'No commission slab found for this amount',
      });
    }

    const slab = slabs[0];
    let commission = 0;

    if (slab.rateType === 'percentage') {
      commission = (amount * parseFloat(slab.rateValue)) / 100;
    } else if (slab.rateType === 'flat') {
      commission = parseFloat(slab.rateValue);
    }

    // Round to 2 decimal places
    commission = Math.round(commission * 100) / 100;

    return res.status(200).json({
      success: true,
      commission,
      rateType: slab.rateType,
      rateValue: parseFloat(slab.rateValue),
      slabId: slab.id,
      minAmount: parseFloat(slab.minAmount),
      maxAmount: parseFloat(slab.maxAmount),
    });
  } catch (error) {
    console.error('Commission calculation error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to calculate commission',
      message: String(error),
    });
  }
}
