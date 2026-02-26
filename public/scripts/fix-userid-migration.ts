/**
 * Script to fix userId migration issue
 * 1. Check if user_id column exists
 * 2. If it exists but is empty, populate it
 * 3. If constraint doesn't exist, add it
 */

import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq, sql } from 'drizzle-orm';

function generateUserId(role: string, sequence: number): string {
  const year = new Date().getFullYear();
  const yearSuffix = year.toString();
  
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
    default:
      prefix = 'BMU';
  }
  
  return `${prefix}${yearSuffix}${sequence.toString().padStart(3, '0')}`;
}

async function fixUserIdMigration() {
  try {
    console.log('🔧 Checking userId column state...');
    
    // Check if column exists
    const columnCheck = await db.execute(sql`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'users' 
      AND COLUMN_NAME = 'user_id'
    `);
    
    if (columnCheck.length === 0) {
      console.log('➕ Adding user_id column...');
      await db.execute(sql`ALTER TABLE users ADD COLUMN user_id VARCHAR(50)`);
      console.log('✅ Column added');
    } else {
      console.log('✅ user_id column already exists');
    }
    
    // Get all users and update their userIds
    console.log('\n📊 Fetching all users...');
    const allUsers = await db.select().from(users);
    console.log(`Found ${allUsers.length} users`);
    
    // Group by role
    const usersByRole: Record<string, typeof allUsers> = {
      super_admin: [],
      admin: [],
      distributor: [],
      retailer: [],
    };
    
    allUsers.forEach(user => {
      if (usersByRole[user.role]) {
        usersByRole[user.role].push(user);
      }
    });
    
    // Update each role group
    let updatedCount = 0;
    for (const [role, roleUsers] of Object.entries(usersByRole)) {
      if (roleUsers.length === 0) continue;
      
      console.log(`\n📝 Processing ${roleUsers.length} ${role}(s)...`);
      
      for (let i = 0; i < roleUsers.length; i++) {
        const user = roleUsers[i];
        
        // Skip if userId already set
        if (user.userId && user.userId.trim() !== '') {
          console.log(`  ⏭️  Skipping user ID ${user.id} - already has userId: ${user.userId}`);
          continue;
        }
        
        const sequence = i + 1;
        const newUserId = generateUserId(role, sequence);
        
        await db
          .update(users)
          .set({ userId: newUserId })
          .where(eq(users.id, user.id));
        
        console.log(`  ✅ Updated user ID ${user.id} (${user.email}) → ${newUserId}`);
        updatedCount++;
      }
    }
    
    console.log(`\n✅ Updated ${updatedCount} users`);
    
    // Now add constraints if they don't exist
    console.log('\n🔒 Checking constraints...');
    
    try {
      // Try to add NOT NULL constraint
      await db.execute(sql`ALTER TABLE users MODIFY COLUMN user_id VARCHAR(50) NOT NULL`);
      console.log('✅ Added NOT NULL constraint');
    } catch (error: any) {
      if (error.message?.includes('Duplicate column name')) {
        console.log('⏭️  NOT NULL constraint already exists');
      } else {
        console.log('⚠️  Could not add NOT NULL constraint:', error.message);
      }
    }
    
    try {
      // Try to add UNIQUE constraint
      await db.execute(sql`ALTER TABLE users ADD CONSTRAINT users_user_id_unique UNIQUE(user_id)`);
      console.log('✅ Added UNIQUE constraint');
    } catch (error: any) {
      if (error.message?.includes('Duplicate key name')) {
        console.log('⏭️  UNIQUE constraint already exists');
      } else {
        console.log('⚠️  Could not add UNIQUE constraint:', error.message);
      }
    }
    
    console.log('\n🎉 Migration fix complete!');
    console.log('\n📋 Summary:');
    console.log(`   Super Admins: ${usersByRole.super_admin.length}`);
    console.log(`   Admins: ${usersByRole.admin.length}`);
    console.log(`   Distributors: ${usersByRole.distributor.length}`);
    console.log(`   Retailers: ${usersByRole.retailer.length}`);
    console.log(`   Total Updated: ${updatedCount}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixUserIdMigration();
