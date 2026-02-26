import type { Request, Response } from 'express';
import { DmtService, validateMobile, validateIFSC, validateAccountNumber } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { senderMobile, recipientName, recipientMobile, account, ifsc, bank } = req.body;

    if (!senderMobile || !validateMobile(senderMobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid sender mobile number.',
      });
    }

    if (!recipientMobile || !validateMobile(recipientMobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recipient mobile number.',
      });
    }

    if (!recipientName || recipientName.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: 'Recipient name must be at least 3 characters long.',
      });
    }

    if (!account || !validateAccountNumber(account)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid account number. Must be 9-18 digits.',
      });
    }

    if (!ifsc || !validateIFSC(ifsc)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid IFSC code. Format: ABCD0123456',
      });
    }

    if (!bank) {
      return res.status(400).json({
        success: false,
        error: 'Bank name is required.',
      });
    }

    const result = await DmtService.addBeneficiary({
      sender_mobile: senderMobile,
      recipient_name: recipientName,
      recipient_mobile: recipientMobile,
      account,
      ifsc,
      bank,
    });

    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: {
          recipientId: result.data.recipient_id,
          recipientName: result.data.recipient_name,
          account: result.data.account,
          ifsc: result.data.ifsc,
          bank: result.data.bank,
          verified: result.data.verified,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Failed to add beneficiary',
      });
    }
  } catch (error) {
    console.error('DMT Add Beneficiary Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to add beneficiary',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
