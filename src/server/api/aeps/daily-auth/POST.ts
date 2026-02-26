import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { ekoApiClient } from '../../../../lib/eko-api-client.js';

/**
 * AEPS Daily Authentication
 * Required once per day before performing AEPS transactions
 * Validates user biometric and activates AEPS for the day
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { userId, biometricData, biometricType, latitude, longitude } = req.body;

    // Validation
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required',
      });
    }

    if (!biometricData || !biometricType) {
      return res.status(400).json({
        success: false,
        error: 'Biometric data and type are required',
      });
    }

    // Get user from database
    const userResult = await db.select().from(users).where(eq(users.id, parseInt(userId))).limit(1);

    if (!userResult || userResult.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    const user = userResult[0];

    // Check if user has AEPS service activated
    if (!user.aepsActivated) {
      return res.status(403).json({
        success: false,
        error: 'AEPS service not activated. Please complete onboarding first.',
      });
    }

    // Call Eko API for daily authentication
    const authResult = await ekoApiClient.aepsDailyAuth({
      user_code: user.ekoUserCode || user.email,
      biometric_data: biometricData,
      biometric_type: biometricType,
      latitude: latitude || '0.0',
      longitude: longitude || '0.0',
    });

    // Check Eko API response status
    if (authResult.response_status_id !== 0 || authResult.status !== 0) {
      return res.status(400).json({
        success: false,
        error: 'Daily authentication failed',
        message: authResult.message || 'Authentication failed',
      });
    }

    // Update user's last authentication timestamp
    const today = new Date().toISOString().split('T')[0];
    await db
      .update(users)
      .set({
        aepsLastAuthDate: today,
        updatedAt: new Date(),
      })
      .where(eq(users.id, parseInt(userId)));

    return res.status(200).json({
      success: true,
      message: 'Daily authentication successful',
      data: {
        authenticated: true,
        validUntil: today,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('AEPS daily auth error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to perform daily authentication',
      message: String(error),
    });
  }
}
