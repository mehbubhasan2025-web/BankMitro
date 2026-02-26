import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { verifyToken } from '../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Unauthorized - No token provided' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ success: false, message: 'Unauthorized - Invalid token' });
    }

    const userId = decoded.userId;

    const { fullName, email, mobile, businessName, address, gstNumber, panNumber } = req.body;

    // Validate required fields
    if (!fullName || !email || !mobile) {
      return res.status(400).json({ 
        success: false, 
        message: 'Full name, email, and mobile are required' 
      });
    }

    // Check if email is already taken by another user
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0 && existingUser[0].id !== userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email is already taken' 
      });
    }

    // Check if mobile is already taken by another user
    const existingMobile = await db
      .select()
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);

    if (existingMobile.length > 0 && existingMobile[0].id !== userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Mobile number is already taken' 
      });
    }

    // Update user profile
    await db
      .update(users)
      .set({
        fullName,
        email,
        mobile,
        businessName: businessName || null,
        address: address || null,
        gstNumber: gstNumber || null,
        panNumber: panNumber || null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    // Fetch updated user
    const updatedUser = await db
      .select({
        id: users.id,
        userId: users.userId,
        fullName: users.fullName,
        email: users.email,
        mobile: users.mobile,
        role: users.role,
        businessName: users.businessName,
        address: users.address,
        gstNumber: users.gstNumber,
        panNumber: users.panNumber,
        walletBalance: users.walletBalance,
        brandId: users.brandId,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser[0],
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update profile',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
