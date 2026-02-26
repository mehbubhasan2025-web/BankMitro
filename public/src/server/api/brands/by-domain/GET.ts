import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { brands } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { domain } = req.query;

    if (!domain || typeof domain !== 'string') {
      return res.status(400).json({ error: 'Domain parameter is required' });
    }

    // Fetch brand by domain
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
        isActive: brands.isActive,
      })
      .from(brands)
      .where(eq(brands.domain, domain))
      .limit(1);

    if (brand.length === 0) {
      return res.status(404).json({ error: 'Brand not found for this domain' });
    }

    if (!brand[0].isActive) {
      return res.status(403).json({ error: 'This brand is currently inactive' });
    }

    res.json({ success: true, brand: brand[0] });
  } catch (error) {
    console.error('Error fetching brand by domain:', error);
    res.status(500).json({ error: 'Failed to fetch brand', message: String(error) });
  }
}
