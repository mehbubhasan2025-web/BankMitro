import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { domains } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * DELETE /api/super-admin/domains/:domainId
 * Delete a domain
 */
export default async function handler(req: Request, res: Response) {
  try {
    const domainId = parseInt(req.params.domainId);

    if (isNaN(domainId)) {
      return res.status(400).json({ 
        error: 'Invalid domain ID', 
        message: 'Domain ID must be a number' 
      });
    }

    // Check if domain exists
    const domain = await db.select().from(domains).where(eq(domains.id, domainId)).limit(1);
    if (domain.length === 0) {
      return res.status(404).json({ 
        error: 'Domain not found', 
        message: `Domain with ID ${domainId} does not exist` 
      });
    }

    // Delete domain
    await db.delete(domains).where(eq(domains.id, domainId));

    res.json({ 
      success: true, 
      message: 'Domain deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting domain:', error);
    res.status(500).json({ 
      error: 'Failed to delete domain', 
      message: String(error) 
    });
  }
}
