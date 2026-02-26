import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { brands } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const brandId = parseInt(req.params.brandId);

    if (isNaN(brandId)) {
      return res.status(400).json({ error: 'Invalid brand ID' });
    }

    const brand = await db
      .select({
        id: brands.id,
        brandName: brands.brandName,
        businessName: brands.businessName,
        domain: brands.domain,
        logoUrl: brands.logoUrl,
        faviconUrl: brands.faviconUrl,
        primaryColor: brands.primaryColor,
        secondaryColor: brands.secondaryColor,
        supportEmail: brands.supportEmail,
        supportPhone: brands.supportPhone,
        address: brands.address,
      })
      .from(brands)
      .where(eq(brands.id, brandId))
      .limit(1);

    if (brand.length === 0) {
      return res.status(404).json({ error: 'Brand not found' });
    }

    return res.status(200).json({
      success: true,
      brand: brand[0],
    });
  } catch (error) {
    console.error('Get brand error:', error);
    return res.status(500).json({
      error: 'Failed to fetch brand',
      message: String(error),
    });
  }
}
