import type { Request, Response } from 'express';
import { authenticate } from '../../../../lib/auth-middleware.js';

/**
 * Fetch recharge plans for a mobile number/operator
 * Note: This is a mock implementation. In production, integrate with Eko or other provider API
 */
export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      const { mobile, operator, circle } = req.body;

      if (!mobile || !operator) {
        return res.status(400).json({
          success: false,
          error: 'Mobile number and operator are required',
        });
      }

      // Mock plans data - In production, call Eko API
      const plans = [
        {
          id: 'plan-1',
          amount: 239,
          validity: '28 days',
          data: '1.5GB/day',
          description: 'Unlimited calls + 100 SMS/day',
          popular: true,
          category: 'Popular',
        },
        {
          id: 'plan-2',
          amount: 299,
          validity: '28 days',
          data: '2GB/day',
          description: 'Unlimited calls + 100 SMS/day',
          popular: true,
          category: 'Popular',
        },
        {
          id: 'plan-3',
          amount: 479,
          validity: '56 days',
          data: '1.5GB/day',
          description: 'Unlimited calls + 100 SMS/day',
          popular: false,
          category: 'Long Validity',
        },
        {
          id: 'plan-4',
          amount: 666,
          validity: '84 days',
          data: '1.5GB/day',
          description: 'Unlimited calls + 100 SMS/day',
          popular: false,
          category: 'Long Validity',
        },
        {
          id: 'plan-5',
          amount: 719,
          validity: '84 days',
          data: '2GB/day',
          description: 'Unlimited calls + 100 SMS/day',
          popular: true,
          category: 'Long Validity',
        },
        {
          id: 'plan-6',
          amount: 839,
          validity: '84 days',
          data: '2GB/day',
          description: 'Unlimited calls + Disney+ Hotstar',
          popular: false,
          category: 'Entertainment',
        },
        {
          id: 'plan-7',
          amount: 155,
          validity: '24 days',
          data: '1GB/day',
          description: 'Unlimited calls',
          popular: false,
          category: 'Budget',
        },
        {
          id: 'plan-8',
          amount: 1799,
          validity: '365 days',
          data: '2GB/day',
          description: 'Unlimited calls + 100 SMS/day',
          popular: true,
          category: 'Annual',
        },
      ];

      return res.json({
        success: true,
        mobile,
        operator,
        circle: circle || 'Delhi',
        plans,
      });
    } catch (error) {
      console.error('Error fetching plans:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch plans',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
];
