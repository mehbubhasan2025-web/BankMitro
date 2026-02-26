import type { Request, Response } from 'express';
import { DmtService, validateMobile, generateClientRefId } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { senderMobile, recipientId, amount, channel } = req.body;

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

    if (!amount || amount < 100 || amount > 25000) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be between ₹100 and ₹25,000.',
      });
    }

    if (!channel || !['IMPS', 'NEFT'].includes(channel)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid channel. Must be IMPS or NEFT.',
      });
    }

    const clientRefId = generateClientRefId();

    const result = await DmtService.transferMoney({
      sender_mobile: senderMobile,
      recipient_id: recipientId,
      amount,
      channel,
      client_ref_id: clientRefId,
    });

    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: {
          transactionId: result.data.tid,
          amount: result.data.amount,
          fee: result.data.fee,
          status: result.data.txn_status === 0 ? 'success' : 'failed',
          bankRef: result.data.bank_ref,
          message: result.data.message,
          timestamp: new Date().toISOString(),
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Transfer failed',
      });
    }
  } catch (error) {
    console.error('DMT Transfer Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process transfer',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
