import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq, ne, or, like, sql } from 'drizzle-orm';
import { verifyToken } from '../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Verify super admin token
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden: Super Admin access required' });
    }

    // Get query parameters for filtering
    const { role, search, brandId } = req.query;
    console.log('Query params:', { role, search, brandId }); // Using query params

    // Build query
    let query = db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        mobile: users.mobile,
        role: users.role,
        businessName: users.businessName,
        walletBalance: users.walletBalance,
        isActive: users.isActive,
        isVerified: users.isVerified,
        parentId: users.parentId,
        brandId: users.brandId,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(ne(users.role, 'super_admin')); // Exclude super admins

    // Apply filters
    const conditions = [ne(users.role, 'super_admin')];

    if (role && role !== 'all') {
      const validRoles = ['admin', 'distributor', 'retailer'];
      if (validRoles.includes(role as string)) {
        conditions.push(eq(users.role, role as any));
      }
    }

    if (brandId) {
      conditions.push(eq(users.brandId, parseInt(brandId as string)));
    }

    if (search) {
      const searchTerm = `%${search}%`;
      conditions.push(
        or(
          like(users.fullName, searchTerm),
          like(users.email, searchTerm),
          like(users.mobile, searchTerm)
        )!
      );
    }

    // Fetch users with conditions
    const allUsers = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        mobile: users.mobile,
        role: users.role,
        businessName: users.businessName,
        walletBalance: users.walletBalance,
        isActive: users.isActive,
        isVerified: users.isVerified,
        parentId: users.parentId,
        brandId: users.brandId,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(sql`${sql.join(conditions, sql` AND `)}`);

    console.log(`Super admin fetched ${allUsers.length} users`);

    res.json({
      success: true,
      data: allUsers,
    });
  } catch (error) {
    console.error('Error fetching users for super admin:', error);
    res.status(500).json({
      error: 'Failed to fetch users',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
