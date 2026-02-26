import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';

export default async function handler(req: Request, res: Response) {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Valid 10-digit mobile number is required',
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

    // Step 1: Check if user exists
    const checkUserResponse = await fetch(
      `${ekoBaseUrl}/user/mobile_number:${mobile}`,
      {
        method: 'GET',
        headers: {
          'developer_key': ekoDeveloperKey,
          'secret-key': ekoSecretKey,
          'secret-key-timestamp': Date.now().toString(),
        },
      }
    );

    const checkUserData = await checkUserResponse.json();

    // If user already exists, send OTP for verification
    if (checkUserData.response_status_id === 0) {
      // User exists, send OTP
      const otpResponse = await fetch(
        `${ekoBaseUrl}/user/mobile_number:${mobile}/otp`,
        {
          method: 'PUT',
          headers: {
            'developer_key': ekoDeveloperKey,
            'secret-key': ekoSecretKey,
            'secret-key-timestamp': Date.now().toString(),
          },
        }
      );

      const otpData = await otpResponse.json();

      if (otpData.response_status_id === 0) {
        return res.json({
          success: true,
          message: 'OTP sent successfully',
          data: {
            mobile,
            otpSent: true,
            userExists: true,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          error: otpData.message || 'Failed to send OTP',
        });
      }
    }

    // User doesn't exist, create new user and send OTP
    const createUserResponse = await fetch(`${ekoBaseUrl}/user/new`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'developer_key': ekoDeveloperKey,
        'secret-key': ekoSecretKey,
        'secret-key-timestamp': Date.now().toString(),
      },
      body: JSON.stringify({
        mobile_number: mobile,
        user_code: `BM${mobile}`, // Bank Mitro prefix
        name: req.user?.fullName || 'User',
      }),
    });

    const createUserData = await createUserResponse.json();

    if (createUserData.response_status_id === 0) {
      // User created, now send OTP
      const otpResponse = await fetch(
        `${ekoBaseUrl}/user/mobile_number:${mobile}/otp`,
        {
          method: 'PUT',
          headers: {
            'developer_key': ekoDeveloperKey,
            'secret-key': ekoSecretKey,
            'secret-key-timestamp': Date.now().toString(),
          },
        }
      );

      const otpData = await otpResponse.json();

      if (otpData.response_status_id === 0) {
        return res.json({
          success: true,
          message: 'User created and OTP sent successfully',
          data: {
            mobile,
            otpSent: true,
            userExists: false,
            userCode: `BM${mobile}`,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          error: otpData.message || 'Failed to send OTP',
        });
      }
    } else {
      return res.status(400).json({
        success: false,
        error: createUserData.message || 'Failed to create user',
      });
    }
  } catch (error) {
    console.error('Register mobile error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
