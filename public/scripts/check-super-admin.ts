import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

async function checkSuperAdmin() {
  try {
    console.log('Checking super admin user...');
    
    // Check by role
    const superAdmins = await db
      .select({
        id: users.id,
        userId: users.userId,
        email: users.email,
        mobile: users.mobile,
        role: users.role,
        fullName: users.fullName,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.role, 'super_admin'));

    console.log('\nSuper Admin Users Found:', superAdmins.length);
    console.log('\nDetails:');
    superAdmins.forEach((user) => {
      console.log('---');
      console.log('ID:', user.id);
      console.log('User ID:', user.userId);
      console.log('Email:', user.email);
      console.log('Mobile:', user.mobile);
      console.log('Role:', user.role);
      console.log('Full Name:', user.fullName);
      console.log('Is Active:', user.isActive);
    });

    // Check by User ID
    const byUserId = await db
      .select()
      .from(users)
      .where(eq(users.userId, 'BMS20261'));

    console.log('\n\nCheck by User ID "BMS20261":', byUserId.length > 0 ? 'FOUND' : 'NOT FOUND');
    if (byUserId.length > 0) {
      console.log('User:', byUserId[0]);
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkSuperAdmin();
