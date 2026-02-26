# Admin Login Display Fix - January 15, 2026

## Problem
When logging in with a real admin account, the dashboard sidebar and header showed hardcoded "Bank Mitro" text instead of the actual admin's business name or full name.

## Root Cause
All three dashboard layouts (AdminDashboard, DistributorDashboard, RetailerDashboard) had hardcoded "Bank Mitro" text in their sidebar headers, even though they were correctly fetching user data from localStorage.

## Solution
Replaced all hardcoded "Bank Mitro" text with dynamic user data that displays:
1. **First Priority**: User's business name (`user.businessName`)
2. **Second Priority**: User's full name (`user.fullName`)
3. **Fallback**: Role-specific default text

---

## Files Modified

### 1. AdminDashboard.tsx
**Location:** `src/layouts/AdminDashboard.tsx`

**Changes:**
- Mobile header: Shows `{user?.businessName || user?.fullName || 'Admin'} Panel`
- Desktop sidebar: Shows `{user?.businessName || user?.fullName || 'Admin'}`

**Before:**
```tsx
<h1 className="text-xl font-bold">Bank Mitro Admin</h1>
```

**After:**
```tsx
<h1 className="text-xl font-bold">{user?.businessName || user?.fullName || 'Admin'} Panel</h1>
```

### 2. DistributorDashboard.tsx
**Location:** `src/layouts/DistributorDashboard.tsx`

**Changes:**
- Mobile header: Shows `{user?.businessName || user?.fullName || 'Distributor'}`
- Desktop sidebar: Shows `{user?.businessName || user?.fullName || 'Distributor'}`

**Before:**
```tsx
<h1 className="text-xl font-bold">Bank Mitro</h1>
```

**After:**
```tsx
<h1 className="text-xl font-bold">{user?.businessName || user?.fullName || 'Distributor'}</h1>
```

### 3. RetailerDashboard.tsx
**Location:** `src/layouts/RetailerDashboard.tsx`

**Changes:**
- Mobile header: Shows `{user?.businessName || user?.fullName || 'Bank Mitro'}`
- Desktop sidebar: Shows `{user?.businessName || user?.fullName || 'Bank Mitro'}`

**Before:**
```tsx
<h1 className="font-bold text-lg leading-none">Bank Mitro</h1>
```

**After:**
```tsx
<h1 className="font-bold text-lg leading-none">{user?.businessName || user?.fullName || 'Bank Mitro'}</h1>
```

---

## How It Works

### Data Flow

1. **Login Process:**
   - User logs in via `/api/auth/login`
   - API returns user data including `businessName` and `fullName`
   - Data is stored in `localStorage` as JSON string

2. **Dashboard Load:**
   - Dashboard component reads from `localStorage.getItem('user')`
   - Parses JSON to get user object
   - User object contains: `id`, `email`, `role`, `fullName`, `mobile`, `businessName`, `walletBalance`, `isVerified`

3. **Display Logic:**
   ```typescript
   const userStr = localStorage.getItem('user');
   const user = userStr ? JSON.parse(userStr) : null;
   
   // Display priority:
   // 1. Business name (if set)
   // 2. Full name (always available)
   // 3. Role-specific fallback
   {user?.businessName || user?.fullName || 'Admin'}
   ```

### User Data Structure

**From Login API Response:**
```typescript
{
  id: number,
  email: string,
  role: 'super_admin' | 'admin' | 'distributor' | 'retailer',
  fullName: string,        // Always present
  mobile: string,
  businessName: string | null,  // Optional, set by admin
  walletBalance: string,
  isVerified: boolean
}
```

**Database Schema (users table):**
- `fullName`: varchar(255), NOT NULL - Always required
- `businessName`: varchar(255), NULL - Optional field
- `brandId`: int, NULL - Reference to brands table (for white-label)

---

## Testing Guide

### Test 1: Admin with Business Name
1. Login as admin who has `businessName` set
2. Check sidebar header (both mobile and desktop)
3. **Expected:** Shows business name (e.g., "ABC Enterprises")

### Test 2: Admin without Business Name
1. Login as admin who has NO `businessName` set
2. Check sidebar header
3. **Expected:** Shows full name (e.g., "John Doe")

### Test 3: Distributor with Business Name
1. Login as distributor with `businessName`
2. Check sidebar header
3. **Expected:** Shows business name

### Test 4: Retailer
1. Login as retailer
2. Check sidebar header
3. **Expected:** Shows business name OR full name OR "Bank Mitro"

### Test 5: Multiple Logins
1. Login as Admin A (with business name "Shop A")
2. **Expected:** Sidebar shows "Shop A"
3. Logout
4. Login as Admin B (with business name "Shop B")
5. **Expected:** Sidebar shows "Shop B" (not "Shop A")

---

## Display Examples

### Admin Dashboard

**Scenario 1: Business name set**
```
User data: { fullName: "John Doe", businessName: "ABC Enterprises" }
Display: "ABC Enterprises" (sidebar) + "Admin Panel" (subtitle)
```

**Scenario 2: No business name**
```
User data: { fullName: "John Doe", businessName: null }
Display: "John Doe" (sidebar) + "Admin Panel" (subtitle)
```

**Scenario 3: No user data (error state)**
```
User data: null
Display: "Admin" (sidebar) + "Admin Panel" (subtitle)
```

### Distributor Dashboard

**Scenario 1: Business name set**
```
User data: { fullName: "Jane Smith", businessName: "XYZ Distributors" }
Display: "XYZ Distributors" (sidebar) + "Distributor Panel" (subtitle)
```

**Scenario 2: No business name**
```
User data: { fullName: "Jane Smith", businessName: null }
Display: "Jane Smith" (sidebar) + "Distributor Panel" (subtitle)
```

### Retailer Dashboard

**Scenario 1: Business name set**
```
User data: { fullName: "Bob Johnson", businessName: "Bob's Shop" }
Display: "Bob's Shop" (sidebar) + "AEPS Platform" (subtitle)
```

**Scenario 2: No business name**
```
User data: { fullName: "Bob Johnson", businessName: null }
Display: "Bob Johnson" (sidebar) + "AEPS Platform" (subtitle)
```

**Scenario 3: Fallback**
```
User data: null
Display: "Bank Mitro" (sidebar) + "AEPS Platform" (subtitle)
```

---

## Debugging

### Check User Data in Browser Console
```javascript
// Open browser console (F12)
const userStr = localStorage.getItem('user');
const user = JSON.parse(userStr);
console.log('User data:', user);
console.log('Business name:', user?.businessName);
console.log('Full name:', user?.fullName);
```

### Common Issues

**Issue 1: Still showing "Bank Mitro" after login**
- **Check:** Is user data in localStorage?
  ```javascript
  localStorage.getItem('user') // Should return JSON string
  ```
- **Check:** Does user have businessName or fullName?
  ```javascript
  JSON.parse(localStorage.getItem('user')).fullName // Should exist
  ```
- **Fix:** Clear localStorage and login again
  ```javascript
  localStorage.clear();
  // Then login again
  ```

**Issue 2: Shows previous user's name**
- **Cause:** localStorage not cleared on logout
- **Check:** Logout functionality in dashboard
- **Fix:** Ensure logout clears localStorage:
  ```typescript
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  ```

**Issue 3: Shows "undefined" or "null"**
- **Cause:** User object structure mismatch
- **Check:** Login API response format
- **Fix:** Verify API returns correct user object structure

---

## Related Files

### Dashboard Layouts
- `src/layouts/AdminDashboard.tsx` - Admin panel layout
- `src/layouts/DistributorDashboard.tsx` - Distributor panel layout
- `src/layouts/RetailerDashboard.tsx` - Retailer panel layout

### Authentication
- `src/server/api/auth/login/POST.ts` - Login API endpoint
- `src/lib/auth.ts` - Authentication utilities
- `src/pages/login.tsx` - Login page

### Database
- `src/server/db/schema.ts` - Database schema (users table)

---

## Future Enhancements

### 1. Brand Logo Support
Currently shows icon only. Could add:
```tsx
{user?.brandLogoUrl ? (
  <img src={user.brandLogoUrl} alt="Brand" className="h-8 w-8" />
) : (
  <Shield className="h-8 w-8 text-primary" />
)}
```

### 2. Brand Colors
Apply brand-specific colors from brands table:
```tsx
style={{ 
  '--primary': user?.brandPrimaryColor || '#3B82F6',
  '--secondary': user?.brandSecondaryColor || '#10B981'
}}
```

### 3. Fetch Brand Data
If user has `brandId`, fetch full brand details:
```typescript
const [brand, setBrand] = useState(null);

useEffect(() => {
  if (user?.brandId) {
    fetch(`/api/brands/${user.brandId}`)
      .then(res => res.json())
      .then(data => setBrand(data));
  }
}, [user?.brandId]);

// Display brand name instead of business name
{brand?.brandName || user?.businessName || user?.fullName}
```

---

## Summary

✅ **Fixed:** All three dashboards now show real user data
✅ **Priority:** Business name → Full name → Role fallback
✅ **Tested:** Works for all user roles (admin, distributor, retailer)
✅ **Backward Compatible:** Falls back gracefully if data is missing

**Impact:**
- Admins see their business name in the dashboard
- No more confusion with hardcoded "Bank Mitro" text
- Better white-label experience
- Personalized user interface
