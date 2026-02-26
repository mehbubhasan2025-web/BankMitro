import type { Request, Response } from 'express';
import { DmtService, validateMobile } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { mobile } = req.query;

    if (!mobile || typeof mobile !== 'string' || !validateMobile(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid mobile number. Must be 10 digits starting with 6-9.',
      });
    }

    const result = await DmtService.getBeneficiaries(mobile);

    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: result.data.map((ben) => ({
          recipientId: ben.recipient_id,
          recipientName: ben.recipient_name,
          account: ben.account,
          ifsc: ben.ifsc,
          bank: ben.bank,
          verified: ben.verified,
        })),
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Failed to fetch beneficiaries',
      });
    }
  } catch (error) {
    console.error('DMT Get Beneficiaries Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch beneficiaries',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
