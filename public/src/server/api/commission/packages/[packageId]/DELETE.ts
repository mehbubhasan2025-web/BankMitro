import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { commissionPackages } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { packageId } = req.params;

    await db
      .delete(commissionPackages)
      .where(eq(commissionPackages.id, parseInt(packageId)));

    res.json({
      success: true,
      message: 'Package deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting commission package:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete commission package',
    });
  }
}
