/**
 * Check Eko API Mode (Production Only)
 * 
 * Returns:
 * - Current API mode (always production)
 * - API configuration status
 * - Credentials validation
 * - AEPS service status
 */

import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';

export default async function handler(req: Request, res: Response) {
  try {
    // Check if production credentials are configured
    const baseUrl = getSecret('EKO_API_BASE_URL');
    const developerKey = getSecret('EKO_DEVELOPER_KEY');
    const secretKey = getSecret('EKO_SECRET_KEY');
    const initiatorId = getSecret('EKO_INITIATOR_ID');

    const hasProductionCredentials = !!(baseUrl && developerKey && secretKey && initiatorId);

    // Always production mode
    const mode = 'production';

    // Mask sensitive credentials for display
    const maskCredential = (value: string | object | null) => {
      if (!value || typeof value !== 'string') return 'Not configured';
      if (value.length <= 8) return '***';
      return `${value.substring(0, 4)}...${value.substring(value.length - 4)}`;
    };

    res.json({
      success: true,
      mode,
      credentials: {
        baseUrl: (typeof baseUrl === 'string' ? baseUrl : 'Not configured'),
        developerKey: maskCredential(developerKey),
        secretKey: maskCredential(secretKey),
        initiatorId: (typeof initiatorId === 'string' ? initiatorId : 'Not configured'),
      },
      status: {
        configured: hasProductionCredentials,
        ready: hasProductionCredentials,
        message: hasProductionCredentials
          ? '✅ Production mode active - Using real Eko API'
          : '❌ Production credentials not configured - Please add Eko API credentials',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error checking Eko mode:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check Eko mode',
      message: String(error),
    });
  }
}
