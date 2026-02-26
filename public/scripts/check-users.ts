import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

async function checkUsers() {
  try {
    console.log('\n🔍 Checking existing users...\n');

    // Fetch all users
    const allUsers = await db.select().from(users);

    console.log(`Total users: ${allUsers.length}\n`);

    // Display user details
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.fullName}`);
      console.log(`   User ID: ${user.userId || 'NOT SET'}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Mobile: ${user.mobile}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Active: ${user.isActive ? '✅' : '❌'}`);
      console.log(`   Wallet: ₹${user.walletBalance}`);
      console.log('');
    });

    // Check for users without userId
    const usersWithoutUserId = allUsers.filter(u => !u.userId);
    if (usersWithoutUserId.length > 0) {
      console.log(`⚠️  ${usersWithoutUserId.length} users need User ID migration`);
      console.log('   Run: npm run update-user-ids\n');
    } else {
      console.log('✅ All users have User IDs\n');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

checkUsers();
