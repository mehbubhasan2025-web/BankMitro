/**
 * Test RechargeDaddy API Configuration
 * 
 * GET /api/rechargedaddy/test
 * 
 * Tests if RechargeDaddy credentials are configured correctly
 * and can connect to the API.
 */

import type { Request, Response } from 'express';
import { rechargeDaddyClient } from '../../../../lib/rechargedaddy-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Check if credentials are configured
    if (!rechargeDaddyClient.isConfigured()) {
      return res.status(400).json({
        success: false,
        error: 'RechargeDaddy credentials not configured',
        message: 'Please add RECHARGEDADDY_API_KEY, RECHARGEDADDY_BASE_URL, and RECHARGEDADDY_MEMBER_ID to secrets',
      });
    }

    // Test API connection by fetching balance
    const balanceResult = await rechargeDaddyClient.getBalance();

    if (balanceResult.success) {
      return res.json({
        success: true,
        message: 'RechargeDaddy API connection successful',
        data: {
          configured: true,
          balance: balanceResult.balance,
          baseUrl: process.env.RECHARGEDADDY_BASE_URL || 'Not set',
        },
      });
    } else {
      return res.status(500).json({
        success: false,
        error: 'Failed to connect to RechargeDaddy API',
        message: balanceResult.message,
      });
    }
  } catch (error) {
    console.error('[RechargeDaddy Test] Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to test RechargeDaddy API',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
