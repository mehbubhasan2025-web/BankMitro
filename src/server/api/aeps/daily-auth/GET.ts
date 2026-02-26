import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * Check AEPS Daily Authentication Status
 * Returns whether user needs to authenticate today
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { userId } = req.query;

    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'User ID is required',
      });
    }

    // Get user from database
    const userResult = await db
      .select()
      .from(users)
      .where(eq(users.id, parseInt(userId)))
      .limit(1);

    if (!userResult || userResult.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const user = userResult[0];

    // Check if AEPS is activated
    if (!user.aepsActivated) {
      return res.status(200).json({
        success: true,
        data: {
          authenticated: false,
          needsOnboarding: true,
          message: 'AEPS service not activated. Please complete onboarding first.',
        },
      });
    }

    // Check if authenticated today
    const today = new Date().toISOString().split('T')[0];
    const lastAuthDate = user.aepsLastAuthDate;
    const isAuthenticatedToday = lastAuthDate === today;

    return res.status(200).json({
      success: true,
      data: {
        authenticated: isAuthenticatedToday,
        needsOnboarding: false,
        lastAuthDate: lastAuthDate || null,
        message: isAuthenticatedToday
          ? 'Already authenticated for today'
          : 'Daily authentication required',
      },
    });
  } catch (error) {
    console.error('Check auth status error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to check authentication status',
      message: String(error),
    });
  }
}
