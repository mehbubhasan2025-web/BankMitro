/**
 * Eko Service Onboarding API
 * Activates AEPS, DMT, BBPS, and CMS services for a user
 */

import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

interface OnboardRequest {
  services: Array<'aeps' | 'dmt' | 'bbps' | 'cms'>;
  businessDetails?: {
    businessName: string;
    gstNumber?: string;
    panNumber?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
}

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    try {
      const { services, businessDetails }: OnboardRequest = req.body;

      // Validate request
      if (!services || !Array.isArray(services) || services.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Services array is required',
        });
      }

      const validServices = ['aeps', 'dmt', 'bbps', 'cms'];
      const invalidServices = services.filter((s) => !validServices.includes(s));
      if (invalidServices.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Invalid services: ${invalidServices.join(', ')}`,
        });
      }

      // Get user from request (set by authenticate middleware)
      const userId = (req as any).user.id;

      // Update user with service activations
      const updateData: any = {};

      // In a real implementation, you would:
      // 1. Call Eko API to register the user for each service
      // 2. Store the service activation status
      // 3. Store any service-specific credentials or IDs

      // For now, we'll simulate the onboarding by updating user metadata
      // You would typically store this in a separate services table

      // Update business details if provided
      if (businessDetails) {
        if (businessDetails.businessName) updateData.businessName = businessDetails.businessName;
        if (businessDetails.gstNumber) updateData.gstNumber = businessDetails.gstNumber;
        if (businessDetails.panNumber) updateData.panNumber = businessDetails.panNumber;
        if (businessDetails.address) updateData.address = businessDetails.address;
        if (businessDetails.city) updateData.city = businessDetails.city;
        if (businessDetails.state) updateData.state = businessDetails.state;
        if (businessDetails.pincode) updateData.pincode = businessDetails.pincode;
      }

      // Update user record
      if (Object.keys(updateData).length > 0) {
        await db.update(users).set(updateData).where(eq(users.id, userId));
      }

      // In production, you would call Eko API for each service:
      // const ekoResponses = await Promise.all(
      //   services.map(service => activateEkoService(userId, service))
      // );

      // Simulate successful activation
      const activatedServices = services.map((service) => ({
        service,
        status: 'active',
        activatedAt: new Date().toISOString(),
        message: `${service.toUpperCase()} service activated successfully`,
      }));

      res.json({
        success: true,
        data: {
          userId,
          services: activatedServices,
          message: `Successfully activated ${services.length} service(s)`,
        },
      });
    } catch (error) {
      console.error('Onboarding error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to activate services',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });
}
