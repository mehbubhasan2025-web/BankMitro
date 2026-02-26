import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { brands, users } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const brandId = parseInt(req.params.brandId);

      if (isNaN(brandId)) {
        return res.status(400).json({ error: 'Invalid brand ID' });
      }

      // Check if brand exists
      const brand = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1);

      if (brand.length === 0) {
        return res.status(404).json({ error: 'Brand not found' });
      }

      // Check if any admins are using this brand
      const adminsUsingBrand = await db
        .select()
        .from(users)
        .where(eq(users.brandId, brandId))
        .limit(1);

      if (adminsUsingBrand.length > 0) {
        return res.status(400).json({
          error: 'Cannot delete brand that is assigned to admins',
        });
      }

      // Delete brand
      await db.delete(brands).where(eq(brands.id, brandId));

      return res.status(200).json({
        success: true,
        message: 'Brand deleted successfully',
      });
    } catch (error) {
      console.error('Delete brand error:', error);
      return res.status(500).json({
        error: 'Failed to delete brand',
        message: String(error),
      });
    }
  },
];
