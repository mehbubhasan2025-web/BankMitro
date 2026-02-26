import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { authenticate } from '../../../../../lib/auth-middleware.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    // Check if user is super admin
    if (req.user!.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden: Super admin access required' });
    }

    const adminId = parseInt(req.params.adminId);

    if (isNaN(adminId)) {
      return res.status(400).json({ error: 'Invalid admin ID' });
    }

    // Check if admin exists
    const admin = await db
      .select()
      .from(users)
      .where(and(eq(users.id, adminId), eq(users.role, 'admin')))
      .limit(1);

    if (admin.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    // Delete admin
    await db.delete(users).where(eq(users.id, adminId));

    return res.status(200).json({
      success: true,
      message: 'Admin deleted successfully',
    });
  } catch (error) {
    console.error('Delete admin error:', error);
    return res.status(500).json({
      error: 'Failed to delete admin',
      message: String(error),
    });
  }
}];
