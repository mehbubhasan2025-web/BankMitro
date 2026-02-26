import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { publicMessages, users } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { status, adminReply } = req.body;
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

    // Verify message belongs to this brand
    const message = await db
      .select()
      .from(publicMessages)
      .where(and(eq(publicMessages.id, Number(id)), eq(publicMessages.brandId, brandId)))
      .limit(1);

    if (message.length === 0) {
      return res.status(404).json({ error: 'Message not found or unauthorized' });
    }

    // Update message
    const updateData: any = {};
    if (status) updateData.status = status;
    if (adminReply !== undefined) {
      updateData.adminReply = adminReply;
      updateData.repliedBy = user.id;
      updateData.repliedAt = new Date();
    }

    await db
      .update(publicMessages)
      .set(updateData)
      .where(eq(publicMessages.id, Number(id)));

    res.json({
      success: true,
      message: 'Message updated successfully',
    });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({ error: 'Failed to update message' });
  }
}
