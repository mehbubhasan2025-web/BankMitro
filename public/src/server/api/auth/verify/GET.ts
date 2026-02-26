import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, sessions } from '../../../db/schema.js';
import { eq, and, gt } from 'drizzle-orm';
import { verifyToken } from '../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided.',
      });
    }

    const token = authHeader.substring(7);

    // Verify JWT token
    const payload = verifyToken(token);

    if (!payload) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token.',
      });
    }

    // Check if session exists in database
    const sessionList = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.token, token),
          eq(sessions.userId, payload.userId),
          gt(sessions.expiresAt, new Date())
        )
      )
      .limit(1);

    if (sessionList.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Session not found or expired.',
      });
    }

    // Fetch user data
    const userList = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);

    if (userList.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found.',
      });
    }

    const user = userList[0];

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Your account has been deactivated.',
      });
    }

    return res.json({
      success: true,
      data: {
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
    console.error('Verify Token Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to verify token',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
