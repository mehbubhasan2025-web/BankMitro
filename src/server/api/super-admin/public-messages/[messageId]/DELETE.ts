import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { publicMessages } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const messageId = parseInt(req.params.messageId);

    if (isNaN(messageId)) {
      return res.status(400).json({ error: 'Invalid message ID' });
    }

    // Delete message
    await db
      .delete(publicMessages)
      .where(eq(publicMessages.id, messageId));

    res.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting public message:', error);
    res.status(500).json({ 
      error: 'Failed to delete message',
      message: String(error) 
    });
  }
}
