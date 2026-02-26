/**
 * Authentication middleware for protecting API routes
 */

import type { Request, Response, NextFunction } from 'express';
import { db } from '../server/db/client.js';
import { users, sessions } from '../server/db/schema.js';
import { eq, and, gt } from 'drizzle-orm';
import { verifyToken } from './auth.js';
import type { UserRole } from '../server/db/schema.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        role: UserRole;
        fullName: string;
      };
    }
  }
}

/**
 * Middleware to verify JWT token and attach user to request
 */
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided. Please login.',
      });
    }

    const token = authHeader.substring(7);

    // Verify JWT token
    const payload = verifyToken(token);

    if (!payload) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token. Please login again.',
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
        error: 'Session expired. Please login again.',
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

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };

    next();
  } catch (error) {
    console.error('Authentication Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Authentication failed',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Middleware to check if user has required role
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
}

/**
 * Middleware to check if user is admin
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  return requireRole('admin')(req, res, next);
}

/**
 * Middleware to check if user is retailer or above
 */
export function requireRetailer(req: Request, res: Response, next: NextFunction) {
  return requireRole('admin', 'distributor', 'retailer')(req, res, next);
}

/**
 * Middleware to check if user is distributor or above
 */
export function requireDistributor(req: Request, res: Response, next: NextFunction) {
  return requireRole('admin', 'distributor')(req, res, next);
}

/**
 * Middleware to check if user is distributor or above (legacy function kept for compatibility)
 */
export function requireMasterDistributor(req: Request, res: Response, next: NextFunction) {
  return requireRole('admin', 'distributor')(req, res, next);
}
