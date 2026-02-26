# Console Error Diagnosis - 401 & 500 Errors
## Troubleshooting Guide for Browser Console Errors

---

## 🔍 Quick Diagnosis

### Step 1: Open Browser Console

**Press F12** or **Right-click → Inspect → Console Tab**

### Step 2: Check Network Tab

**Click Network Tab** → Look for **red entries** (failed requests)

### Step 3: Identify Error Type

**401 Unauthorized** = Authentication issue (need to login)  
**500 Internal Server Error** = Server problem (likely port 25002 issue)

---

## 🔧 Quick Fixes

### For 401 Errors (Most Common)

**Your session expired. Simply:**

1. Click **Logout** (top-right profile icon)
2. **Login again** with your credentials
3. Errors should disappear

**Why this happens**: JWT tokens expire after 24 hours (security feature)

---

### For 500 Errors on AEPS/DMT/BBPS

**These are EXPECTED** until port 25002 is opened.

**Affected features**:
- ❌ BBPS bill payments
- ❌ AEPS transactions
- ❌ DMT transfers
- ❌ Merchant onboarding

**Still working**:
- ✅ User management
- ✅ Wallet operations
- ✅ Commission packages
- ✅ Brand settings
- ✅ Domain configuration

**Solution**: See `AIRO_PLATFORM_PORT_RESTRICTION.md`

---

## 📊 Detailed Error Analysis

### 401 Unauthorized Errors

**What it means**:
- Your authentication token is missing, invalid, or expired
- You need to login again

**Common causes**:
1. **Token expired** (after 24 hours)
2. **Logged out** in another tab
3. **Browser cache cleared**
4. **Session deleted** from database

**How to fix**:
```
1. Logout completely
2. Clear browser cache (Ctrl+Shift+Delete)
3. Login again
4. Test the page again
```

**Check if token exists**:
```javascript
// Open Console (F12) and run:
localStorage.getItem('authToken')
// Should return a long string starting with "eyJ"
```

---

### 500 Internal Server Errors

**What it means**:
- Something went wrong on the server
- Could be database error, API error, or configuration issue

**Common causes**:

#### Cause 1: Eko API Connection (Port 25002 Blocked)

**Symptoms**:
- Errors on BBPS page
- Errors on AEPS page
- Errors on DMT page
- "EACCES" in server logs

**Solution**: This is a known issue. See `AIRO_PLATFORM_PORT_RESTRICTION.md`

#### Cause 2: Database Error

**Symptoms**:
- Errors on user management
- Errors on wallet operations
- "Database connection failed" in logs

**Solution**: Contact support

#### Cause 3: Missing Environment Variable

**Symptoms**:
- Errors immediately after deployment
- "undefined" in error messages

**Solution**: Check secrets configuration

---

## 🧪 Diagnostic Commands

### Check Authentication Status

**Open Browser Console (F12)** and run:

```javascript
// 1. Check if token exists
const token = localStorage.getItem('authToken');
console.log('Token exists:', !!token);
console.log('Token preview:', token?.substring(0, 20) + '...');

// 2. Verify token is valid
fetch('/api/auth/verify', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(r => r.json())
.then(data => {
  console.log('Auth Status:', data);
  if (data.success) {
    console.log('✅ Logged in as:', data.user.fullName);
    console.log('✅ Role:', data.user.role);
  } else {
    console.log('❌ Not authenticated:', data.error);
  }
})
.catch(err => console.error('❌ Verification failed:', err));
```

**Expected output if logged in**:
```
Token exists: true
Token preview: eyJhbGciOiJIUzI1NiIs...
✅ Logged in as: John Doe
✅ Role: admin
```

**Expected output if NOT logged in**:
```
Token exists: false
❌ Not authenticated: No token provided
```

---

### Identify Failing Endpoint

**Network Tab Method**:

1. Open **DevTools** (F12)
2. Click **Network** tab
3. Refresh the page
4. Look for **red entries** (failed requests)
5. Click on failed request
6. Check **Request URL** and **Status Code**

**Common failing endpoints**:

| Endpoint | Status | Cause | Solution |
|----------|--------|-------|----------|
| `/api/auth/verify` | 401 | Token expired | Logout & login |
| `/api/bbps/billers` | 500 | Port 25002 blocked | See docs |
| `/api/eko/onboarding-status` | 500 | Port 25002 blocked | See docs |
| `/api/admin/users` | 401 | Not admin | Login as admin |
| `/api/super-admin/*` | 401 | Not super admin | Use super admin portal |

---

## 🔧 Step-by-Step Fixes

### Fix 1: Refresh Your Session (For 401 Errors)

**Step 1: Logout**
```
1. Click profile icon (top-right)
2. Click "Logout"
3. Wait for redirect to login page
```

**Step 2: Clear Cache (Optional but Recommended)**
```
1. Press Ctrl+Shift+Delete (Windows/Linux)
2. Or Cmd+Shift+Delete (Mac)
3. Select "Cached images and files"
4. Click "Clear data"
```

**Step 3: Login Again**
```
1. Enter your User ID or Mobile
2. Enter your password
3. Click "Login"
4. Wait for dashboard to load
```

**Step 4: Verify**
```
1. Navigate to the page that had errors
2. Open Console (F12)
3. Check if 401 errors are gone
4. If still present, repeat steps above
```

---

### Fix 2: Ignore Eko API Errors (For 500 Errors)

**If errors are on these pages**:
- AEPS
- DMT
- BBPS
- Merchant Onboarding

**And logs show**:
```
EACCES: connect to 52.172.133.9:25002
```

**Then**:
1. ✅ This is **expected** (port 25002 blocked)
2. ✅ Your code is **correct**
3. ✅ Eko confirmed IP whitelisting
4. ❌ Airo platform blocks the port

**Action**: See `AIRO_PLATFORM_PORT_RESTRICTION.md` for solutions

**Meanwhile**: Use other features (user management, wallet, commission, etc.)

---

### Fix 3: Hard Refresh (For Cached Errors)

**If errors persist after login**:

**Windows/Linux**:
```
Ctrl + Shift + R
```

**Mac**:
```
Cmd + Shift + R
```

**Or**:
```
1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"
```

---

## 📊 Error Patterns

### Pattern 1: 401 on Every Page

**Symptoms**:
- Every API call returns 401
- Happens immediately after page load
- Persists after refresh

**Diagnosis**: Token not stored or invalid

**Fix**:
1. Open Console: `localStorage.clear()`
2. Refresh page
3. Login again

---

### Pattern 2: 500 Only on Eko Pages

**Symptoms**:
- 500 errors on AEPS/DMT/BBPS
- Other pages work fine
- Logs show "EACCES" and "port 25002"

**Diagnosis**: Port 25002 blocked (known issue)

**Fix**: See `AIRO_PLATFORM_PORT_RESTRICTION.md`

---

### Pattern 3: 401 After 24 Hours

**Symptoms**:
- Was working fine yesterday
- Now getting 401 errors
- Happens exactly 24 hours after login

**Diagnosis**: JWT token expired (by design)

**Fix**: Logout and login again (normal behavior)

---

## ✅ Verification Checklist

### After Fixing 401 Errors

- [ ] Logged out completely
- [ ] Cleared browser cache
- [ ] Logged in again
- [ ] Token exists in localStorage
- [ ] `/api/auth/verify` returns success
- [ ] Can navigate to protected pages
- [ ] No more 401 errors in console

### After Addressing 500 Errors

- [ ] Identified which endpoint is failing
- [ ] Checked if it's an Eko endpoint
- [ ] If Eko: Confirmed port 25002 issue
- [ ] If not Eko: Checked server logs
- [ ] Contacted appropriate support
- [ ] Using working features meanwhile

---

## 📞 When to Get Help

### Self-Service (Try First)

✅ **401 errors** → Logout and login  
✅ **500 on Eko pages** → Known issue, see docs  
✅ **Cached errors** → Hard refresh

### Need Support (If Above Doesn't Work)

❌ **401 persists after login** → Authentication system issue  
❌ **500 on user management** → Database issue  
❌ **500 on wallet** → Database issue  
❌ **Errors on all pages** → Server configuration issue

### Information to Provide

**When asking for help, include**:

1. **Page URL**: Which page shows the error
2. **Action**: What you were trying to do
3. **Error code**: 401 or 500
4. **Endpoint**: From Network tab (e.g., `/api/admin/users`)
5. **Role**: Super Admin, Admin, Distributor, or Retailer
6. **Logged in**: Yes or No
7. **Console output**: Copy/paste error messages
8. **Network details**: Screenshot of failed request

---

## 💡 Pro Tips

### Prevent 401 Errors

1. **Don't keep tabs open for 24+ hours** → Token expires
2. **Logout before closing browser** → Clean session
3. **Use one tab at a time** → Avoid conflicts

### Work Around 500 Errors

1. **Use features that don't need Eko** → User management, wallet, commission
2. **Prepare data for later** → Set up users, packages, brands
3. **Test UI/UX** → Everything except Eko transactions

### Debug Like a Pro

1. **Always check Network tab first** → See exact failing endpoint
2. **Copy error messages** → For accurate troubleshooting
3. **Check server logs** → More detailed error info
4. **Test in incognito** → Rule out cache issues

---

## 📚 Related Documentation

- **`AIRO_PLATFORM_PORT_RESTRICTION.md`** - Port 25002 issue and solutions
- **`QUICK_FIX_SUMMARY.md`** - Quick reference for common issues
- **`MERCHANT_ONBOARDING_TROUBLESHOOTING.md`** - Eko API troubleshooting
- **`JWT_CONFIGURATION_GUIDE.md`** - Authentication system details

---

**Last Updated**: January 30, 2026  
**Status**: Diagnostic guide for console errors  
**Next**: User to try fixes and report results
