/**
 * AEPS Onboarding Status Check
 * 
 * Checks if user has completed AEPS onboarding and is activated
 * Returns activation status and user details
 */

import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, userServices } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Get user from auth middleware
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    console.log('🔍 Checking AEPS onboarding status for user:', userId);

    // Get user details
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Check if AEPS service is activated
    const [aepsService] = await db
      .select()
      .from(userServices)
      .where(
        and(
          eq(userServices.userId, userId),
          eq(userServices.serviceName, 'aeps')
        )
      )
      .limit(1);

    const isActivated = aepsService?.isActive || user.aepsActivated || false;

    console.log('✅ AEPS status:', {
      userId,
      isActivated,
      ekoUserCode: user.ekoUserCode,
      hasService: !!aepsService,
    });

    return res.json({
      success: true,
      data: {
        isActivated,
        ekoUserCode: user.ekoUserCode,
        activatedAt: aepsService?.activatedAt || null,
        status: isActivated ? 'active' : 'pending',
        message: isActivated
          ? 'AEPS service is active'
          : 'AEPS onboarding not completed',
      },
    });
  } catch (error: any) {
    console.error('❌ Error checking AEPS status:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to check AEPS status',
      message: error.message,
    });
  }
}
