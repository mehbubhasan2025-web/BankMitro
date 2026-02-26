import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { commissionSlabs, users } from '../../db/schema.js';
import { eq, and } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Get user from request (set by auth middleware)
    const userId = (req as any).userId;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    // Get user details
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Only allow admin, distributor, and retailer to view their commission
    if (!['admin', 'distributor', 'retailer'].includes(user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Only Admin, Distributor, and Retailer can view commission rates' 
      });
    }

    // Fetch commission slabs for this user's role
    // These are the rates set by their upline
    const slabs = await db
      .select()
      .from(commissionSlabs)
      .where(
        and(
          eq(commissionSlabs.userRole, user.role),
          eq(commissionSlabs.isActive, true)
        )
      )
      .orderBy(commissionSlabs.serviceType, commissionSlabs.minAmount);

    return res.json({
      success: true,
      slabs,
      userInfo: {
        role: user.role,
        name: user.fullName,
        mobile: user.mobile,
        userId: user.userId,
      },
    });
  } catch (error) {
    console.error('Error fetching my commission:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch commission rates',
      message: String(error),
    });
  }
}
