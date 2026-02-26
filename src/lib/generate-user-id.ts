import { db } from '../server/db/client.js';
import { users } from '../server/db/schema.js';
import { sql } from 'drizzle-orm';

/**
 * Generate unique user ID in format: BMFP20261, BMFP20262, etc.
 * BMFP = Bank Mitro Financial Platform
 * 2026 = Year
 * 1, 2, 3... = Sequential number
 */
export async function generateUserId(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = `BMFP${currentYear}`;

  // Get the highest user ID with this year's prefix
  const result = await db.execute(
    sql`SELECT user_id FROM users WHERE user_id LIKE ${prefix + '%'} ORDER BY user_id DESC LIMIT 1`
  );

  let nextNumber = 1;

  if (result && result.length > 0) {
    const lastUserId = (result[0] as any).user_id;
    if (lastUserId) {
      // Extract the number part (e.g., "BMFP20261" -> 1)
      const numberPart = lastUserId.replace(prefix, '');
      nextNumber = parseInt(numberPart, 10) + 1;
    }
  }

  return `${prefix}${nextNumber}`;
}
