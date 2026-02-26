/**
 * Update User IDs to Full Format
 * Converts: BMA1 -> BMA20261, BMD1 -> BMD20261, etc.
 */

import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

const roleOrder = ['super_admin', 'admin', 'distributor', 'retailer'];

async function updateUserIds() {
  console.log('🔄 Updating user IDs to full format (with year)...');

  try {
    // Fetch all users
    const allUsers = await db.select().from(users);
    console.log(`📊 Found ${allUsers.length} users\n`);

    const year = new Date().getFullYear();

    // Group users by role
    const usersByRole: Record<string, typeof allUsers> = {};
    for (const role of roleOrder) {
      usersByRole[role] = allUsers
        .filter((u) => u.role === role)
        .sort((a, b) => a.id - b.id); // Sort by ID to maintain order
    }

    // Update each role group
    for (const role of roleOrder) {
      const roleUsers = usersByRole[role];
      if (roleUsers.length === 0) continue;

      console.log(`📝 Updating ${roleUsers.length} ${role}(s)...`);

      for (let i = 0; i < roleUsers.length; i++) {
        const user = roleUsers[i];
        const sequence = i + 1;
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

        const newUserId = `${prefix}${year}${sequence}`;
        const oldUserId = user.userId;

        // Update user ID
        await db.update(users).set({ userId: newUserId }).where(eq(users.id, user.id));

        console.log(`  ✅ Updated user ${user.id}: ${oldUserId} → ${newUserId}`);
      }

      console.log('');
    }

    console.log('✅ All user IDs updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user IDs:', error);
    process.exit(1);
  }
}

updateUserIds();
