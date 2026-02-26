import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { verifyToken } from '../../../../../lib/auth.js';
import { hashPassword } from '../../../../../lib/auth.js';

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

    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    // Get existing user
    const existingUser = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (existingUser.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent editing super admins
    if (existingUser[0].role === 'super_admin') {
      return res.status(403).json({ error: 'Cannot edit super admin users' });
    }

    const {
      email,
      fullName,
      mobile,
      role,
      businessName,
      walletBalance,
      isActive,
      isVerified,
      password,
    } = req.body;

    // Build update object
    const updateData: any = {};

    if (email !== undefined) updateData.email = email;
    if (fullName !== undefined) updateData.fullName = fullName;
    if (mobile !== undefined) updateData.mobile = mobile;
    if (role !== undefined) updateData.role = role;
    if (businessName !== undefined) updateData.businessName = businessName || null;
    if (walletBalance !== undefined) updateData.walletBalance = walletBalance.toString();
    if (isActive !== undefined) updateData.isActive = isActive;
    if (isVerified !== undefined) updateData.isVerified = isVerified;

    // Hash password if provided
    if (password && password.trim() !== '') {
      updateData.password = await hashPassword(password);
    }

    // Update user
    await db.update(users).set(updateData).where(eq(users.id, userId));

    // Fetch updated user
    const updatedUser = await db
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
      .where(eq(users.id, userId))
      .limit(1);

    console.log(`Super admin updated user ${userId}:`, updateData);

    res.json({
      success: true,
      data: updatedUser[0],
      message: 'User updated successfully',
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      error: 'Failed to update user',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
