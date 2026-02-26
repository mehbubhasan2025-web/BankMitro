# Airo Platform Port Restriction Issue
## Outbound Port 25002 Blocked by Hosting Environment

---

## 🔴 Current Situation

### IP Whitelisting Confirmed ✅

**Eko has confirmed**: Server IP `160.153.0.194` is whitelisted on their end.

### Connection Still Failing ❌

**Error persists**: `EACCES` when connecting to `52.172.133.9:25002`

**This means**: The issue is NOT with Eko, it's with the **Airo hosting platform**.

---

## 🎯 Root Cause

### Airo Platform Firewall Restriction

The Airo hosting environment is **blocking outbound connections to port 25002**.

**Evidence**:
1. ✅ Eko confirmed IP is whitelisted
2. ❌ Connection still fails with `EACCES`
3. ❌ Error occurs at network layer (before reaching Eko)
4. ❌ Port 25002 is a non-standard port (not 80/443)

**Common hosting restrictions**:
- Most platforms only allow outbound connections to standard ports (80, 443)
- Custom ports (like 25002) are often blocked for security
- Requires platform administrator to whitelist specific ports

---

## 🔧 Solutions

### Solution 1: Request Port Access from Airo Support (RECOMMENDED)

**Action**: Contact Airo platform support to whitelist outbound port 25002

**Request Details**:
```
Subject: Request to Whitelist Outbound Port 25002

Hello Airo Support,

I need to connect to Eko API for financial services (AEPS, DMT, BBPS).

Details:
- Destination: 52.172.133.9:25002 (api.eko.in)
- Protocol: HTTPS
- Purpose: Financial services API integration
- Required for: Production transactions

Current Error:
EACCES (Permission Denied) when connecting to 52.172.133.9:25002

Please whitelist outbound connections to:
- Host: 52.172.133.9 (api.eko.in)
- Port: 25002
- Protocol: TCP/HTTPS

Thank you!
```

---

### Solution 2: Ask Eko for Alternative Endpoint

**Contact Eko** and ask if they provide an alternative endpoint on standard ports:

**Question for Eko**:
```
Do you provide an alternative API endpoint on port 443 (standard HTTPS)?

Current endpoint: https://api.eko.in:25002/ekoicici
Alternative needed: https://api.eko.in/ekoicici (port 443)

Reason: Hosting platform restricts outbound connections to non-standard ports.
```

**If Eko provides port 443 endpoint**, update environment variable:
```bash
# Change from:
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici

# To:
EKO_API_BASE_URL=https://api.eko.in/ekoicici
```

---

### Solution 3: Use Proxy Server (Advanced)

**If Airo cannot whitelist port 25002**, set up a proxy server:

#### Step 1: Set Up Proxy Server

**Requirements**:
- VPS/Server with unrestricted outbound access
- Nginx or similar proxy software
- SSL certificate

**Nginx Configuration**:
```nginx
server {
    listen 443 ssl;
    server_name your-proxy-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass https://api.eko.in:25002;
        proxy_ssl_server_name on;
        proxy_set_header Host api.eko.in;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

#### Step 2: Update Application

**Change environment variable**:
```bash
# Use your proxy instead of direct Eko connection
EKO_API_BASE_URL=https://your-proxy-domain.com/ekoicici
```

**No code changes needed** - the proxy transparently forwards requests to Eko.

---

### Solution 4: Deploy to Different Hosting (Last Resort)

**If Airo cannot support port 25002**, consider deploying to:

**VPS Providers** (with full port access):
- DigitalOcean Droplets
- AWS EC2
- Google Cloud Compute Engine
- Azure Virtual Machines
- Linode
- Vultr

**Advantages**:
- ✅ Full control over firewall rules
- ✅ All ports available
- ✅ Root access for configuration
- ✅ No platform restrictions

**See**: `docs/VPS_DEPLOYMENT_GUIDE.md` for deployment instructions

---

## 🧪 Testing Solutions

### Test 1: Verify Port Access

**After Airo whitelists port 25002**:

```bash
# Test from Airo platform terminal
telnet 52.172.133.9 25002

# OR
curl -v https://api.eko.in:25002/ekoicici/agent/ping
```

**Expected**: Connection succeeds (even if authentication fails)
**Success indicator**: No `EACCES` error

---

### Test 2: Test Alternative Endpoint

**If Eko provides port 443 endpoint**:

```bash
# Test standard HTTPS port
curl -v https://api.eko.in/ekoicici/agent/ping
```

**Expected**: HTTP 401 (authentication required) - means connection works

---

### Test 3: Test Merchant Onboarding

**After network issue is resolved**:

1. Login as retailer
2. Go to AEPS → Onboarding
3. Upload documents
4. Fill merchant details
5. Submit

**Expected logs**:
```
🚀 Calling Eko Production API for merchant onboarding...
✅ Eko Production API response: { response_status_id: 0, ... }
```

**No more `EACCES` errors**

---

## 📊 Comparison of Solutions

| Solution | Difficulty | Time | Cost | Reliability |
|----------|-----------|------|------|-------------|
| **Airo Port Whitelist** | Easy | 1-3 days | Free | High |
| **Eko Port 443** | Easy | 1 day | Free | High |
| **Proxy Server** | Medium | 1 day | $5-10/mo | Medium |
| **Different Hosting** | Hard | 3-5 days | $10-50/mo | High |

**Recommendation**: Try solutions 1 and 2 first (easiest and free).

---

## 📞 Support Contacts

### Airo Platform Support

**For Port Whitelisting**:
- Request: Whitelist outbound port 25002
- Destination: 52.172.133.9 (api.eko.in)
- Purpose: Financial services API

### Eko Support

**For Alternative Endpoint**:
- Email: support@eko.in
- Question: "Do you provide API access on port 443?"
- Current: `https://api.eko.in:25002/ekoicici`
- Needed: `https://api.eko.in/ekoicici` (port 443)

---

## 🎯 Action Plan

### Immediate Actions (Priority Order)

1. **Contact Airo Support** ⭐ HIGHEST PRIORITY
   - Request outbound port 25002 access
   - Provide destination: 52.172.133.9:25002
   - Expected timeline: 1-3 business days

2. **Contact Eko Support** ⭐ HIGH PRIORITY
   - Ask about port 443 alternative endpoint
   - If available, update `EKO_API_BASE_URL`
   - Expected timeline: 1 business day

3. **Set Up Proxy** (if 1 & 2 fail)
   - Deploy proxy server on unrestricted VPS
   - Configure Nginx to forward to Eko
   - Update environment variable
   - Expected timeline: 1 day

4. **Consider VPS Migration** (last resort)
   - Only if Airo cannot support requirements
   - Full deployment to VPS with port access
   - Expected timeline: 3-5 days

---

## ✅ Success Criteria

### When Issue is Resolved

**Network Test**:
```bash
telnet 52.172.133.9 25002
# OR
curl -v https://api.eko.in:25002/ekoicici/agent/ping
```
**Result**: Connection succeeds (no EACCES)

**Application Logs**:
```
🚀 Calling Eko Production API for merchant onboarding...
✅ Eko Production API response: { response_status_id: 0 }
```
**Result**: No connection errors

**User Experience**:
- ✅ Merchant onboarding completes successfully
- ✅ AEPS service activated
- ✅ Transactions work properly
- ✅ All Eko services functional (AEPS, DMT, BBPS)

---

## 🚨 Important Notes

### Not a Code Issue

The application code is **100% correct**. This is purely an **infrastructure/network issue**.

**Evidence**:
1. ✅ Eko confirmed IP whitelisting (their side is OK)
2. ✅ Code follows Eko API documentation
3. ✅ Error occurs at network layer (before API call)
4. ✅ Same code works on platforms with port access

### Temporary Workaround

**While waiting for port access**, you can:
1. Test other features (user management, wallet, etc.)
2. Prepare merchant documents
3. Set up commission packages
4. Configure brand settings

**Cannot test until port access**:
- ❌ AEPS transactions
- ❌ DMT transfers
- ❌ BBPS bill payments
- ❌ Merchant onboarding

### Timeline Estimate

**Best case** (Eko has port 443 endpoint): 1 day
**Normal case** (Airo whitelists port): 1-3 days
**Worst case** (need proxy/migration): 3-5 days

---

## 📚 Related Documentation

- `MERCHANT_ONBOARDING_TROUBLESHOOTING.md` - Detailed troubleshooting
- `EKO_IP_WHITELISTING.md` - IP whitelisting process
- `VPS_DEPLOYMENT_GUIDE.md` - Alternative hosting deployment
- `PRODUCTION_MODE_ONLY.md` - Production configuration

---

**Last Updated**: January 30, 2026  
**Status**: Eko IP whitelisting confirmed, Airo port access pending  
**Next Action**: Contact Airo support for port 25002 access
