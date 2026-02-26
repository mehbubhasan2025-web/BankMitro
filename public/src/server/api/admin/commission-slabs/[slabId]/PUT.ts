import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { commissionSlabs } from '../../../../db/schema.js';
import { authenticate } from '../../../../../lib/auth-middleware.js';
import { eq, and, or, lte, gte, ne, sql } from 'drizzle-orm';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is admin or distributor
      if (req.user!.role !== 'admin' && req.user!.role !== 'distributor') {
        return res.status(403).json({ error: 'Forbidden: Admin or Distributor access required' });
      }

      const slabId = parseInt(req.params.slabId);
      const { operator, type, minAmount, maxAmount, rateType, rateValue, isActive } = req.body;

      // Check if slab exists
      const existingSlab = await db
        .select()
        .from(commissionSlabs)
        .where(eq(commissionSlabs.id, slabId))
        .limit(1);

      if (existingSlab.length === 0) {
        return res.status(404).json({ error: 'Commission slab not found' });
      }

      // Admin can only update slabs for distributor and retailer
      if (existingSlab[0].userRole !== 'distributor' && existingSlab[0].userRole !== 'retailer') {
        return res.status(403).json({ error: 'Admin can only update slabs for distributor and retailer roles' });
      }

      // Validate amount range if provided
      if (minAmount !== undefined && maxAmount !== undefined) {
        if (parseFloat(minAmount) >= parseFloat(maxAmount)) {
          return res.status(400).json({ error: 'Min amount must be less than max amount' });
        }
      }

      // Check for overlapping slabs if amount range is being updated
      if (minAmount !== undefined || maxAmount !== undefined) {
        const newMinAmount = minAmount !== undefined ? minAmount : existingSlab[0].minAmount;
        const newMaxAmount = maxAmount !== undefined ? maxAmount : existingSlab[0].maxAmount;
        const newOperator = operator !== undefined ? operator : existingSlab[0].operator;

        const conditions = [
          eq(commissionSlabs.serviceType, existingSlab[0].serviceType),
          eq(commissionSlabs.userRole, existingSlab[0].userRole),
          ne(commissionSlabs.id, slabId), // Exclude current slab
        ];

        // Add operator condition
        if (newOperator) {
          conditions.push(eq(commissionSlabs.operator, newOperator));
        } else {
          conditions.push(sql`${commissionSlabs.operator} IS NULL`);
        }

        const overlappingSlabs = await db
          .select()
          .from(commissionSlabs)
          .where(
            and(
              ...conditions,
              or(
                and(
                  lte(commissionSlabs.minAmount, newMinAmount),
                  gte(commissionSlabs.maxAmount, newMinAmount)
                ),
                and(
                  lte(commissionSlabs.minAmount, newMaxAmount),
                  gte(commissionSlabs.maxAmount, newMaxAmount)
                ),
                and(
                  gte(commissionSlabs.minAmount, newMinAmount),
                  lte(commissionSlabs.maxAmount, newMaxAmount)
                )
              )
            )
          );

        if (overlappingSlabs.length > 0) {
          return res.status(400).json({ error: 'Amount range overlaps with existing slab' });
        }
      }

      // Update commission slab
      const updateData: any = {};
      if (operator !== undefined) updateData.operator = operator || null;
      if (type !== undefined) updateData.type = type;
      if (minAmount !== undefined) updateData.minAmount = minAmount;
      if (maxAmount !== undefined) updateData.maxAmount = maxAmount;
      if (rateType !== undefined) updateData.rateType = rateType;
      if (rateValue !== undefined) updateData.rateValue = rateValue;
      if (isActive !== undefined) updateData.isActive = isActive;

      await db
        .update(commissionSlabs)
        .set(updateData)
        .where(eq(commissionSlabs.id, slabId));

      // Fetch updated slab
      const updatedSlab = await db
        .select()
        .from(commissionSlabs)
        .where(eq(commissionSlabs.id, slabId))
        .limit(1);

      return res.json({
        success: true,
        message: 'Commission slab updated successfully',
        slab: updatedSlab[0],
      });
    } catch (error) {
      console.error('Update commission slab error:', error);
      return res.status(500).json({
        error: 'Failed to update commission slab',
        message: String(error),
      });
    }
  },
];
