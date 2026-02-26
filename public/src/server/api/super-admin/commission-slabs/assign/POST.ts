import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { verifyToken } from '../../../../../lib/auth.js';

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

    const { userId, commissionSlabId } = req.body;

    if (!userId || !commissionSlabId) {
      return res.status(400).json({ error: 'User ID and Commission Slab ID are required' });
    }

    // Get user details first
    const [user] = await db
      .select({
        id: users.id,
        fullName: users.fullName,
        role: users.role,
        userId: users.userId,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user's commission package (we'll use commissionPackageId field for now)
    await db
      .update(users)
      .set({ 
        commissionPackageId: commissionSlabId,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));

    console.log(`Assigned commission slab ${commissionSlabId} to user ${userId}`);

    res.json({
      success: true,
      message: 'Commission slab assigned successfully',
      user: {
        fullName: user.fullName,
        role: user.role,
        userId: user.userId,
      },
    });
  } catch (error) {
    console.error('Error assigning commission slab:', error);
    res.status(500).json({
      error: 'Failed to assign commission slab',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
