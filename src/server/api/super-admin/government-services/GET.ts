import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { governmentServices } from '../../../db/schema.js';
import { asc } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

/**
 * Get all government services (Super Admin only)
 */
export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user?.role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          error: 'Unauthorized',
          message: 'Only super admins can access this endpoint',
        });
      }

      // Fetch all services (including inactive) ordered by display order
      let services = await db
        .select()
        .from(governmentServices)
        .orderBy(asc(governmentServices.displayOrder));

      // If no services exist, insert default services
      if (services.length === 0) {
        const defaultServices = [
          {
            serviceName: 'driving_licence',
            displayName: 'Driving Licence',
            serviceUrl: '',
            icon: 'Car',
            description: 'Apply for or renew driving licence',
            isActive: true,
            displayOrder: 1,
          },
          {
            serviceName: 'passport_seva',
            displayName: 'Passport Seva',
            serviceUrl: '',
            icon: 'Plane',
            description: 'Passport application and services',
            isActive: true,
            displayOrder: 2,
          },
          {
            serviceName: 'aadhar_services',
            displayName: 'Aadhar Services',
            serviceUrl: '',
            icon: 'CreditCard',
            description: 'Aadhaar card services and updates',
            isActive: true,
            displayOrder: 3,
          },
          {
            serviceName: 'voter_card',
            displayName: 'Voter Card Service',
            serviceUrl: '',
            icon: 'Vote',
            description: 'Voter ID card application',
            isActive: true,
            displayOrder: 4,
          },
          {
            serviceName: 'ration_card',
            displayName: 'Ration Card Service',
            serviceUrl: '',
            icon: 'Utensils',
            description: 'Ration card application and services',
            isActive: true,
            displayOrder: 5,
          },
          {
            serviceName: 'bike_chalan',
            displayName: 'Bike Chalan',
            serviceUrl: '',
            icon: 'AlertCircle',
            description: 'Check and pay traffic challans',
            isActive: true,
            displayOrder: 6,
          },
          {
            serviceName: 'msme_registration',
            displayName: 'MSME Registration',
            serviceUrl: '',
            icon: 'Building2',
            description: 'Register your MSME business',
            isActive: true,
            displayOrder: 7,
          },
          {
            serviceName: 'trade_licence',
            displayName: 'Trade Licence',
            serviceUrl: '',
            icon: 'FileText',
            description: 'Apply for trade licence',
            isActive: true,
            displayOrder: 8,
          },
        ];

        // Insert default services
        for (const service of defaultServices) {
          await db.insert(governmentServices).values(service);
        }

        // Fetch again
        services = await db
          .select()
          .from(governmentServices)
          .orderBy(asc(governmentServices.displayOrder));
      }

      return res.status(200).json({
        success: true,
        services,
      });
    } catch (error) {
      console.error('Error fetching government services:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch government services',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
];
