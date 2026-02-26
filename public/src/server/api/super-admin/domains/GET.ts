import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { domains, brands } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * GET /api/super-admin/domains
 * List all domains with brand information
 */
export default async function handler(req: Request, res: Response) {
  try {
    // Fetch all domains with brand details
    const allDomains = await db
      .select({
        id: domains.id,
        domain: domains.domain,
        brandId: domains.brandId,
        brandName: brands.brandName,
        status: domains.status,
        sslEnabled: domains.sslEnabled,
        verifiedAt: domains.verifiedAt,
        dnsRecords: domains.dnsRecords,
        createdAt: domains.createdAt,
        updatedAt: domains.updatedAt,
      })
      .from(domains)
      .leftJoin(brands, eq(domains.brandId, brands.id))
      .orderBy(domains.createdAt);

    res.json(allDomains);
  } catch (error) {
    console.error('Error fetching domains:', error);
    res.status(500).json({ 
      error: 'Failed to fetch domains', 
      message: String(error) 
    });
  }
}
