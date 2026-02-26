import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users, sessions } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken, verifyPassword } from '../../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required.',
      });
    }

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format.',
      });
    }

    // Find user by email
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (userList.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials.',
      });
    }

    const user = userList[0];

    // Verify it's a super admin
    if (user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied. Super Admin credentials required.',
      });
    }

    // Verify password
    if (!verifyPassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials.',
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been deactivated. Please contact support.',
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Store session in database
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await db.insert(sessions).values({
      userId: user.id,
      token,
      expiresAt,
    });

    // Return success with token and user data
    return res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          mobile: user.mobile,
          businessName: user.businessName,
          walletBalance: user.walletBalance,
          isVerified: user.isVerified,
        },
      },
    });
  } catch (error) {
    console.error('Super Admin Login Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to login',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}