import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { brands } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Fetch all active brands for brand selection
    const activeBrands = await db
      .select({
        id: brands.id,
        brandName: brands.brandName,
        businessName: brands.businessName,
        logoUrl: brands.logoUrl,
        primaryColor: brands.primaryColor,
      })
      .from(brands)
      .where(eq(brands.isActive, true));

    res.json({ success: true, brands: activeBrands });
  } catch (error) {
    console.error('Error fetching brands:', error);
    res.status(500).json({ error: 'Failed to fetch brands', message: String(error) });
  }
}
