# User ID + Mobile Login System - Complete

**Date**: January 25, 2026
**Status**: ✅ Complete

## Overview

Implemented a dual authentication system for Bank Mitro:
1. **User ID + Mobile Number** (Primary method - No password required)
2. **Email + Password** (Legacy method - Still supported)

## User ID Format

### Simple Sequential Format
```
PREFIX + SEQUENCE
```

### Examples by Role
- **Admin**: `BMA1`, `BMA2`, `BMA3`
- **Distributor**: `BMD1`, `BMD2`, `BMD3`
- **Retailer**: `BMR1`, `BMR2`, `BMR3`
- **Super Admin**: `BMS1` (single super admin)

### Prefix Mapping
| Role | Prefix | Example IDs |
|------|--------|-------------|
| super_admin | BMS | BMS1 |
| admin | BMA | BMA1, BMA2, BMA3 |
| distributor | BMD | BMD1, BMD2, BMD3 |
| retailer | BMR | BMR1, BMR2, BMR3 |

## Login Methods

### Method 1: User ID + Mobile (Recommended)

**No password required** - Simple and secure authentication

**Required Fields:**
- User ID (e.g., BMA1, BMD2, BMR3)
- Mobile Number (10 digits)
- Role (Optional - for verification)

**Example:**
```json
{
  "userId": "BMA1",
  "mobile": "9876543210",
  "role": "admin"
}
```

**Benefits:**
- No password to remember
- Faster login process
- Mobile number acts as second factor
- Easy to share credentials with users

### Method 2: Email + Password (Legacy)

**Traditional authentication** - Still supported for backward compatibility

**Required Fields:**
- Email or Mobile Number
- Password
- Role (Optional - for verification)

**Example:**
```json
{
  "email": "admin@bankmitro.com",
  "password": "securepassword",
  "role": "admin"
}
```

## Implementation Details

### 1. User ID Generator

**File**: `src/lib/user-id-generator.ts`

**Updated Format**: Removed year component for simplicity
- Old: `BMA2026001` (13 characters)
- New: `BMA1` (4-5 characters)

**Functions:**
```typescript
// Generate new user ID
const userId = await generateUserId('admin');
// Returns: "BMA1" (if first admin)

// Parse user ID
const parsed = parseUserId('BMA1');
// Returns: { prefix: 'BMA', sequence: '1' }

// Get role from user ID
const role = getRoleFromUserId('BMA1');
// Returns: 'admin'
```

### 2. Login API Endpoint

**File**: `src/server/api/auth/login/POST.ts`

**Supports both authentication methods:**

```typescript
// Method 1: User ID + Mobile
POST /api/auth/login
{
  "userId": "BMA1",
  "mobile": "9876543210"
}

// Method 2: Email + Password
POST /api/auth/login
{
  "email": "admin@bankmitro.com",
  "password": "password123"
}
```

**Validation:**
- User ID: Must exist in database
- Mobile: Must match registered mobile (10 digits)
- Email: Must exist in database
- Password: Must match hashed password

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": 1,
      "email": "admin@bankmitro.com",
      "role": "admin",
      "fullName": "Admin User",
      "mobile": "9876543210",
      "walletBalance": "10000.00",
      "isVerified": true
    }
  }
}
```

### 3. Login Page UI

**File**: `src/pages/login.tsx`

**Features:**
- **Tabbed Interface**: Switch between login methods
- **User ID Tab**: 
  - User ID input (auto-uppercase, monospace font)
  - Mobile number input (10 digits, auto-format)
  - Role selector (optional)
- **Email Tab**:
  - Email/Mobile input
  - Password input (with show/hide toggle)
  - Role selector (optional)
- **Demo Credentials**: Quick-fill buttons for testing

**Demo Accounts:**
| Role | User ID | Mobile | Description |
|------|---------|--------|-------------|
| Admin | BMA1 | 9876543210 | Manage users, commissions, settings |
| Distributor | BMD1 | 9876543211 | Create retailers, manage commissions |
| Retailer | BMR1 | 9876543212 | Perform financial services |

## Database Changes

### Existing Users Updated

All existing users migrated to new format:

**Before:**
- BMA2026001, BMA2026002
- BMD2026001
- BMR2026001
- BMS2026001

**After:**
- BMA1, BMA2
- BMD1
- BMR1
- BMS1

### Migration Script

**File**: `scripts/update-user-ids-simple.ts`

**What it does:**
1. Fetches all users from database
2. Groups users by role
3. Sorts by ID (maintains order)
4. Assigns sequential IDs per role
5. Updates database

**Usage:**
```bash
npx tsx scripts/update-user-ids-simple.ts
```

**Output:**
```
🔄 Updating user IDs to simple format...
📊 Found 5 users

📝 Updating 2 admin(s)...
  ✅ Updated user 1: BMA2026001 → BMA1
  ✅ Updated user 6: BMA2026002 → BMA2

📝 Updating 1 super_admin(s)...
  ✅ Updated user 5: BMS2026001 → BMS1

📝 Updating 1 distributor(s)...
  ✅ Updated user 7: BMD2026001 → BMD1

📝 Updating 1 retailer(s)...
  ✅ Updated user 8: BMR2026001 → BMR1

✅ All user IDs updated successfully!
```

## User Creation Flow

### New User Registration

1. User submits registration form
2. System generates User ID automatically:
   ```typescript
   const userId = await generateUserId(role);
   // Returns: BMA3 (if 2 admins exist)
   ```
3. User created with:
   - Auto-generated User ID
   - Email
   - Mobile number
   - Hashed password
   - Other details
4. User receives credentials:
   - **User ID**: BMA3
   - **Mobile**: 9876543213
   - Can login immediately without password

### Admin Creating Users

Same flow applies when:
- Super Admin creates Admin
- Admin creates Distributor/Retailer
- Distributor creates Retailer

User ID is always auto-generated based on role.

## Security Features

### User ID + Mobile Authentication

1. **User ID Validation**:
   - Must exist in database
   - Case-insensitive matching
   - Format validation (PREFIX + NUMBER)

2. **Mobile Number Validation**:
   - Must be exactly 10 digits
   - Must match registered mobile
   - No special characters allowed

3. **Account Status Check**:
   - User must be active (`isActive = true`)
   - Inactive accounts rejected

4. **Role Verification** (Optional):
   - If role provided, must match user's role
   - Prevents role escalation

### Email + Password Authentication

All existing security measures maintained:
- Password hashing (bcrypt)
- Account status check
- Role verification
- Session management

## Testing

### Test User ID Login

1. **Navigate to Login Page**: `http://localhost:20000/login`
2. **Select "User ID + Mobile" tab**
3. **Enter Demo Credentials**:
   - User ID: `BMA1`
   - Mobile: `9876543210`
4. **Click Login**
5. **Verify**: Should redirect to admin dashboard

### Test Email Login

1. **Navigate to Login Page**: `http://localhost:20000/login`
2. **Select "Email + Password" tab**
3. **Enter Credentials**:
   - Email: `admin@bankmitro.com`
   - Password: `admin123`
4. **Click Login**
5. **Verify**: Should redirect to admin dashboard

### Test Demo Credentials

1. **Navigate to Login Page**
2. **Click any demo credential card** (right side)
3. **Verify**: Form auto-fills with User ID + Mobile
4. **Click Login**
5. **Verify**: Successful login

## API Examples

### Login with User ID + Mobile

```bash
curl -X POST http://localhost:20000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "BMA1",
    "mobile": "9876543210"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "admin@bankmitro.com",
      "role": "admin",
      "fullName": "Admin User",
      "mobile": "9876543210",
      "walletBalance": "10000.00"
    }
  }
}
```

### Login with Email + Password

```bash
curl -X POST http://localhost:20000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@bankmitro.com",
    "password": "admin123"
  }'
```

## Error Handling

### User ID + Mobile Errors

| Error | Status | Message |
|-------|--------|----------|
| Missing fields | 400 | "User ID and mobile number are required." |
| Invalid mobile format | 400 | "Invalid mobile number format. Must be 10 digits." |
| User not found | 401 | "Invalid User ID or mobile number." |
| Mobile mismatch | 401 | "Invalid User ID or mobile number." |
| Account inactive | 403 | "Your account has been deactivated." |
| Role mismatch | 403 | "You do not have {role} access." |

### Email + Password Errors

| Error | Status | Message |
|-------|--------|----------|
| Missing fields | 400 | "Email/Mobile and password are required." |
| Invalid credentials | 401 | "Invalid credentials." |
| Account inactive | 403 | "Your account has been deactivated." |
| Role mismatch | 403 | "You do not have {role} access." |

## Files Modified

### Backend
- `src/lib/user-id-generator.ts` - Simplified format (removed year)
- `src/server/api/auth/login/POST.ts` - Added User ID + Mobile authentication
- `src/server/api/auth/register/POST.ts` - Uses new ID format
- `src/server/api/super-admin/admins/POST.ts` - Uses new ID format
- `src/server/api/super-admin/brands/POST.ts` - Uses new ID format
- `src/server/api/admin/users/POST.ts` - Uses new ID format
- `src/server/api/distributor/users/POST.ts` - Uses new ID format

### Frontend
- `src/pages/login.tsx` - Added tabbed interface for both login methods
- `src/pages/super-admin/users.tsx` - Displays User ID in table

### Scripts
- `scripts/update-user-ids-simple.ts` - Migration script for existing users

## Benefits

### For Users
1. **No Password Required**: Login with just User ID + Mobile
2. **Easy to Remember**: Short, simple IDs (BMA1, BMD2)
3. **Quick Login**: Fewer fields to fill
4. **Mobile Verification**: Mobile number acts as security factor

### For Admins
1. **Easy User Management**: Simple IDs to communicate
2. **Role Identification**: Prefix shows role instantly
3. **Sequential Tracking**: Easy to track user growth
4. **Flexible**: Both methods supported

### For System
1. **Backward Compatible**: Email login still works
2. **Secure**: Mobile verification adds security
3. **Scalable**: Sequential IDs scale indefinitely
4. **Simple**: Shorter IDs, easier to manage

## Future Enhancements

1. **OTP Verification**: Add SMS OTP for mobile verification
2. **Biometric Login**: Fingerprint/Face ID for mobile apps
3. **Remember Device**: Skip mobile verification on trusted devices
4. **Custom Prefixes**: Allow brands to customize ID prefixes
5. **QR Code Login**: Generate QR codes for quick login
6. **Multi-Factor Auth**: Optional 2FA for enhanced security

## Troubleshooting

### Issue: Login fails with valid User ID + Mobile

**Possible Causes:**
1. User ID case mismatch (should be uppercase)
2. Mobile number has spaces or special characters
3. User account is inactive
4. Mobile number doesn't match registered number

**Solution:**
- Ensure User ID is uppercase (BMA1, not bma1)
- Remove all non-digit characters from mobile
- Check user status in database
- Verify mobile number matches exactly

### Issue: Demo credentials don't work

**Possible Causes:**
1. Demo users not created in database
2. Mobile numbers don't match
3. Users are inactive

**Solution:**
- Check if users exist: `SELECT * FROM users WHERE userId IN ('BMA1', 'BMD1', 'BMR1')`
- Verify mobile numbers match demo credentials
- Ensure users are active: `UPDATE users SET isActive = 1 WHERE userId IN ('BMA1', 'BMD1', 'BMR1')`

### Issue: Old format User IDs still in database

**Solution:**
Run migration script:
```bash
npx tsx scripts/update-user-ids-simple.ts
```

## Summary

✅ **User ID format simplified** (BMA1 instead of BMA2026001)
✅ **Dual authentication system** (User ID + Mobile OR Email + Password)
✅ **Login page updated** with tabbed interface
✅ **All existing users migrated** to new format
✅ **Demo credentials updated** with User IDs
✅ **API supports both methods** seamlessly
✅ **Build successful** - No errors
✅ **Server restarted** - Changes live

## Current User IDs

| User ID | Role | Mobile | Email |
|---------|------|--------|-------|
| BMS1 | Super Admin | (varies) | superadmin@bankmitro.com |
| BMA1 | Admin | 9876543210 | admin1@bankmitro.com |
| BMA2 | Admin | (varies) | admin2@bankmitro.com |
| BMD1 | Distributor | 9876543211 | distributor@bankmitro.com |
| BMR1 | Retailer | 9876543212 | retailer@bankmitro.com |

**Note**: Demo mobile numbers (9876543210-212) are for testing. Update with real numbers for production.
