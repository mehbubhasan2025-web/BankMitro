import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Valid 10-digit mobile number is required',
      });
    }

    if (!otp || otp.length !== 6) {
      return res.status(400).json({
        success: false,
        error: 'Valid 6-digit OTP is required',
      });
    }

    const ekoBaseUrl = getSecret('EKO_API_BASE_URL');
    const ekoDeveloperKey = getSecret('EKO_DEVELOPER_KEY');
    const ekoSecretKey = getSecret('EKO_SECRET_KEY');

    if (!ekoBaseUrl || !ekoDeveloperKey || !ekoSecretKey) {
      return res.status(500).json({
        success: false,
        error: 'Eko API credentials not configured',
      });
    }

    // Verify OTP with Eko
    const verifyResponse = await fetch(
      `${ekoBaseUrl}/user/mobile_number:${mobile}/otp:${otp}`,
      {
        method: 'PUT',
        headers: {
          'developer_key': ekoDeveloperKey,
          'secret-key': ekoSecretKey,
          'secret-key-timestamp': Date.now().toString(),
        },
      }
    );

    const verifyData = await verifyResponse.json();

    if (verifyData.response_status_id === 0) {
      // OTP verified successfully
      // Update user's Eko user code in database
      const userId = req.user?.id;
      if (userId) {
        await db
          .update(users)
          .set({
            ekoUserCode: `BM${mobile}`,
            ekoVerified: true,
            updatedAt: new Date(),
          })
          .where(eq(users.id, userId));
      }

      return res.json({
        success: true,
        message: 'Mobile number verified successfully',
        data: {
          mobile,
          verified: true,
          userCode: `BM${mobile}`,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        error: verifyData.message || 'Invalid OTP. Please try again.',
      });
    }
  } catch (error) {
    console.error('Verify mobile error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
