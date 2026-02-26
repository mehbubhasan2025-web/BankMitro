# White-Label Custom Domain Setup & Verification Guide

**Last Updated**: January 29, 2026  
**Status**: ✅ Production Ready

---

## 🎯 Overview

This guide explains how to add, configure, and verify custom domains for white-label brands in Bank Mitro.

---

## 📋 Quick Steps

1. **Add Domain** - Add domain in Super Admin panel
2. **Configure DNS** - Add DNS records at your registrar
3. **Wait for Propagation** - DNS changes take 1-48 hours
4. **Verify Domain** - Click verify button to activate
5. **Domain Active** - Your custom domain is now live!

---

## 🚀 Step-by-Step Guide

### Step 1: Add Domain in Super Admin Panel

1. **Login as Super Admin**
   ```
   URL: https://a7oe12i1t4.preview.c24.airoapp.ai/super-admin/login
   Email: superadmin@bankmitro.com
   Password: SuperAdmin@123
   ```

2. **Navigate to Domain Management**
   - Click "Domain Management" in sidebar
   - Or go to: `/super-admin/domains`

3. **Click "Add Domain" Button**

4. **Fill in Domain Details**
   - **Domain Name**: `example.com` (without http:// or https://)
   - **Brand ID**: The brand ID to associate (e.g., `1`)
   - Click "Add Domain"

5. **Domain Added**
   - Status will be "Pending"
   - DNS records are generated automatically
   - You'll see a verification token

---

### Step 2: Configure DNS Records

#### A. Get DNS Records

1. **Click "DNS Setup" button** next to your domain
2. **Copy the DNS records** shown in the dialog
3. **Note the Static IP**: `160.153.0.194`

#### B. DNS Records Required

You need to add **3 DNS records** at your domain registrar:

##### 1️⃣ TXT Record (REQUIRED - Domain Verification)
```
Type:    TXT
Name:    _bankmitro-verification
Value:   [unique-token-shown-in-panel]
TTL:     3600
Purpose: Domain ownership verification
```

**⚠️ CRITICAL**: This TXT record is **REQUIRED** for verification. Without it, domain cannot be activated.

##### 2️⃣ A Record (Root Domain)
```
Type:    A
Name:    @
Value:   160.153.0.194
TTL:     3600
Purpose: Point root domain to server
```

##### 3️⃣ A Record (WWW Subdomain)
```
Type:    A
Name:    www
Value:   160.153.0.194
TTL:     3600
Purpose: Point www subdomain to server
```

#### C. Add Records at Your Registrar

**For GoDaddy:**
1. Login to GoDaddy account
2. Go to "My Products" → "Domains"
3. Click "DNS" next to your domain
4. Click "Add" for each record
5. Select record type, enter name and value
6. Save changes

**For Namecheap:**
1. Login to Namecheap account
2. Go to "Domain List" → Click "Manage"
3. Go to "Advanced DNS" tab
4. Click "Add New Record"
5. Select record type, enter host and value
6. Save changes

**For Cloudflare:**
1. Login to Cloudflare dashboard
2. Select your domain
3. Go to "DNS" tab
4. Click "Add record"
5. Select record type, enter name and content
6. **Important**: Set proxy status to "DNS only" (gray cloud)
7. Save changes

---

### Step 3: Wait for DNS Propagation

#### Propagation Time
- **Typical**: 1-2 hours
- **Maximum**: 24-48 hours
- **Factors**: Registrar, TTL settings, geographic location

#### Check Propagation Status

Use these online tools to check if DNS records are live:

1. **DNS Checker** (Recommended)
   ```
   https://dnschecker.org/
   ```
   - Enter your domain
   - Select "TXT" record type
   - Check if `_bankmitro-verification` record appears

2. **What's My DNS**
   ```
   https://www.whatsmydns.net/
   ```
   - Enter your domain
   - Select "A" record type
   - Check if IP shows `160.153.0.194`

3. **Command Line (Advanced)**
   ```bash
   # Check TXT record
   nslookup -type=TXT _bankmitro-verification.example.com
   
   # Check A record
   nslookup example.com
   ```

---

### Step 4: Verify Domain

1. **Go to Domain Management**
   - Navigate to `/super-admin/domains`

2. **Find Your Domain**
   - Look for domain in "Pending" tab

3. **Click "Verify" Button**
   - Click the refresh icon next to your domain
   - System will check DNS records

4. **Verification Process**
   - ✅ **TXT Record Check**: Verifies domain ownership
   - ✅ **A Record Check**: Verifies IP configuration (optional)
   - ✅ **Status Update**: Changes status to "Active" if successful

5. **Verification Results**

   **✅ Success:**
   ```
   Domain Verified
   DNS records are configured correctly.
   Status: Active
   ```

   **❌ Failed - TXT Record Missing:**
   ```
   Verification Failed
   Domain verification failed - TXT record not found or incorrect
   Hint: Add TXT record: _bankmitro-verification.example.com = [token]
   ```

   **❌ Failed - DNS Not Propagated:**
   ```
   Verification Failed
   DNS verification failed: ENOTFOUND
   ```
   → Wait longer for DNS propagation, then try again

---

### Step 5: Domain Active!

✅ **Your domain is now active!**

- Status shows "Active" with green badge
- SSL will be enabled automatically (if configured)
- Brand can now be accessed via custom domain
- Users can login at `https://example.com/login`

---

## 🔍 Verification API Details

### Endpoint
```
POST /api/super-admin/domains/:domainId/verify
```

### What It Checks

1. **TXT Record Verification** (REQUIRED)
   - Looks for: `_bankmitro-verification.yourdomain.com`
   - Expects: Verification token from database
   - Purpose: Proves domain ownership

2. **A Record Verification** (Optional)
   - Looks for: `yourdomain.com` → IP address
   - Expects: `160.153.0.194`
   - Purpose: Confirms routing is configured

### Verification Logic

```typescript
// 1. Check TXT record
const txtRecords = await resolveTxt('_bankmitro-verification.example.com');
const txtVerified = txtRecords.includes(expectedToken);

// 2. If TXT verified → Mark as Active
if (txtVerified) {
  status = 'active';
  verifiedAt = new Date();
}

// 3. If TXT not found → Mark as Failed
else {
  status = 'failed';
  message = 'TXT record not found or incorrect';
}
```

### Response Examples

**Success (200):**
```json
{
  "success": true,
  "message": "Domain verified successfully",
  "status": "active",
  "txtVerified": true,
  "ipAddresses": ["160.153.0.194"]
}
```

**Failed - TXT Record Missing (400):**
```json
{
  "success": false,
  "message": "Domain verification failed - TXT record not found or incorrect",
  "status": "failed",
  "hint": "Add TXT record: _bankmitro-verification.example.com = abc123xyz"
}
```

**Failed - DNS Error (400):**
```json
{
  "success": false,
  "message": "DNS verification failed: ENOTFOUND",
  "status": "failed"
}
```

---

## 🛠️ Troubleshooting

### Issue 1: "TXT record not found or incorrect"

**Cause**: TXT record not added or incorrect value

**Solutions**:
1. ✅ Verify TXT record is added at registrar
2. ✅ Check record name: `_bankmitro-verification` (with underscore)
3. ✅ Check record value matches token in panel
4. ✅ Wait 1-2 hours for DNS propagation
5. ✅ Use DNS checker tool to verify record is live
6. ✅ Try verification again after propagation

**Check with DNS Checker**:
```
1. Go to: https://dnschecker.org/
2. Enter: _bankmitro-verification.yourdomain.com
3. Select: TXT record
4. Click: Search
5. Verify: Token appears in results
```

---

### Issue 2: "DNS verification failed: ENOTFOUND"

**Cause**: DNS records not propagated yet

**Solutions**:
1. ✅ Wait longer (DNS can take up to 48 hours)
2. ✅ Check if records are added correctly at registrar
3. ✅ Verify domain name is spelled correctly
4. ✅ Check if domain is active (not expired)
5. ✅ Try verification again in 1-2 hours

---

### Issue 3: "No verification token found for this domain"

**Cause**: Domain was added before verification system was implemented

**Solutions**:
1. ✅ Delete the domain
2. ✅ Add it again (new token will be generated)
3. ✅ Configure DNS with new token
4. ✅ Verify domain

---

### Issue 4: Verification succeeds but site doesn't load

**Cause**: A records not configured or not propagated

**Solutions**:
1. ✅ Verify A records are added:
   - `@` → `160.153.0.194`
   - `www` → `160.153.0.194`
2. ✅ Wait for A record propagation
3. ✅ Check A records with DNS checker
4. ✅ Clear browser cache
5. ✅ Try accessing in incognito mode

---

### Issue 5: Cloudflare proxy issues

**Cause**: Cloudflare proxy interfering with DNS verification

**Solutions**:
1. ✅ Set proxy status to "DNS only" (gray cloud)
2. ✅ Wait 5-10 minutes for Cloudflare to update
3. ✅ Try verification again
4. ✅ After verification, you can enable proxy if needed

---

## 📊 Domain Status Meanings

| Status | Badge | Meaning | Next Action |
|--------|-------|---------|-------------|
| **Pending** | 🟡 Yellow | DNS not configured or not verified | Configure DNS and verify |
| **Active** | 🟢 Green | DNS verified, domain is live | Domain is ready to use |
| **Failed** | 🔴 Red | Verification failed | Check DNS records and retry |

---

## 🔄 Re-verification

You can verify a domain multiple times:

1. **After DNS Changes**: If you update DNS records
2. **After Propagation**: If initial verification was too early
3. **After Fixing Errors**: If verification failed
4. **Periodic Checks**: To ensure DNS is still configured

**How to Re-verify**:
- Click the refresh icon next to domain
- Or click "Verify Now" in DNS setup dialog
- No limit on verification attempts

---

## 📝 DNS Record Examples by Registrar

### GoDaddy

**TXT Record:**
```
Type: TXT
Host: _bankmitro-verification
TXT Value: abc123xyz456
TTL: 1 Hour
```

**A Records:**
```
Type: A
Host: @
Points to: 160.153.0.194
TTL: 1 Hour

Type: A
Host: www
Points to: 160.153.0.194
TTL: 1 Hour
```

### Namecheap

**TXT Record:**
```
Type: TXT Record
Host: _bankmitro-verification
Value: abc123xyz456
TTL: Automatic
```

**A Records:**
```
Type: A Record
Host: @
Value: 160.153.0.194
TTL: Automatic

Type: A Record
Host: www
Value: 160.153.0.194
TTL: Automatic
```

### Cloudflare

**TXT Record:**
```
Type: TXT
Name: _bankmitro-verification
Content: abc123xyz456
TTL: Auto
Proxy status: DNS only (gray cloud)
```

**A Records:**
```
Type: A
Name: @
IPv4 address: 160.153.0.194
TTL: Auto
Proxy status: DNS only (gray cloud)

Type: A
Name: www
IPv4 address: 160.153.0.194
TTL: Auto
Proxy status: DNS only (gray cloud)
```

---

## 🔒 Security Notes

1. **Verification Token**
   - Unique per domain
   - Generated automatically
   - Stored in database
   - Required for ownership verification

2. **TXT Record Purpose**
   - Proves you control the domain
   - Prevents unauthorized domain additions
   - Standard practice (used by Google, AWS, etc.)

3. **Static IP**
   - Dedicated IP for all white-label domains
   - Shared across all brands
   - Configured at server level

---

## 📞 Support

### Need Help?

1. **Check DNS Propagation**
   - Use https://dnschecker.org/
   - Wait 1-2 hours minimum

2. **Verify Records at Registrar**
   - Login to your domain registrar
   - Check DNS management section
   - Ensure all 3 records are added

3. **Check Server Logs**
   - View verification attempts
   - Check for DNS errors

4. **Contact Support**
   - Provide domain name
   - Share DNS checker results
   - Include error messages

---

## ✅ Checklist

Use this checklist when adding a new domain:

- [ ] Domain added in Super Admin panel
- [ ] Brand ID is correct
- [ ] TXT record added at registrar
- [ ] A record for @ added at registrar
- [ ] A record for www added at registrar
- [ ] Waited 1-2 hours for DNS propagation
- [ ] Verified TXT record with DNS checker
- [ ] Verified A records with DNS checker
- [ ] Clicked "Verify" button in panel
- [ ] Status changed to "Active"
- [ ] Tested domain in browser
- [ ] SSL certificate issued (if configured)

---

## 🎉 Success!

Once your domain is verified and active:

✅ Brand can be accessed via custom domain  
✅ Users can login at `https://yourdomain.com/login`  
✅ All services work on custom domain  
✅ SSL encryption enabled (if configured)  
✅ White-label branding complete  

---

**Status**: ✅ Production Ready  
**Last Updated**: January 29, 2026  
**Version**: 1.0.0
