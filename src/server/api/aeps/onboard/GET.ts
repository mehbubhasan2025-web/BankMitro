/**
 * Get Eko Service Onboarding Status
 * Returns the activation status of AEPS, DMT, BBPS, and CMS services
 */

import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    try {
      // Get user from request (set by authenticate middleware)
      const userId = (req as any).user.id;

      // Get user details
      const userList = await db.select().from(users).where(eq(users.id, userId)).limit(1);

      if (userList.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'User not found',
        });
      }

      const user = userList[0];

      // In a real implementation, you would:
      // 1. Query a services table to get activation status
      // 2. Call Eko API to verify service status
      // 3. Return detailed service information

      // For now, we'll check if business details are filled
      // This is a simplified check - in production, you'd have a proper services table
      const hasBusinessDetails = !!
        user.businessName &&
        user.gstNumber &&
        user.panNumber &&
        user.address;

      // Simulate service status
      const services = [
        {
          service: 'aeps',
          name: 'AEPS',
          description: 'Aadhaar Enabled Payment System',
          status: hasBusinessDetails ? 'active' : 'inactive',
          activatedAt: hasBusinessDetails ? user.createdAt : null,
        },
        {
          service: 'dmt',
          name: 'DMT',
          description: 'Domestic Money Transfer',
          status: hasBusinessDetails ? 'active' : 'inactive',
          activatedAt: hasBusinessDetails ? user.createdAt : null,
        },
        {
          service: 'bbps',
          name: 'BBPS',
          description: 'Bharat Bill Payment System',
          status: hasBusinessDetails ? 'active' : 'inactive',
          activatedAt: hasBusinessDetails ? user.createdAt : null,
        },
        {
          service: 'cms',
          name: 'CMS',
          description: 'Cash Management Service',
          status: hasBusinessDetails ? 'active' : 'inactive',
          activatedAt: hasBusinessDetails ? user.createdAt : null,
        },
      ];

      res.json({
        success: true,
        data: {
          userId,
          services,
          businessDetails: {
            businessName: user.businessName,
            gstNumber: user.gstNumber,
            panNumber: user.panNumber,
            address: user.address,
            city: user.city,
            state: user.state,
            pincode: user.pincode,
          },
          isOnboarded: hasBusinessDetails,
        },
      });
    } catch (error) {
      console.error('Get onboarding status error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get onboarding status',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
}
