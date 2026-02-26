import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { verifyToken } from '../../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided. Please login' 
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid token. Please login again' 
      });
    }

    // Verify user is super admin
    if (decoded.role !== 'super_admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized - Super Admin access required' 
      });
    }

    const { mobile } = req.query;

    if (!mobile || typeof mobile !== 'string') {
      return res.status(400).json({ 
        success: false, 
        message: 'Mobile number is required' 
      });
    }

    // Validate mobile number format (10 digits)
    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid mobile number format. Please enter 10 digits' 
      });
    }

    // Search for user by mobile number
    const userResult = await db.select().from(users).where(eq(users.mobile, mobile)).limit(1);

    if (userResult.length === 0) {
      return res.json({
        success: false,
        message: 'No user found with this mobile number',
      });
    }

    const user = userResult[0];

    res.json({
      success: true,
      message: 'User found',
      user: {
        id: user.id,
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        walletBalance: user.walletBalance || 0,
        brandId: user.brandId,
      },
    });
  } catch (error) {
    console.error('Error searching user by mobile:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to search user' 
    });
  }
}
