import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { governmentServices } from '../../../db/schema.js';
import { authenticate } from '../../../../lib/auth-middleware.js';

interface GovernmentService {
  id?: number;
  serviceName: string;
  displayName: string;
  serviceUrl: string;
  icon: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
}

/**
 * Update government services (Super Admin only)
 * Upserts all services - creates new ones or updates existing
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

      const { services } = req.body as { services: GovernmentService[] };

      if (!services || !Array.isArray(services)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request',
          message: 'Services array is required',
        });
      }

      // Validate each service
      for (const service of services) {
        if (!service.serviceName || !service.displayName || !service.icon) {
          return res.status(400).json({
            success: false,
            error: 'Invalid service data',
            message: 'Service name, display name, and icon are required',
          });
        }
      }

      // Delete all existing services and insert new ones
      // This is simpler than trying to update each one individually
      await db.delete(governmentServices);

      // Insert all services
      for (const service of services) {
        await db.insert(governmentServices).values({
          serviceName: service.serviceName,
          displayName: service.displayName,
          serviceUrl: service.serviceUrl || '',
          icon: service.icon,
          description: service.description || '',
          isActive: service.isActive ?? true,
          displayOrder: service.displayOrder,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Government services updated successfully',
      });
    } catch (error) {
      console.error('Error updating government services:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to update government services',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  },
];
