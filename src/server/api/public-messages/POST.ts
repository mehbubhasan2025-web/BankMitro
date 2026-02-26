import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { publicMessages, brands, domains } from '../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validation
    if (!name || !phone || !message) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        message: 'Name, phone, and message are required' 
      });
    }

    // Email validation (only if provided)
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ 
          error: 'Invalid email',
          message: 'Please provide a valid email address' 
        });
      }
    }

    // Determine brandId from domain
    let brandId: number | null = null;
    const host = req.get('host') || '';
    const hostname = host.split(':')[0]; // Remove port if present

    // Check if request is from a custom domain
    if (hostname && !hostname.includes('localhost') && !hostname.includes('127.0.0.1') && !hostname.includes('preview')) {
      const domainRecord = await db.select().from(domains).where(eq(domains.domain, hostname)).limit(1);
      if (domainRecord.length > 0) {
        brandId = domainRecord[0].brandId;
      }
    }

    // Create message
    const result = await db.insert(publicMessages).values({
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
      brandId, // null = super admin, value = brand admin
      status: 'unread',
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully. We will get back to you soon!',
      messageId: Number(result[0].insertId),
    });
  } catch (error) {
    console.error('Error creating public message:', error);
    res.status(500).json({ 
      error: 'Failed to send message',
      message: 'An error occurred while sending your message. Please try again.' 
    });
  }
}
