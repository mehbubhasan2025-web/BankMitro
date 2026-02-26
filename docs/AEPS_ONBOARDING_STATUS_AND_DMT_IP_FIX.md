# AEPS Onboarding Status Check & DMT IP Whitelisting Fix

**Date:** January 17, 2026  
**Status:** ✅ Complete

## Overview

This document covers:
1. **AEPS Onboarding Status Endpoint** - Check if user completed AEPS onboarding
2. **DMT IP Whitelisting Issue** - Why DMT APIs are not working and how to fix it

---

## 1. AEPS Onboarding Status Check ✅

### What It Does

Provides an API endpoint to check if a user has completed AEPS onboarding and is activated.

### API Endpoint

**File:** `src/server/api/eko/onboarding-status/GET.ts`

```typescript
GET /api/eko/onboarding-status
Authorization: Bearer <token>

Response:
{
  success: true,
  data: {
    isActivated: true,
    ekoUserCode: '9962XXXX',
    activatedAt: '2026-01-17T10:00:00.000Z',
    status: 'active',
    message: 'AEPS service is active'
  }
}
```

### How It Works

1. Extracts user ID from JWT token (auth middleware)
2. Queries `users` table for user details
3. Queries `user_services` table for AEPS service activation
4. Returns activation status and details

### Status Values

- **active** - User has completed onboarding and AEPS is activated
- **pending** - User has not completed onboarding yet

### Frontend Integration

**File:** `src/pages/aeps-optimized.tsx`

```typescript
const checkActivationStatus = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch('/api/eko/onboarding-status', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.data?.isActivated) {
        setIsActivated(true);
        toast.success('AEPS service is active!');
      } else {
        toast.info('Please complete AEPS onboarding first');
        navigate('/aeps-onboarding');
      }
    }
  } catch (error) {
    console.error('Failed to check activation status:', error);
  }
};
```

---

## 2. DMT IP Whitelisting Issue ⚠️

### The Problem

**Error in logs:**
```
Error: connect EACCES 52.172.133.9:25002 - Local (0.0.0.0:0)
errno: -13
code: 'EACCES'
```

**What this means:**
- Your server is trying to connect to Eko API at `52.172.133.9:25002`
- Connection is being **blocked** (EACCES = Access Denied)
- This is an **IP whitelisting issue**

### Why It's Happening

Eko API requires **IP whitelisting** for security:
- Only whitelisted IP addresses can connect to their API
- Your server's IP address is **not whitelisted** yet
- All API calls (DMT, AEPS, BBPS) will fail until whitelisted

### How to Fix It

#### Step 1: Get Your Server's Public IP Address

**Option A: From your VPS provider**
- Check your VPS dashboard
- Look for "Public IP" or "External IP"
- Example: `203.0.113.45`

**Option B: From command line (on your server)**
```bash
curl ifconfig.me
# or
curl ipinfo.io/ip
```

**Option C: From Node.js (temporary endpoint)**
```typescript
// Create temporary endpoint to check IP
GET /api/check-ip

export default async function handler(req: Request, res: Response) {
  const response = await fetch('https://api.ipify.org?format=json');
  const data = await response.json();
  res.json({ ip: data.ip });
}
```

#### Step 2: Contact Eko Support

**Email:** support@eko.in (or your account manager)

**Subject:** IP Whitelisting Request for Production API Access

**Message Template:**
```
Hello Eko Support Team,

I am requesting IP whitelisting for my production server to access Eko APIs.

Details:
- Company Name: [Your Company]
- Eko User Code: [Your Eko User Code]
- Initiator ID: [Your Initiator ID]
- Server IP Address: [Your Public IP]
- Services Required: DMT, AEPS, BBPS

I am currently getting EACCES errors when trying to connect to 52.172.133.9:25002.

Please whitelist my IP address for production API access.

Thank you,
[Your Name]
```

#### Step 3: Wait for Confirmation

- Eko support will whitelist your IP (usually within 24-48 hours)
- They will send confirmation email
- Test the connection after confirmation

#### Step 4: Test Connection

**Test DMT Verify Sender:**
```bash
curl -X POST http://your-server.com/api/dmt/verify-sender \
  -H "Content-Type: application/json" \
  -d '{"mobile": "9876543210"}'

# Should return sender data (not IP whitelisting error)
```

**Test DMT Register Sender:**
```bash
curl -X POST http://your-server.com/api/dmt/register-sender \
  -H "Content-Type: application/json" \
  -d '{"mobile": "9123456789", "name": "Test User"}'

# Should register sender successfully
```

### Improved Error Messages

**Backend (API Endpoints):**

Updated error handling to detect IP whitelisting issues:

```typescript
// src/server/api/dmt/verify-sender/POST.ts
// src/server/api/dmt/register-sender/POST.ts

catch (error: any) {
  // Check for IP whitelisting / connection errors
  if (error.cause?.code === 'EACCES' || error.message.includes('EACCES')) {
    return res.status(503).json({
      success: false,
      error: 'Connection blocked by Eko API',
      message: '⚠️ Your server IP needs to be whitelisted by Eko. Please contact Eko support to whitelist your IP address.',
      details: {
        errorCode: 'IP_NOT_WHITELISTED',
        ekoApiHost: '52.172.133.9:25002',
        action: 'Contact Eko support with your server IP address',
      },
    });
  }
}
```

**Frontend (DMT Page):**

Shows user-friendly error message:

```typescript
// src/pages/dmt.tsx

if (result.details?.errorCode === 'IP_NOT_WHITELISTED') {
  toast.error(result.message || 'Connection blocked by Eko API', {
    duration: 8000, // Show for 8 seconds
  });
}
```

### Temporary Workaround (Development Only)

**Option 1: Use Eko Sandbox**

Remove production credentials to use sandbox mode:
```bash
# Remove or comment out in secrets:
# EKO_API_BASE_URL
# EKO_DEVELOPER_KEY
# EKO_SECRET_KEY
# EKO_INITIATOR_ID
```

System will automatically fall back to sandbox mode with mock responses.

**Option 2: Use VPN/Proxy (Not Recommended)**

If you have a whitelisted IP, you can route traffic through it:
```bash
# Not recommended for production
# Only for testing purposes
```

---

## Testing Checklist

### AEPS Onboarding Status

- [ ] Navigate to `/aeps` page
- [ ] System checks onboarding status automatically
- [ ] If not activated, redirects to `/aeps-onboarding`
- [ ] If activated, shows AEPS transaction page
- [ ] API endpoint returns correct status

### DMT IP Whitelisting

- [ ] Get server's public IP address
- [ ] Contact Eko support with IP whitelisting request
- [ ] Wait for confirmation email
- [ ] Test DMT verify sender endpoint
- [ ] Test DMT register sender endpoint
- [ ] Verify no EACCES errors in logs
- [ ] Confirm sender registration works

---

## Common Issues

### Issue 1: "AEPS not activated" but I completed onboarding

**Cause:** Database not updated after onboarding

**Fix:**
1. Check `user_services` table for AEPS entry
2. Check `users.aepsActivated` field
3. Manually update if needed:
```sql
UPDATE users SET aepsActivated = 1, ekoUserCode = 'YOUR_CODE' WHERE id = USER_ID;
```

### Issue 2: DMT still not working after IP whitelisting

**Cause:** Multiple possible reasons

**Fix:**
1. Verify IP was whitelisted correctly (check with Eko)
2. Restart your server after whitelisting
3. Check if using correct Eko credentials
4. Verify firewall allows outbound connections to port 25002
5. Check server logs for different error messages

### Issue 3: IP changes frequently (dynamic IP)

**Cause:** Using dynamic IP instead of static IP

**Fix:**
1. Get a static IP from your VPS provider
2. Or use a proxy/load balancer with static IP
3. Update Eko with new IP whenever it changes

---

## Files Modified

**Backend:**
- ✅ `src/server/api/eko/onboarding-status/GET.ts` (new)
- ✅ `src/server/api/dmt/verify-sender/POST.ts` (updated error handling)
- ✅ `src/server/api/dmt/register-sender/POST.ts` (updated error handling)

**Frontend:**
- ✅ `src/pages/dmt.tsx` (improved error messages)

---

## Next Steps

1. **Immediate:** Get your server's public IP address
2. **Contact Eko:** Send IP whitelisting request
3. **Wait:** 24-48 hours for whitelisting
4. **Test:** Verify DMT APIs work after whitelisting
5. **Monitor:** Check logs for any remaining issues

---

## Summary

### What Was Fixed

✅ **AEPS Onboarding Status Check**
- Created `/api/eko/onboarding-status` endpoint
- Checks user activation status from database
- Returns activation details and Eko user code

✅ **DMT IP Whitelisting Detection**
- Detects EACCES connection errors
- Returns clear error message about IP whitelisting
- Shows actionable steps to fix the issue
- Frontend displays user-friendly error toast

### What Needs to Be Done

⚠️ **IP Whitelisting (Critical)**
- Get server's public IP address
- Contact Eko support for whitelisting
- Wait for confirmation
- Test DMT APIs after whitelisting

---

**Last Updated:** January 17, 2026  
**Status:** ✅ Code Complete | ⚠️ Awaiting IP Whitelisting
