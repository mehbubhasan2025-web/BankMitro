import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, brands } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    // Check if user is super admin
    if (req.user!.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden: Super admin access required' });
    }

    // Fetch all admin users with their brand information
    const admins = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        mobile: users.mobile,
        brandId: users.brandId,
        brandName: brands.brandName,
        walletBalance: users.walletBalance,
        isActive: users.isActive,
        businessName: users.businessName,
        gstNumber: users.gstNumber,
        panNumber: users.panNumber,
        address: users.address,
        city: users.city,
        state: users.state,
        pincode: users.pincode,
        createdAt: users.createdAt,
      })
      .from(users)
      .leftJoin(brands, eq(users.brandId, brands.id))
      .where(eq(users.role, 'admin'));

    return res.status(200).json({
      success: true,
      admins,
    });
  } catch (error) {
    console.error('Get admins error:', error);
    return res.status(500).json({
      error: 'Failed to fetch admins',
      message: String(error),
    });
  }
}];
