/**
 * User ID Generator Utility
 * Generates unique user IDs based on role and sequence
 * Format: BMA20261, BMA20262 (Admin), BMD20261, BMD20262 (Distributor), BMR20261, BMR20262 (Retailer)
 */

import { db } from '../server/db/client.js';
import { users } from '../server/db/schema.js';
import { eq, sql } from 'drizzle-orm';

export function getRolePrefix(role: string): string {
  switch (role) {
    case 'super_admin':
      return 'BMS'; // Bank Mitro Super Admin
    case 'admin':
      return 'BMA'; // Bank Mitro Admin
    case 'distributor':
      return 'BMD'; // Bank Mitro Distributor
    case 'retailer':
      return 'BMR'; // Bank Mitro Retailer
    default:
      return 'BMU'; // Bank Mitro User (fallback)
  }
}

export async function generateUserId(role: string): Promise<string> {
  const prefix = getRolePrefix(role);
  const year = new Date().getFullYear();
  
  // Get the count of users with this role to determine sequence
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(eq(users.role, role as any));
  
  const count = Number(result[0]?.count || 0);
  const sequence = count + 1;
  
  // Format: PREFIX + YEAR + SEQUENCE (e.g., BMA20261, BMA20262, BMD20261)
  return `${prefix}${year}${sequence}`;
}

export function parseUserId(userId: string): { prefix: string; year: string; sequence: string } | null {
  // Expected format: BMA20261, BMD20262, BMR20263
  const match = userId.match(/^([A-Z]{3})(\d{4})(\d+)$/);
  
  if (!match) {
    return null;
  }
  
  return {
    prefix: match[1],
    year: match[2],
    sequence: match[3],
  };
}

export function getRoleFromUserId(userId: string): string | null {
  const parsed = parseUserId(userId);
  
  if (!parsed) {
    return null;
  }
  
  switch (parsed.prefix) {
    case 'BMS':
      return 'super_admin';
    case 'BMA':
      return 'admin';
    case 'BMD':
      return 'distributor';
    case 'BMR':
      return 'retailer';
    default:
      return null;
  }
}
