import type { Request, Response } from 'express';
import { BbpsService } from '../../../../lib/eko-api-client.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { billerId, customerParams } = req.body;

    if (!billerId) {
      return res.status(400).json({
        success: false,
        error: 'Biller ID is required.',
      });
    }

    if (!customerParams || typeof customerParams !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Customer parameters are required.',
      });
    }

    const result = await BbpsService.fetchBill({
      biller_id: billerId,
      customer_params: customerParams,
    });

    if (result.status === 0 && result.data) {
      return res.json({
        success: true,
        data: {
          billAmount: result.data.bill_amount,
          dueDate: result.data.due_date,
          customerName: result.data.customer_name,
          billNumber: result.data.bill_number,
          billDate: result.data.bill_date,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        error: result.message || 'Failed to fetch bill',
      });
    }
  } catch (error) {
    console.error('BBPS Fetch Bill Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch bill',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
