/**
 * Seed script to create demo users for all roles
 * Run with: npx tsx scripts/seed-users.ts
 */

import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { hashPassword } from '../src/lib/auth.js';
import { eq } from 'drizzle-orm';

const demoUsers = [
  {
    email: 'admin@bankmitro.com',
    password: 'admin123',
    fullName: 'Admin User',
    mobile: '9876543210',
    role: 'admin' as const,
    businessName: 'Bank Mitro Admin',
    walletBalance: '100000.00',
    commissionRate: '0.00',
    isActive: true,
    isVerified: true,
  },
  {
    email: 'md@bankmitro.com',
    password: 'md123',
    fullName: 'Master Distributor',
    mobile: '9876543211',
    role: 'master_distributor' as const,
    businessName: 'MD Enterprises',
    walletBalance: '50000.00',
    commissionRate: '2.50',
    isActive: true,
    isVerified: true,
  },
  {
    email: 'distributor@bankmitro.com',
    password: 'dist123',
    fullName: 'Distributor User',
    mobile: '9876543212',
    role: 'distributor' as const,
    businessName: 'Distributor Services',
    walletBalance: '25000.00',
    commissionRate: '2.00',
    isActive: true,
    isVerified: true,
  },
  {
    email: 'retailer@bankmitro.com',
    password: 'retail123',
    fullName: 'Retailer User',
    mobile: '9876543213',
    role: 'retailer' as const,
    businessName: 'Retailer Shop',
    walletBalance: '10000.00',
    commissionRate: '1.50',
    isActive: true,
    isVerified: true,
  },
];

async function seedUsers() {
  console.log('🌱 Seeding demo users...');

  for (const userData of demoUsers) {
    try {
      // Check if user already exists
      const existingUsers = await db.select().from(users).where(eq(users.email, userData.email)).limit(1);

      if (existingUsers.length > 0) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const hashedPassword = hashPassword(userData.password);

      // Create user
      await db.insert(users).values({
        ...userData,
        password: hashedPassword,
      });

      console.log(`✅ Created user: ${userData.email} (${userData.role})`);
    } catch (error) {
      console.error(`❌ Failed to create user ${userData.email}:`, error);
    }
  }

  console.log('\n✨ Seeding complete!');
  console.log('\n📋 Demo Credentials:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  demoUsers.forEach((user) => {
    console.log(`\n${user.role.toUpperCase()}:`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Password: ${user.password}`);
  });
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  process.exit(0);
}

seedUsers().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
