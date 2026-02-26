import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { commissionPackages } from '../../../db/schema.js';

export default async function handler(req: Request, res: Response) {
  try {
    const packages = await db
      .select()
      .from(commissionPackages)
      .orderBy(commissionPackages.createdAt);

    res.json({
      success: true,
      packages,
    });
  } catch (error) {
    console.error('Error fetching commission packages:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch commission packages',
    });
  }
}
