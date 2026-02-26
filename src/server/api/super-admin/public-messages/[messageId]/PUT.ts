import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { publicMessages } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const messageId = parseInt(req.params.messageId);
    const { status, adminReply, repliedBy } = req.body;

    if (isNaN(messageId)) {
      return res.status(400).json({ error: 'Invalid message ID' });
    }

    // Build update object
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (status) {
      updateData.status = status;
    }

    if (adminReply) {
      updateData.adminReply = adminReply;
      updateData.status = 'replied';
      updateData.repliedAt = new Date();
      if (repliedBy) {
        updateData.repliedBy = repliedBy;
      }
    }

    // Update message
    await db
      .update(publicMessages)
      .set(updateData)
      .where(eq(publicMessages.id, messageId));

    // Fetch updated message
    const updatedMessage = await db
      .select()
      .from(publicMessages)
      .where(eq(publicMessages.id, messageId))
      .limit(1);

    res.json({
      success: true,
      message: 'Message updated successfully',
      data: updatedMessage[0],
    });
  } catch (error) {
    console.error('Error updating public message:', error);
    res.status(500).json({ 
      error: 'Failed to update message',
      message: String(error) 
    });
  }
}
