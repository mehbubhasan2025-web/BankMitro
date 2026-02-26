import type { Request, Response } from 'express';
import { CmsService } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const result = await CmsService.getBankList();

    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: result.data,
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Failed to fetch bank list',
      });
    }
  } catch (error) {
    console.error('CMS Get Banks Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch bank list',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
