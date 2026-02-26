import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { publicMessages, users } from '../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Get all public messages with admin reply info
    const messages = await db
      .select({
        id: publicMessages.id,
        name: publicMessages.name,
        email: publicMessages.email,
        phone: publicMessages.phone,
        subject: publicMessages.subject,
        message: publicMessages.message,
        status: publicMessages.status,
        adminReply: publicMessages.adminReply,
        repliedBy: publicMessages.repliedBy,
        repliedAt: publicMessages.repliedAt,
        createdAt: publicMessages.createdAt,
        updatedAt: publicMessages.updatedAt,
      })
      .from(publicMessages)
      .orderBy(desc(publicMessages.createdAt));

    // Get unread count
    const unreadCount = messages.filter(m => m.status === 'unread').length;

    res.json({
      success: true,
      messages,
      unreadCount,
      totalCount: messages.length,
    });
  } catch (error) {
    console.error('Error fetching public messages:', error);
    res.status(500).json({ 
      error: 'Failed to fetch messages',
      message: String(error) 
    });
  }
}
