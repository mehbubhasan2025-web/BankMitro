/**
 * Update User IDs to Simple Format
 * Changes from BMA2026001 to BMA1, BMD2026001 to BMD1, etc.
 */

import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';
import { getRolePrefix } from '../src/lib/user-id-generator.js';

async function updateUserIds() {
  console.log('🔄 Updating user IDs to simple format...');

  try {
    // Get all users
    const allUsers = await db.select().from(users);
    console.log(`📊 Found ${allUsers.length} users`);

    // Group users by role
    const usersByRole: Record<string, typeof allUsers> = {};
    for (const user of allUsers) {
      if (!usersByRole[user.role]) {
        usersByRole[user.role] = [];
      }
      usersByRole[user.role].push(user);
    }

    // Update each role group
    for (const [role, roleUsers] of Object.entries(usersByRole)) {
      console.log(`\n📝 Updating ${roleUsers.length} ${role}(s)...`);
      const prefix = getRolePrefix(role);

      // Sort by ID to maintain order
      roleUsers.sort((a, b) => a.id - b.id);

      // Update each user with new sequential ID
      for (let i = 0; i < roleUsers.length; i++) {
        const user = roleUsers[i];
        const newUserId = `${prefix}${i + 1}`;

        await db
          .update(users)
          .set({ userId: newUserId })
          .where(eq(users.id, user.id));

        console.log(`  ✅ Updated user ${user.id}: ${user.userId} → ${newUserId}`);
      }
    }

    console.log('\n✅ All user IDs updated successfully!');
    console.log('\n📋 Summary:');
    for (const [role, roleUsers] of Object.entries(usersByRole)) {
      const prefix = getRolePrefix(role);
      console.log(`  ${role}: ${prefix}1 to ${prefix}${roleUsers.length}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user IDs:', error);
    process.exit(1);
  }
}

updateUserIds();
