import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionSlabs } from '../../../db/schema.js';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { eq, and, or, lte, gte, sql } from 'drizzle-orm';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is admin or distributor
      if (req.user!.role !== 'admin' && req.user!.role !== 'distributor') {
        return res.status(403).json({ error: 'Forbidden: Admin or Distributor access required' });
      }

      const { serviceType, userRole, operator, type, minAmount, maxAmount, rateType, rateValue } = req.body;

      // Validate required fields
      if (!serviceType || !userRole || minAmount === undefined || maxAmount === undefined || !rateType || rateValue === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Admin can create slabs for distributor and retailer
      // Distributor can only create slabs for retailer
      if (req.user!.role === 'distributor' && userRole !== 'retailer') {
        return res.status(403).json({ error: 'Distributor can only create slabs for retailer role' });
      }
      
      if (req.user!.role === 'admin' && userRole !== 'distributor' && userRole !== 'retailer') {
        return res.status(403).json({ error: 'Admin can only create slabs for distributor and retailer roles' });
      }

      // Validate amount range
      if (parseFloat(minAmount) >= parseFloat(maxAmount)) {
        return res.status(400).json({ error: 'Min amount must be less than max amount' });
      }

      // Check for overlapping slabs (including operator match)
      const conditions = [
        eq(commissionSlabs.serviceType, serviceType),
        eq(commissionSlabs.userRole, userRole),
      ];

      // Add operator condition if provided
      if (operator) {
        conditions.push(eq(commissionSlabs.operator, operator));
      } else {
        // If no operator specified, check for slabs without operator
        conditions.push(sql`${commissionSlabs.operator} IS NULL`);
      }

      const overlappingSlabs = await db
        .select()
        .from(commissionSlabs)
        .where(
          and(
            ...conditions,
            or(
              // New slab's min is within existing range
              and(
                lte(commissionSlabs.minAmount, minAmount),
                gte(commissionSlabs.maxAmount, minAmount)
              ),
              // New slab's max is within existing range
              and(
                lte(commissionSlabs.minAmount, maxAmount),
                gte(commissionSlabs.maxAmount, maxAmount)
              ),
              // New slab completely contains existing range
              and(
                gte(commissionSlabs.minAmount, minAmount),
                lte(commissionSlabs.maxAmount, maxAmount)
              )
            )
          )
        );

      if (overlappingSlabs.length > 0) {
        return res.status(400).json({ error: 'Amount range overlaps with existing slab' });
      }

      // Create commission slab
      const result = await db.insert(commissionSlabs).values({
        serviceType,
        userRole,
        operator: operator || null,
        type: type || 'commission',
        minAmount,
        maxAmount,
        rateType,
        rateValue,
        isActive: true,
      });

      // Fetch the newly created slab
      const insertId = Number(result[0].insertId);
      const newSlab = await db
        .select()
        .from(commissionSlabs)
        .where(eq(commissionSlabs.id, insertId))
        .limit(1);

      return res.status(201).json({
        success: true,
        message: 'Commission slab created successfully',
        slab: newSlab[0],
      });
    } catch (error) {
      console.error('Create commission slab error:', error);
      return res.status(500).json({
        error: 'Failed to create commission slab',
        message: String(error),
      });
    }
  },
];
