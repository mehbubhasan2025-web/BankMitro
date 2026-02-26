import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    const { mobileNumber } = req.body;

    if (!mobileNumber) {
      return res.status(400).json({ error: 'Mobile number is required' });
    }

    // Find user by mobile number
    const user = await db.select({
      id: users.id,
      name: users.fullName,
      mobile: users.mobile,
      role: users.role,
      email: users.email
    }).from(users).where(eq(users.mobile, mobileNumber)).limit(1);

    if (!user || user.length === 0) {
      return res.status(404).json({ 
        found: false,
        error: 'User not found with this mobile number' 
      });
    }

    // Check if trying to validate own number
    if (user[0].id === req.user!.id) {
      return res.status(400).json({ 
        found: false,
        error: 'Cannot transfer to yourself' 
      });
    }

    return res.status(200).json({
      found: true,
      user: {
        name: user[0].name,
        mobile: user[0].mobile,
        role: user[0].role,
        email: user[0].email
      }
    });

  } catch (error) {
    console.error('Mobile validation error:', error);
    return res.status(500).json({ 
      error: 'Failed to validate mobile number',
      message: String(error)
    });
  }
}];
