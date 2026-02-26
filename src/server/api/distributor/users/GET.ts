import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { verifyToken } from '../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Verify distributor authentication
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'distributor') {
      return res.status(403).json({ error: 'Forbidden - Distributor access required' });
    }

    const distributorId = decoded.userId;

    // Fetch all retailers created by this distributor (where parentId = distributorId)
    const userList = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        mobile: users.mobile,
        role: users.role,
        businessName: users.businessName,
        gstNumber: users.gstNumber,
        panNumber: users.panNumber,
        address: users.address,
        city: users.city,
        state: users.state,
        pincode: users.pincode,
        walletBalance: users.walletBalance,
        commissionRate: users.commissionRate,
        commissionPackageId: users.commissionPackageId,
        isActive: users.isActive,
        isVerified: users.isVerified,
        aepsActivated: users.aepsActivated,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.parentId, distributorId));

    return res.json({
      success: true,
      data: userList,
    });
  } catch (error) {
    console.error('Fetch Retailers Error:', error);
    return res.status(500).json({
      error: 'Failed to fetch retailers',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
