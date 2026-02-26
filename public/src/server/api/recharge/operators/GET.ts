import type { Request, Response } from 'express';

/**
 * Get list of mobile and DTH operators
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { type } = req.query; // 'mobile' or 'dth'

    const mobileOperators = [
      { id: 'airtel', name: 'Airtel', type: 'prepaid', logo: null },
      { id: 'jio', name: 'Jio', type: 'prepaid', logo: null },
      { id: 'vi', name: 'Vi (Vodafone Idea)', type: 'prepaid', logo: null },
      { id: 'bsnl', name: 'BSNL', type: 'prepaid', logo: null },
      { id: 'mtnl', name: 'MTNL', type: 'prepaid', logo: null },
      { id: 'airtel-postpaid', name: 'Airtel Postpaid', type: 'postpaid', logo: null },
      { id: 'jio-postpaid', name: 'Jio Postpaid', type: 'postpaid', logo: null },
      { id: 'vi-postpaid', name: 'Vi Postpaid', type: 'postpaid', logo: null },
    ];

    const dthOperators = [
      { id: 'tatasky', name: 'Tata Play', type: 'dth', logo: null },
      { id: 'airtel-dth', name: 'Airtel Digital TV', type: 'dth', logo: null },
      { id: 'dish', name: 'Dish TV', type: 'dth', logo: null },
      { id: 'd2h', name: 'D2H', type: 'dth', logo: null },
      { id: 'sun-direct', name: 'Sun Direct', type: 'dth', logo: null },
    ];

    if (type === 'mobile') {
      return res.json({ success: true, operators: mobileOperators });
    } else if (type === 'dth') {
      return res.json({ success: true, operators: dthOperators });
    } else {
      return res.json({ 
        success: true, 
        mobile: mobileOperators, 
        dth: dthOperators 
      });
    }
  } catch (error) {
    console.error('Error fetching operators:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch operators',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
