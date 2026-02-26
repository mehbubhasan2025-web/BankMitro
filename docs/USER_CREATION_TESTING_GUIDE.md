# User Creation Testing Guide

## Quick Start Testing

### Prerequisites
- Server running (`npm run dev`)
- Admin or Distributor account logged in
- Browser console open (F12) to see logs

---

## Test 1: Admin Creates Distributor

### Steps:
1. Login as **Admin**
2. Navigate to `/admin/users`
3. Click **"Add User"** button
4. Fill in the form:
   ```
   Full Name: Test Distributor
   Mobile: 9876543210
   Email: testdist@example.com
   Password: test123
   Role: Distributor
   Business Name: Test Distribution Co.
   Wallet Balance: 50000
   ```
5. Click **"Create User"**

### Expected Results:
- ✅ Green toast: "User created successfully!"
- ✅ Dialog closes automatically
- ✅ User appears in the table immediately
- ✅ Wallet balance shows ₹50,000.00
- ✅ Role badge shows "Distributor"
- ✅ Status shows "Active" (green badge)
- ✅ Stats cards update (Total Users +1)

### Console Logs:
```
User created by admin: {
  adminId: 1,
  newUserId: 123,
  role: "distributor",
  walletBalance: "50000.00"
}
```

---

## Test 2: Admin Creates Retailer

### Steps:
1. Still logged in as **Admin**
2. Click **"Add User"** again
3. Fill in the form:
   ```
   Full Name: Test Retailer
   Mobile: 9123456789
   Email: testretail@example.com
   Password: test123
   Role: Retailer
   Business Name: Test Shop
   Wallet Balance: 10000
   ```
4. Click **"Create User"**

### Expected Results:
- ✅ Green toast: "User created successfully!"
- ✅ User appears in table with ₹10,000.00 balance
- ✅ Role badge shows "Retailer"
- ✅ Total Users stat increases

---

## Test 3: Distributor Creates Retailer

### Steps:
1. Logout from Admin
2. Login as **Distributor** (use the one created in Test 1)
   - Email: testdist@example.com
   - Password: test123
3. Navigate to `/admin/users`
4. Click **"Add User"**
5. Fill in the form:
   ```
   Full Name: Retailer By Dist
   Mobile: 9234567890
   Email: retailer2@example.com
   Password: test123
   Role: Retailer (only option available)
   Business Name: Retailer Shop 2
   Wallet Balance: 5000
   ```
6. Click **"Create User"**

### Expected Results:
- ✅ Green toast: "User created successfully!"
- ✅ User appears in table
- ✅ Wallet balance shows ₹5,000.00
- ✅ Role is forced to "Retailer" (distributor can't create distributors)
- ✅ User's parentId = distributor's ID

---

## Test 4: Validation Errors

### Test 4a: Invalid Email
1. Click **"Add User"**
2. Enter email: `not-an-email`
3. Fill other required fields
4. Click **"Create User"**

**Expected:** Red toast: "Invalid email format"

### Test 4b: Invalid Mobile
1. Enter mobile: `1234567890` (starts with 1)
2. Fill other required fields
3. Click **"Create User"**

**Expected:** Red toast: "Invalid mobile number. Must be 10 digits starting with 6-9"

### Test 4c: Short Password
1. Enter password: `123` (less than 6 characters)
2. Fill other required fields
3. Click **"Create User"**

**Expected:** Red toast: "Password must be at least 6 characters long"

### Test 4d: Missing Required Fields
1. Leave Full Name empty
2. Click **"Create User"**

**Expected:** Red toast: "Please fill in all required fields"

### Test 4e: Duplicate Email
1. Try to create user with email: `testdist@example.com` (already exists)
2. Fill other fields
3. Click **"Create User"**

**Expected:** Red toast: "User with this email already exists."

### Test 4f: Duplicate Mobile
1. Try to create user with mobile: `9876543210` (already exists)
2. Fill other fields
3. Click **"Create User"**

**Expected:** Red toast: "User with this mobile number already exists."

---

## Test 5: Search and Filter

### Test 5a: Search by Name
1. In the search box, type: `Test Distributor`
2. **Expected:** Only "Test Distributor" appears in table

### Test 5b: Search by Email
1. In the search box, type: `testretail`
2. **Expected:** Only users with "testretail" in email appear

### Test 5c: Search by Mobile
1. In the search box, type: `9123`
2. **Expected:** Users with mobile containing "9123" appear

### Test 5d: Filter by Role
1. Select **"Distributor"** from Role filter
2. **Expected:** Only distributors appear
3. Select **"Retailer"** from Role filter
4. **Expected:** Only retailers appear
5. Select **"All Roles"**
6. **Expected:** All users appear

---

## Test 6: Wallet Balance Display

### Test 6a: Zero Balance
1. Create user with Wallet Balance: `0`
2. **Expected:** Shows ₹0.00 in table

### Test 6b: Large Balance
1. Create user with Wallet Balance: `1000000`
2. **Expected:** Shows ₹10,00,000.00 (Indian number format)

### Test 6c: Decimal Balance
1. Create user with Wallet Balance: `1234.56`
2. **Expected:** Shows ₹1,234.56

---

## Test 7: Statistics Dashboard

### Before Creating Users:
- Total Users: 0
- Active Users: 0
- Pending KYC: 0

### After Creating 3 Users:
- Total Users: 3
- Active Users: 3 (all new users are active by default)
- Pending KYC: 3 (all new users have isVerified = false)

### Verify:
1. Stats update immediately after user creation
2. No page refresh needed
3. Stats are calculated from real data

---

## Test 8: Loading States

### Test 8a: Page Load
1. Navigate to `/admin/users`
2. **Expected:** "Loading users..." message appears briefly
3. **Expected:** Table loads with real data

### Test 8b: User Creation
1. Click **"Create User"** button
2. **Expected:** Button text changes to "Creating..."
3. **Expected:** Button is disabled during submission
4. **Expected:** Cancel button is also disabled
5. **Expected:** After success, button returns to "Create User"

---

## Test 9: Empty States

### Test 9a: No Users Exist
1. Login as new admin with no users
2. Navigate to `/admin/users`
3. **Expected:** 
   - Empty state icon (Users icon)
   - Message: "No users found"
   - Subtitle: "Create your first user to get started"

### Test 9b: No Search Results
1. Search for non-existent user: `xyz123`
2. **Expected:**
   - Empty state icon
   - Message: "No users found"
   - Subtitle: "Try adjusting your search or filters"

---

## Test 10: Form Reset

### Steps:
1. Click **"Add User"**
2. Fill in all fields
3. Click **"Create User"** (successful creation)
4. Click **"Add User"** again

### Expected:
- ✅ All form fields are empty
- ✅ Role is reset to default (distributor for admin, retailer for distributor)
- ✅ Wallet Balance is reset to 0
- ✅ No previous data remains

---

## Test 11: Role-Based Access

### Test 11a: Admin Role Options
1. Login as **Admin**
2. Click **"Add User"**
3. Check Role dropdown

**Expected:** Two options:
- Distributor
- Retailer

### Test 11b: Distributor Role Options
1. Login as **Distributor**
2. Click **"Add User"**
3. Check Role dropdown

**Expected:** One option only:
- Retailer

### Test 11c: Retailer Access
1. Login as **Retailer**
2. Try to navigate to `/admin/users`

**Expected:** Access denied or redirected (retailer can't create users)

---

## Test 12: Data Persistence

### Steps:
1. Create a user
2. Refresh the page (F5)
3. Navigate away and come back
4. Logout and login again

### Expected:
- ✅ User still appears in table
- ✅ Wallet balance persists
- ✅ All user details remain unchanged
- ✅ Stats are recalculated correctly

---

## Test 13: Network Error Handling

### Test 13a: Server Down
1. Stop the server
2. Try to create a user

**Expected:** Red toast: "Failed to create user"

### Test 13b: Invalid Token
1. Clear localStorage token
2. Try to create a user

**Expected:** Red toast: "Unauthorized" or redirect to login

---

## Test 14: Browser Console Verification

### Check Console Logs:

**On Page Load:**
```
GET /api/admin/users 200 OK
```

**On User Creation:**
```
POST /api/admin/users 201 Created
User created by admin: { adminId: 1, newUserId: 123, ... }
```

**On Error:**
```
POST /api/admin/users 409 Conflict
Error creating user: User with this email already exists.
```

---

## Test 15: Mobile Responsiveness

### Test on Mobile/Narrow Screen:
1. Resize browser to mobile width (< 768px)
2. **Expected:**
   - Stats cards stack vertically
   - Search and filters stack vertically
   - Table scrolls horizontally if needed
   - Dialog is scrollable
   - All buttons remain accessible

---

## Common Issues & Solutions

### Issue 1: "Failed to load users"
**Solution:** Check if server is running and token is valid

### Issue 2: "Unauthorized" error
**Solution:** Login again to refresh token

### Issue 3: User created but not appearing
**Solution:** Check browser console for errors, verify API response

### Issue 4: Wallet balance shows 0 instead of entered amount
**Solution:** This was the bug we fixed! Should work now.

### Issue 5: Can't create distributor as distributor
**Solution:** This is correct behavior - distributors can only create retailers

---

## Database Verification

After creating users, verify in database:

```sql
-- Check created users
SELECT id, email, full_name, role, wallet_balance, parent_id, brand_id, is_active
FROM users
WHERE email LIKE 'test%';

-- Expected results:
-- testdist@example.com: role=distributor, wallet_balance=50000.00, parent_id=1 (admin)
-- testretail@example.com: role=retailer, wallet_balance=10000.00, parent_id=1 (admin)
-- retailer2@example.com: role=retailer, wallet_balance=5000.00, parent_id=123 (distributor)
```

---

## Success Criteria

✅ All 15 tests pass
✅ Toast notifications work correctly
✅ Users appear in table immediately after creation
✅ Wallet balance is set correctly
✅ Validation prevents invalid data
✅ Search and filters work
✅ Stats update in real-time
✅ Role-based permissions enforced
✅ Data persists across page refreshes
✅ Mobile responsive

---

## Performance Benchmarks

- Page load: < 1 second
- User creation: < 2 seconds
- Search/filter: Instant (client-side)
- Stats calculation: Instant (client-side)

---

## Next Steps After Testing

1. ✅ Verify all tests pass
2. ✅ Check database for correct data
3. ✅ Test with multiple admins/distributors
4. ✅ Test edge cases (special characters, long names, etc.)
5. ✅ Monitor server logs for errors
6. ✅ Get user feedback
7. ✅ Plan future enhancements (edit/delete users)
