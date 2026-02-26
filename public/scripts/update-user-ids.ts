/**
 * Script to update existing users with proper userId format
 * Format: BMA20261 (Admin), BMD20261 (Distributor), BMR20261 (Retailer)
 */

import { db } from '../src/server/db/client.js';
import { users } from '../src/server/db/schema.js';
import { eq } from 'drizzle-orm';

function generateUserId(role: string, sequence: number): string {
  const year = new Date().getFullYear();
  const yearSuffix = year.toString();
  
  let prefix = '';
  switch (role) {
    case 'super_admin':
      prefix = 'BMS'; // Bank Mitro Super Admin
      break;
    case 'admin':
      prefix = 'BMA'; // Bank Mitro Admin
      break;
    case 'distributor':
      prefix = 'BMD'; // Bank Mitro Distributor
      break;
    case 'retailer':
      prefix = 'BMR'; // Bank Mitro Retailer
      break;
    default:
      prefix = 'BMU'; // Bank Mitro User (fallback)
  }
  
  // Format: PREFIX + YEAR + SEQUENCE (padded to 3 digits)
  return `${prefix}${yearSuffix}${sequence.toString().padStart(3, '0')}`;
}

async function updateUserIds() {
  try {
    console.log('🔄 Starting userId update process...');
    
    // Get all users without userId
    const allUsers = await db.select().from(users);
    
    console.log(`📊 Found ${allUsers.length} users to process`);
    
    // Group users by role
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
    for (const [role, roleUsers] of Object.entries(usersByRole)) {
      console.log(`\n📝 Processing ${roleUsers.length} ${role}(s)...`);
      
      for (let i = 0; i < roleUsers.length; i++) {
        const user = roleUsers[i];
        const sequence = i + 1;
        const newUserId = generateUserId(role, sequence);
        
        await db
          .update(users)
          .set({ userId: newUserId })
          .where(eq(users.id, user.id));
        
        console.log(`  ✅ Updated user ID ${user.id} (${user.email}) → ${newUserId}`);
      }
    }
    
    console.log('\n✅ All users updated successfully!');
    console.log('\n📋 Summary:');
    console.log(`   Super Admins: ${usersByRole.super_admin.length}`);
    console.log(`   Admins: ${usersByRole.admin.length}`);
    console.log(`   Distributors: ${usersByRole.distributor.length}`);
    console.log(`   Retailers: ${usersByRole.retailer.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating user IDs:', error);
    process.exit(1);
  }
}

updateUserIds();
