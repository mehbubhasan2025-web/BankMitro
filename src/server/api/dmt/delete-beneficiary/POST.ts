import type { Request, Response } from 'express';
import { DmtService, validateMobile } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { senderMobile, recipientId } = req.body;

    if (!senderMobile || !validateMobile(senderMobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid sender mobile number.',
      });
    }

    if (!recipientId) {
      return res.status(400).json({
        success: false,
        error: 'Recipient ID is required.',
      });
    }

    const result = await DmtService.deleteBeneficiary(senderMobile, recipientId);

    if (result.status === 0) {
      return res.json({
        success: true,
        message: 'Beneficiary deleted successfully',
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Failed to delete beneficiary',
      });
    }
  } catch (error) {
    console.error('DMT Delete Beneficiary Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete beneficiary',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
