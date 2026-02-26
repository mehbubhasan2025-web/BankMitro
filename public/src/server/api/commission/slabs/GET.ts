import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

type UserRole = 'admin' | 'distributor' | 'retailer';

export default async function handler(req: Request, res: Response) {
  try {
    const { serviceType, userRole } = req.query;

    let query = db.select().from(commissionSlabs);

    // Apply filters if provided
    const conditions = [];
    if (serviceType && typeof serviceType === 'string') {
      conditions.push(eq(commissionSlabs.serviceType, serviceType as any));
    }
    if (userRole && typeof userRole === 'string') {
      conditions.push(eq(commissionSlabs.userRole, userRole as UserRole));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const slabs = await query;

    return res.status(200).json({
      success: true,
      slabs: slabs.map(slab => ({
        ...slab,
        minAmount: parseFloat(slab.minAmount),
        maxAmount: parseFloat(slab.maxAmount),
        rateValue: parseFloat(slab.rateValue),
      })),
    });
  } catch (error) {
    console.error('Get commission slabs error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch commission slabs',
      message: String(error),
    });
  }
}
