import { db } from '../server/db/client.js';
import { users } from '../server/db/schema.js';
import { eq, sql, desc } from 'drizzle-orm';

/**
 * Generate User ID based on role
 * Format: BMFP{counter} for Super Admin, Admin, Distributor, Retailer
 * Format: BMFC{counter} for Customers (if needed in future)
 * 
 * Examples:
 * - BMFP20261 (First user)
 * - BMFP20262 (Second user)
 * - BMFC20261 (First customer)
 */

export async function generateUserId(role: string): Promise<string> {
  try {
    // Determine prefix based on role
    let prefix = 'BMFP'; // Default for all platform users
    
    if (role === 'customer') {
      prefix = 'BMFC'; // Customer prefix
    }

    // Get the last user ID with this prefix
    const lastUser = await db
      .select({ userId: users.userId })
      .from(users)
      .where(sql`${users.userId} LIKE ${prefix + '%'}`)
      .orderBy(desc(users.userId))
      .limit(1);

    let counter = 20261; // Starting counter

    if (lastUser.length > 0 && lastUser[0].userId) {
      // Extract the numeric part from the last user ID
      const lastUserId = lastUser[0].userId;
      const numericPart = lastUserId.replace(prefix, '');
      const lastCounter = parseInt(numericPart, 10);
      
      if (!isNaN(lastCounter)) {
        counter = lastCounter + 1;
      }
    }

    return `${prefix}${counter}`;
  } catch (error) {
    console.error('Error generating user ID:', error);
    // Fallback to timestamp-based ID if database query fails
    const timestamp = Date.now().toString().slice(-5);
    return `BMFP${timestamp}`;
  }
}

/**
 * Generate user IDs for existing users who don't have one
 */
export async function generateUserIdsForExistingUsers(): Promise<{ updated: number; errors: string[] }> {
  try {
    // Get all users - we'll filter in JavaScript
    const allUsers = await db
      .select()
      .from(users);

    // Filter users without valid User IDs (NULL, empty, or doesn't start with BM)
    const usersWithoutId = allUsers.filter(user => 
      !user.userId || 
      user.userId.trim() === '' || 
      !user.userId.startsWith('BM')
    );

    console.log(`Total users: ${allUsers.length}`);
    console.log(`Found ${usersWithoutId.length} users without valid user IDs`);
    console.log('Users without IDs:', usersWithoutId.map(u => ({ id: u.id, email: u.email, userId: u.userId })));

    let updated = 0;
    const errors: string[] = [];

    for (const user of usersWithoutId) {
      try {
        // Skip if user already has a valid User ID starting with BM
        if (user.userId && user.userId.startsWith('BM')) {
          console.log(`User ${user.email} already has User ID: ${user.userId}`);
          continue;
        }
        
        const newUserId = await generateUserId(user.role);
        
        await db
          .update(users)
          .set({ userId: newUserId })
          .where(eq(users.id, user.id));

        console.log(`Generated user ID ${newUserId} for user ${user.email}`);
        updated++;
      } catch (error) {
        const errorMsg = `Failed to generate ID for user ${user.email}: ${error}`;
        console.error(errorMsg);
        errors.push(errorMsg);
      }
    }

    return { updated, errors };
  } catch (error) {
    console.error('Error in generateUserIdsForExistingUsers:', error);
    return { updated: 0, errors: [String(error)] };
  }
}
