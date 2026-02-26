import type { Request, Response } from 'express';
import { AepsService, validateAadhaar, validateMobile } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { aadhaarNumber, mobileNumber, bankCode, amount, biometricData, biometricType } = req.body;

    // Validation
    if (!aadhaarNumber || !validateAadhaar(aadhaarNumber)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Aadhaar number. Must be 12 digits.',
      });
    }

    if (!mobileNumber || !validateMobile(mobileNumber)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid mobile number. Must be 10 digits starting with 6-9.',
      });
    }

    if (!bankCode) {
      return res.status(400).json({
        success: false,
        error: 'Bank code is required.',
      });
    }

    if (!amount || amount < 100 || amount > 10000) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be between ₹100 and ₹10,000.',
      });
    }

    if (amount % 50 !== 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be in multiples of ₹50.',
      });
    }

    if (!biometricData) {
      return res.status(400).json({
        success: false,
        error: 'Biometric data is required.',
      });
    }

    // Call Eko API
    const result = await AepsService.cashWithdrawal({
      customer_id: aadhaarNumber,
      mobile: mobileNumber,
      bank_code: bankCode,
      amount: amount,
      biometric_data: biometricData,
      biometric_type: biometricType || 'FMR',
    });

    // Check response status
    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: {
          transactionId: result.data.tid,
          amount: result.data.amount,
          balance: result.data.balance,
          bankRef: result.data.bank_ref,
          status: result.data.txn_status === 0 ? 'success' : 'failed',
          message: result.data.message,
          recipientName: result.data.recipient_name,
          timestamp: new Date().toISOString(),
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Transaction failed',
      });
    }
  } catch (error) {
    console.error('AEPS Cash Withdrawal Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process cash withdrawal',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
