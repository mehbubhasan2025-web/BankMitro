import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { brands } from '../../../db/schema.js';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      // Fetch all brands
      const allBrands = await db.select().from(brands);

      return res.status(200).json({
        success: true,
        brands: allBrands,
      });
    } catch (error) {
      console.error('Get brands error:', error);
      return res.status(500).json({
        error: 'Failed to fetch brands',
        message: String(error),
      });
    }
  },
];
