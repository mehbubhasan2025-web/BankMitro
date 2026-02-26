import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionPackages } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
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

    const result = await db.insert(commissionPackages).values({
      packageName,
      description: description || null,
      userRole,
      configuration,
      isActive: true,
    });

    const insertId = Number(result[0].insertId);
    const newPackage = await db
      .select()
      .from(commissionPackages)
      .where(eq(commissionPackages.id, insertId))
      .limit(1);

    res.status(201).json({
      success: true,
      package: newPackage[0],
    });
  } catch (error) {
    console.error('Error creating commission package:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create commission package',
    });
  }
}
