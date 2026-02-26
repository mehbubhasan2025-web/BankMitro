import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { users } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { verifyToken, hashPassword } from '../../../../../../lib/auth.js';
import crypto from 'crypto';

export default async function handler(req: Request, res: Response) {
  try {
    // Verify super admin token
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden: Super Admin access required' });
    }

    const userId = parseInt(req.params.userId);
    if (isNaN(userId)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    // Get existing user
    const existingUser = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (existingUser.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent resetting super admin passwords
    if (existingUser[0].role === 'super_admin') {
      return res.status(403).json({ error: 'Cannot reset super admin password' });
    }

    // Generate random password (8 characters, alphanumeric)
    const newPassword = crypto.randomBytes(4).toString('hex'); // 8 characters
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, userId));

    console.log(`Super admin reset password for user ${userId} (${existingUser[0].email})`);

    res.json({
      success: true,
      data: {
        newPassword,
        userId,
        email: existingUser[0].email,
      },
      message: 'Password reset successfully',
    });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({
      error: 'Failed to reset password',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
