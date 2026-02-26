import type { Request, Response } from 'express';
import { BbpsService } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { category, state } = req.query;

    if (!category || typeof category !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Category is required.',
      });
    }

    const result = await BbpsService.getBillers({
      category,
      state: state as string | undefined,
    });

    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: result.data.map((biller) => ({
          billerId: biller.biller_id,
          billerName: biller.biller_name,
          category: biller.category,
          parameters: biller.parameters,
        })),
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Failed to fetch billers',
      });
    }
  } catch (error) {
    console.error('BBPS Get Billers Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch billers',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
