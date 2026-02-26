import type { Request, Response } from 'express';
import { BbpsService } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { category, state } = req.body;

    if (!category) {
      return res.status(400).json({
        success: false,
        error: 'Category is required',
      });
    }

    // Call Eko API to get billers
    const response = await BbpsService.getBillers({ category, state });

    if (response.response_status_id === 0 && response.data) {
      return res.json({
        success: true,
        data: response.data,
      });
    } else {
      return res.status(400).json({
        success: false,
        error: response.message || 'Failed to fetch billers',
      });
    }
  } catch (error) {
    console.error('BBPS Billers Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch billers',
      message: String(error),
    });
  }
}
