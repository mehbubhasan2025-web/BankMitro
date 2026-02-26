import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { sessions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided.',
      });
    }

    const token = authHeader.substring(7);

    // Delete session from database
    await db.delete(sessions).where(eq(sessions.token, token));

    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    console.error('Logout Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to logout',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
