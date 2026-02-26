import type { Request, Response } from 'express';
import { BbpsService } from '../../../../lib/eko-api-client.js';

/**
 * Test endpoint to verify all BBPS categories and fetch operator counts
 * GET /api/bbps/test-all-categories
 */
export default async function handler(req: Request, res: Response) {
  try {
    const categories = [
      'Electricity',
      'Water',
      'Gas',
      'LPG Gas',
      'Broadband Postpaid',
      'DTH',
      'Mobile Postpaid',
      'Landline Postpaid',
      'Credit Card',
      'Insurance',
      'Loan Repayment',
      'Education Fees',
      'Housing Society',
      'FASTag',
      'Cable TV',
      'Municipal Taxes',
      'Subscription',
      'Hospital',
      'Clubs and Associations',
    ];

    const results = [];
    let totalOperators = 0;

    for (const category of categories) {
      try {
        const response = await BbpsService.getBillers({ category });
        
        const operatorCount = response.data?.length || 0;
        totalOperators += operatorCount;

        results.push({
          category,
          status: response.response_status_id === 0 ? 'success' : 'error',
          operatorCount,
          message: response.message || 'OK',
          sampleOperators: response.data?.slice(0, 3).map((b: any) => b.biller_name) || [],
        });
      } catch (error) {
        results.push({
          category,
          status: 'error',
          operatorCount: 0,
          message: String(error),
          sampleOperators: [],
        });
      }
    }

    return res.json({
      success: true,
      totalCategories: categories.length,
      totalOperators,
      results,
    });
  } catch (error) {
    console.error('BBPS Test All Categories Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to test categories',
      message: String(error),
    });
  }
}
