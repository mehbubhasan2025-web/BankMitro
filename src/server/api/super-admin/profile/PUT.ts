import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const { fullName, mobile } = req.body;

      // Validate required fields
      if (!fullName || !mobile) {
        return res.status(400).json({ error: 'Full name and mobile are required' });
      }

      // Update user profile
      await db
        .update(users)
        .set({
          fullName,
          mobile,
        })
        .where(eq(users.id, req.user!.id));

      // Fetch updated user
      const updatedUser = await db
        .select()
        .from(users)
        .where(eq(users.id, req.user!.id))
        .limit(1);

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: {
          id: updatedUser[0].id,
          email: updatedUser[0].email,
          fullName: updatedUser[0].fullName,
          mobile: updatedUser[0].mobile,
        },
      });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({
        error: 'Failed to update profile',
        message: String(error),
      });
    }
  },
];
