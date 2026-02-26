import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    const year = new Date().getFullYear();
    const allUsers = await db.select().from(users);

    const updates = [];

    // Group by role and update
    const roleGroups: Record<string, typeof allUsers> = {
      super_admin: [],
      admin: [],
      distributor: [],
      retailer: [],
    };

    // Group users
    for (const user of allUsers) {
      if (roleGroups[user.role]) {
        roleGroups[user.role].push(user);
      }
    }

    // Sort each group by ID
    for (const role in roleGroups) {
      roleGroups[role].sort((a, b) => a.id - b.id);
    }

    // Update each role
    for (const [role, roleUsers] of Object.entries(roleGroups)) {
      let prefix = '';
      switch (role) {
        case 'super_admin':
          prefix = 'BMS';
          break;
        case 'admin':
          prefix = 'BMA';
          break;
        case 'distributor':
          prefix = 'BMD';
          break;
        case 'retailer':
          prefix = 'BMR';
          break;
      }

      for (let i = 0; i < roleUsers.length; i++) {
        const user = roleUsers[i];
        const newUserId = `${prefix}${year}${i + 1}`;
        const oldUserId = user.userId;

        await db.update(users).set({ userId: newUserId }).where(eq(users.id, user.id));

        updates.push({
          id: user.id,
          oldUserId,
          newUserId,
          role,
        });
      }
    }

    res.json({
      success: true,
      message: 'User IDs updated successfully',
      updates,
    });
  } catch (error) {
    console.error('Error updating user IDs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update user IDs',
      message: String(error),
    });
  }
}
