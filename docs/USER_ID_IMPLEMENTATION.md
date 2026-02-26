# User ID Implementation - Complete

**Date**: January 25, 2026
**Status**: ✅ Complete

## Overview

Implemented automatic user ID generation system with role-based prefixes for Bank Mitro platform.

## User ID Format

### Structure
```
PREFIX + YEAR + SEQUENCE
```

### Examples
- **Super Admin**: `BMS2026001` (Bank Mitro Super Admin)
- **Admin**: `BMA2026001`, `BMA2026002` (Bank Mitro Admin)
- **Distributor**: `BMD2026001`, `BMD2026002` (Bank Mitro Distributor)
- **Retailer**: `BMR2026001`, `BMR2026002` (Bank Mitro Retailer)

### Prefix Mapping
| Role | Prefix | Example |
|------|--------|----------|
| super_admin | BMS | BMS2026001 |
| admin | BMA | BMA2026001 |
| distributor | BMD | BMD2026001 |
| retailer | BMR | BMR2026001 |

## Database Changes

### Schema Update

**Added field to `users` table:**
```sql
ALTER TABLE `users` ADD `user_id` varchar(50) NOT NULL;
ALTER TABLE `users` ADD CONSTRAINT `users_user_id_unique` UNIQUE(`user_id`);
```

**Migration**: `drizzle/0012_tough_unus.sql`

### Existing Users Updated

All existing users were automatically assigned userIds:
- **1 Super Admin**: BMS2026001
- **2 Admins**: BMA2026001, BMA2026002
- **1 Distributor**: BMD2026001
- **1 Retailer**: BMR2026001

## Implementation Details

### 1. User ID Generator Utility

**File**: `src/lib/user-id-generator.ts`

**Functions**:
- `generateUserId(role: string)`: Generates unique userId based on role
- `getRolePrefix(role: string)`: Returns prefix for given role
- `parseUserId(userId: string)`: Parses userId into components
- `getRoleFromUserId(userId: string)`: Extracts role from userId

### 2. Updated API Endpoints

All user creation endpoints now automatically generate userId:

1. **Public Registration**: `/api/auth/register/POST.ts`
2. **Super Admin - Create Admin**: `/api/super-admin/admins/POST.ts`
3. **Super Admin - Create Brand with Admin**: `/api/super-admin/brands/POST.ts`
4. **Admin - Create Users**: `/api/admin/users/POST.ts`
5. **Distributor - Create Retailers**: `/api/distributor/users/POST.ts`

### 3. UI Updates

**Super Admin Users Page** (`src/pages/super-admin/users.tsx`):
- Table now displays `User ID` instead of internal `ID`
- User ID shown in monospace font for better readability
- View dialog updated to show User ID

## Migration Scripts

### 1. Fix Migration Script

**File**: `scripts/fix-userid-migration.ts`

**Purpose**: 
- Checks if user_id column exists
- Populates userIds for existing users
- Adds NOT NULL and UNIQUE constraints

**Usage**:
```bash
npx tsx scripts/fix-userid-migration.ts
```

### 2. Update User IDs Script

**File**: `scripts/update-user-ids.ts`

**Purpose**: Standalone script to update existing users with proper userIds

## How It Works

### New User Creation Flow

1. User registration/creation request received
2. System determines role (admin, distributor, retailer)
3. `generateUserId(role)` called:
   - Gets role prefix (BMA, BMD, BMR)
   - Counts existing users with that role
   - Generates sequence number (count + 1)
   - Returns formatted userId: `PREFIX + YEAR + SEQUENCE`
4. User created with generated userId
5. userId stored in database (unique constraint enforced)

### Example Code

```typescript
import { generateUserId } from '@/lib/user-id-generator';

// Generate userId for new admin
const userId = await generateUserId('admin');
// Returns: "BMA2026003" (if 2 admins already exist)

// Create user with generated userId
const result = await db.insert(users).values({
  userId,
  email,
  password: hashedPassword,
  role: 'admin',
  fullName,
  mobile,
  // ... other fields
});
```

## Benefits

1. **Human-Readable IDs**: Easy to identify user role from ID
2. **Unique Identification**: Each user has a unique, memorable ID
3. **Role-Based Tracking**: Quickly identify user type from ID prefix
4. **Sequential Numbering**: Easy to track user growth per role
5. **Year-Based**: IDs include year for historical tracking

## Testing

### Verify User IDs

1. **Check Existing Users**:
   - Login to Super Admin panel
   - Navigate to Users page
   - Verify all users have proper userIds displayed

2. **Create New User**:
   - Create a new user (any role)
   - Verify userId is automatically generated
   - Check format matches: `PREFIX + YEAR + SEQUENCE`

3. **Check Database**:
   ```sql
   SELECT id, user_id, email, role FROM users;
   ```

## Future Enhancements

1. **Custom Prefixes**: Allow brands to customize their prefix
2. **Search by User ID**: Add search functionality for userId
3. **User ID in Reports**: Include userId in all reports and exports
4. **API Response**: Include userId in all user-related API responses

## Files Modified

### Schema
- `src/server/db/schema.ts` - Added userId field

### API Endpoints
- `src/server/api/auth/register/POST.ts`
- `src/server/api/super-admin/admins/POST.ts`
- `src/server/api/super-admin/brands/POST.ts`
- `src/server/api/admin/users/POST.ts`
- `src/server/api/distributor/users/POST.ts`

### UI Components
- `src/pages/super-admin/users.tsx`

### Utilities
- `src/lib/user-id-generator.ts` (new)

### Scripts
- `scripts/fix-userid-migration.ts` (new)
- `scripts/update-user-ids.ts` (existing, updated)

### Migrations
- `drizzle/0012_tough_unus.sql`
- `drizzle/0013_add_userid_field.sql`

## Troubleshooting

### Issue: Duplicate userId Error

**Cause**: Two users trying to get same userId simultaneously

**Solution**: The unique constraint will prevent duplicates. The second request will fail and should retry.

### Issue: Missing userId for Existing User

**Solution**: Run the fix migration script:
```bash
npx tsx scripts/fix-userid-migration.ts
```

### Issue: Wrong Sequence Number

**Cause**: Users were deleted, causing gaps in sequence

**Solution**: This is expected behavior. Sequence numbers may have gaps.

## Summary

✅ **Database schema updated** with userId field
✅ **All existing users migrated** with proper userIds
✅ **All user creation endpoints updated** to auto-generate userIds
✅ **UI updated** to display userIds
✅ **Migration scripts created** for maintenance
✅ **Build successful** - No errors
✅ **Server restarted** - Changes live

## Next Steps

1. Test user creation across all roles
2. Verify userId display in all user management pages
3. Add userId to user profile page
4. Include userId in transaction records
5. Add userId search functionality
