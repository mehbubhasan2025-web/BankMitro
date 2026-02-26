import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { commissionPackages } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { packageId } = req.params;
    const { packageName, description, userRole, configuration } = req.body;

    if (!packageName || !userRole || !configuration) {
      return res.status(400).json({
        success: false,
        error: 'Package name, user role, and configuration are required',
      });
    }

    // Validate configuration is valid JSON
    try {
      JSON.parse(configuration);
    } catch (e) {
      return res.status(400).json({
        success: false,
        error: 'Invalid configuration JSON',
      });
    }

    await db
      .update(commissionPackages)
      .set({
        packageName,
        description: description || null,
        userRole,
        configuration,
        updatedAt: new Date(),
      })
      .where(eq(commissionPackages.id, parseInt(packageId)));

    const updatedPackage = await db
      .select()
      .from(commissionPackages)
      .where(eq(commissionPackages.id, parseInt(packageId)))
      .limit(1);

    res.json({
      success: true,
      package: updatedPackage[0],
    });
  } catch (error) {
    console.error('Error updating commission package:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update commission package',
    });
  }
}
