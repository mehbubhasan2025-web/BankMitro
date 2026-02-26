import { verifyPassword } from '../src/lib/auth.js';
import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

async function testLogin() {
  try {
    console.log('Testing super admin login...');
    console.log('\n1. Testing User ID login: BMS20261');
    
    // Fetch user by User ID
    const userList = await db
      .select()
      .from(users)
      .where(eq(users.userId, 'BMS20261'))
      .limit(1);

    if (userList.length === 0) {
      console.log('❌ User not found!');
      process.exit(1);
    }

    const user = userList[0];
    console.log('✅ User found:');
    console.log('   User ID:', user.userId);
    console.log('   Email:', user.email);
    console.log('   Mobile:', user.mobile);
    console.log('   Role:', user.role);
    console.log('   Is Active:', user.isActive);

    // Test password
    console.log('\n2. Testing password: SuperAdmin@123');
    const passwordMatch = verifyPassword('SuperAdmin@123', user.password);
    
    if (passwordMatch) {
      console.log('✅ Password is correct!');
    } else {
      console.log('❌ Password is incorrect!');
      process.exit(1);
    }

    // Test mobile login
    console.log('\n3. Testing Mobile login: 9999999999');
    const mobileList = await db
      .select()
      .from(users)
      .where(eq(users.mobile, '9999999999'))
      .limit(1);

    if (mobileList.length === 0) {
      console.log('❌ User not found by mobile!');
      process.exit(1);
    }

    console.log('✅ User found by mobile!');

    // Final summary
    console.log('\n' + '='.repeat(50));
    console.log('✅ ALL TESTS PASSED!');
    console.log('='.repeat(50));
    console.log('\nLogin credentials verified:');
    console.log('  URL: https://a7oe12i1t4.preview.c24.airoapp.ai/login');
    console.log('  User ID: BMS20261');
    console.log('  Mobile: 9999999999');
    console.log('  Password: SuperAdmin@123');
    console.log('\nYou can now login successfully!');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testLogin();
