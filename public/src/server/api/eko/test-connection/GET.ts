import type { Request, Response } from 'express';
import { AepsService } from '../../../../lib/eko-api-client.js';

/**
 * Test Eko API Connection
 * GET /api/eko/test-connection
 */
export default async function handler(req: Request, res: Response) {
  try {
    // Test connection by fetching AEPS bank list
    const result = await AepsService.getBankList();

    // Check if request was successful
    if (result.response_status_id === 0 || result.status === 0) {
      return res.json({
        success: true,
        message: 'Eko API connection successful',
        data: {
          connected: true,
          environment: process.env.EKO_API_BASE_URL?.includes('staging') ? 'staging' : 'production',
          timestamp: new Date().toISOString(),
          bankCount: result.data?.length || 0,
        },
      });
    }

    return res.status(400).json({
      success: false,
      error: 'Connection test failed',
      message: result.message,
      details: result,
    });
  } catch (error) {
    console.error('Eko API connection test failed:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to connect to Eko API',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
