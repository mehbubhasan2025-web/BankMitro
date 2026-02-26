import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword } from '../src/lib/auth.js';

async function fixSuperAdmin() {
  try {
    console.log('Fixing super admin credentials...');
    
    // Hash the password
    const hashedPassword = hashPassword('SuperAdmin@123');
    
    // Update super admin
    await db
      .update(users)
      .set({
        mobile: '9999999999',
        password: hashedPassword,
      })
      .where(eq(users.userId, 'BMS20261'));

    console.log('✅ Super admin updated successfully!');
    console.log('\nNew credentials:');
    console.log('User ID: BMS20261');
    console.log('Mobile: 9999999999');
    console.log('Password: SuperAdmin@123');
    console.log('Email: superadmin@bankmitro.com');

    // Verify update
    const updated = await db
      .select({
        userId: users.userId,
        email: users.email,
        mobile: users.mobile,
        role: users.role,
        fullName: users.fullName,
      })
      .from(users)
      .where(eq(users.userId, 'BMS20261'));

    console.log('\nVerified:');
    console.log(updated[0]);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixSuperAdmin();
