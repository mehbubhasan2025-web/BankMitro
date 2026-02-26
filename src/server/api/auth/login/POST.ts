import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, sessions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken, verifyPassword } from '../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { password, userId, mobile } = req.body;

    let user;

    // Validate input
    if (!password) {
      return res.status(400).json({
        success: false,
        error: 'Password is required.',
      });
    }

    if (!userId && !mobile) {
      return res.status(400).json({
        success: false,
        error: 'User ID or Mobile Number is required.',
      });
    }

    // Find user by User ID or Mobile Number
    if (userId) {
      // Login with User ID
      const userList = await db
        .select()
        .from(users)
        .where(eq(users.userId, userId))
        .limit(1);

      if (userList.length === 0) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials.',
        });
      }

      user = userList[0];
    } else if (mobile) {
      // Login with Mobile Number
      // Validate mobile number format (10 digits)
      if (!/^[6-9]\d{9}$/.test(mobile)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid mobile number format. Must be 10 digits starting with 6-9.',
        });
      }

      const userList = await db
        .select()
        .from(users)
        .where(eq(users.mobile, mobile))
        .limit(1);

      if (userList.length === 0) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials.',
        });
      }

      user = userList[0];
    }

    // Verify password
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials.',
      });
    }

    // Block super admin from regular login
    if (user.role === 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Super Admin must use the dedicated portal at /super-admin/login',
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been deactivated. Please contact support.',
      });
    }

    // No role verification needed - role is determined from user record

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
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to login',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
