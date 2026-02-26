import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { domains, brands } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * POST /api/super-admin/domains
 * Add a new domain for a brand
 */
export default async function handler(req: Request, res: Response) {
  try {
    const { domain, brandId } = req.body;

    // Validation
    if (!domain || !brandId) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        message: 'domain and brandId are required' 
      });
    }

    // Validate domain format
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(domain)) {
      return res.status(400).json({ 
        error: 'Invalid domain format', 
        message: 'Please provide a valid domain name (e.g., example.com)' 
      });
    }

    // Check if brand exists
    const brand = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1);
    if (brand.length === 0) {
      return res.status(404).json({ 
        error: 'Brand not found', 
        message: `Brand with ID ${brandId} does not exist` 
      });
    }

    // Check if domain already exists
    const existingDomain = await db
      .select()
      .from(domains)
      .where(eq(domains.domain, domain.toLowerCase()))
      .limit(1);

    if (existingDomain.length > 0) {
      return res.status(409).json({ 
        error: 'Domain already exists', 
        message: `Domain ${domain} is already registered` 
      });
    }

    // Generate verification TXT record
    const verificationToken = `bankmitro-verify-${Date.now()}-${Math.random().toString(36).substring(7)}`;
    
    // Create DNS records instructions
    const dnsRecords = JSON.stringify({
      instructions: 'Add these DNS records to your domain registrar',
      verificationToken,
      records: [
        {
          type: 'TXT',
          name: '_bankmitro-verification',
          value: verificationToken,
          ttl: 3600,
          purpose: 'Domain ownership verification - Required'
        },
        {
          type: 'A',
          name: '@',
          value: 'YOUR_SERVER_IP',
          ttl: 3600,
          purpose: 'Point domain to server'
        },
        {
          type: 'CNAME',
          name: 'www',
          value: domain,
          ttl: 3600,
          purpose: 'WWW subdomain redirect'
        }
      ]
    });

    // Insert domain
    const result = await db.insert(domains).values({
      domain: domain.toLowerCase(),
      brandId,
      status: 'pending',
      sslEnabled: false,
      dnsRecords,
    });

    const insertId = Number(result[0].insertId);

    // Fetch the created domain with brand info
    const newDomain = await db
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
      .where(eq(domains.id, insertId))
      .limit(1);

    res.status(201).json(newDomain[0]);
  } catch (error) {
    console.error('Error creating domain:', error);
    res.status(500).json({ 
      error: 'Failed to create domain', 
      message: String(error) 
    });
  }
}
