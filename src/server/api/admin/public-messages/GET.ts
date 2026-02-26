import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { publicMessages, users } from '../../../db/schema.js';
import { eq, and, isNotNull } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Get user from session
    const user = (req as any).user;

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Get admin's brandId
    const adminData = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
    
    if (adminData.length === 0 || !adminData[0].brandId) {
      return res.status(403).json({ error: 'Admin not associated with a brand' });
    }

    const brandId = adminData[0].brandId;

    // Fetch messages for this brand only
    const messages = await db
      .select()
      .from(publicMessages)
      .where(eq(publicMessages.brandId, brandId))
      .orderBy(publicMessages.createdAt);

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error('Error fetching admin public messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
}
