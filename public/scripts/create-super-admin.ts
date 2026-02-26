import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword } from '../src/lib/auth.js';

async function createSuperAdmin() {
  try {
    const email = 'superadmin@bankmitro.com';
    const password = 'SuperAdmin@123';
    const fullName = 'Super Admin';
    const mobile = '9999999999';
    
    // Check if super admin already exists
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    
    if (existing.length > 0) {
      console.log('✅ Super Admin already exists!');
      console.log('\n📧 Email:', email);
      console.log('🔑 Password:', password);
      console.log('👤 Name:', fullName);
      console.log('\n🔗 Login URL: https://a7oe12i1t4.preview.c24.airoapp.ai/super-admin/login');
      return;
    }
    
    // Hash password
    const hashedPassword = hashPassword(password);
    
    // Create super admin
    const result = await db.insert(users).values({
      email,
      password: hashedPassword,
      fullName,
      mobile,
      role: 'super_admin',
      isActive: true,
      isVerified: true,
      walletBalance: '0.00',
    });
    
    console.log('✅ Super Admin created successfully!');
    console.log('\n📧 Email:', email);
    console.log('🔑 Password:', password);
    console.log('👤 Name:', fullName);
    console.log('📱 Mobile:', mobile);
    console.log('\n🔗 Login URL: https://a7oe12i1t4.preview.c24.airoapp.ai/super-admin/login');
    console.log('\n⚠️  IMPORTANT: Change this password after first login!');
    
  } catch (error) {
    console.error('❌ Error creating super admin:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

createSuperAdmin();
