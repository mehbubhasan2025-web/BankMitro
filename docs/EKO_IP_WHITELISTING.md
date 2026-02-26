# Eko API - IP Whitelisting Information

## Server IP Address for Whitelisting

**Production Server IP:** `50.63.132.44`

---

## What to Send to Eko Support

### Email Template

```
Subject: IP Whitelisting Request for Production Go-Live - User Code 10171001

Dear Eko Support Team,

We are ready to go live with our Bank Mitro platform and need to whitelist our production server IP address.

**Account Details:**
- User Code: 10171001
- Business Name: Bank Mitro
- Platform: Multi-tenant Financial Services Platform

**Server IP to Whitelist:**
- Production IP: 50.63.132.44

**Services Required:**
1. AEPS (Cash Withdrawal, Balance Enquiry, Mini Statement, Aadhaar Pay)
2. DMT (Domestic Money Transfer - IMPS/NEFT)
3. BBPS (Bill Payment)
4. CMS (Cash Management System)
5. Mobile & DTH Recharge
6. PAN Card Services

**Additional Requests:**
1. Confirm all services are activated for User Code 10171001
2. Provide webhook URL registration process
3. Confirm transaction limits for each service
4. Provide commission rate structure
5. Confirm merchant onboarding approval timeline

**Technical Contact:**
- Name: [Your Name]
- Email: [Your Email]
- Phone: [Your Phone]

**Target Go-Live Date:** [Your Date]

Please confirm once the IP whitelisting is complete so we can proceed with production testing.

Thank you for your support.

Best regards,
[Your Name]
Bank Mitro Team
```

---

## Verification Steps After Whitelisting

### 1. Test Connection

Once Eko confirms IP whitelisting, test the connection:

```bash
# Test from production server
curl -X GET "https://api.eko.in:25002/ekoicici/v1/user/balance?user_code=10171001" \
  -H "developer_key: YOUR_SECRET_KEY"
```

### 2. Test Each Service

**AEPS Test:**
- Navigate to: https://a7oe12i1t4.preview.c24.airoapp.ai/aeps
- Perform daily authentication
- Test balance enquiry with test Aadhaar number

**DMT Test:**
- Navigate to: https://a7oe12i1t4.preview.c24.airoapp.ai/dmt
- Register test sender
- Add test beneficiary
- Perform small IMPS transfer (₹10)

**BBPS Test:**
- Navigate to: https://a7oe12i1t4.preview.c24.airoapp.ai/bbps
- Search for electricity biller
- Fetch test bill

**Recharge Test:**
- Navigate to: https://a7oe12i1t4.preview.c24.airoapp.ai/recharge
- Test mobile recharge with ₹10

### 3. Monitor Logs

Check server logs for any IP-related errors:

```bash
# Check application logs
tail -f /var/log/bankmitro/app.log

# Look for errors like:
# - "IP not whitelisted"
# - "403 Forbidden"
# - "Unauthorized access"
```

---

## Common IP Whitelisting Issues

### Issue 1: Dynamic IP Address

**Problem:** Server IP changes after restart

**Solution:**
- Use static IP address from hosting provider
- Configure elastic/reserved IP (AWS/GCP/Azure)
- Update Eko if IP changes

### Issue 2: Load Balancer IP

**Problem:** Requests come from load balancer, not application server

**Solution:**
- Whitelist load balancer IP instead
- Or whitelist all backend server IPs
- Configure X-Forwarded-For header

### Issue 3: Multiple Server IPs

**Problem:** Using multiple servers for high availability

**Solution:**
- Provide all server IPs to Eko
- Or use single NAT gateway IP
- Document all IPs in request

### Issue 4: Development vs Production

**Problem:** Different IPs for dev/staging/production

**Solution:**
- Only whitelist production IP for live transactions
- Use Eko sandbox for development/staging
- Never use production credentials in development

---

## Network Configuration

### Current Setup

```
┌─────────────────────────────────────────┐
│         Bank Mitro Platform             │
│                                         │
│  Preview: a7oe12i1t4.preview.c24...    │
│  Server IP: 50.63.132.44               │
└─────────────────────────────────────────┘
                  │
                  │ HTTPS
                  ▼
┌─────────────────────────────────────────┐
│         Eko API Gateway                 │
│                                         │
│  Endpoint: api.eko.in:25002            │
│  IP Whitelist: [50.63.132.44]         │
└─────────────────────────────────────────┘
```

### Firewall Rules

**Outbound Rules (Your Server):**
- Allow HTTPS (443) to api.eko.in
- Allow port 25002 to api.eko.in

**Inbound Rules (Eko Webhooks):**
- Allow HTTPS (443) from Eko webhook IPs
- Configure webhook endpoint: /api/webhooks/eko

---

## Security Best Practices

### 1. Protect API Credentials

```bash
# Credentials stored in /alloc/config.json (system-managed)
# Never commit credentials to git
# Never expose in client-side code
# Rotate credentials periodically
```

### 2. Use HTTPS Only

```javascript
// All Eko API calls use HTTPS
const EKO_API_BASE = 'https://api.eko.in:25002/ekoicici';
```

### 3. Implement Rate Limiting

```javascript
// Limit API calls to prevent abuse
// Max 100 requests per minute per user
// Max 1000 requests per hour per IP
```

### 4. Log All Transactions

```javascript
// Log every API call for audit trail
// Store: timestamp, user, service, amount, status
// Retain logs for 7 years (compliance)
```

### 5. Monitor Suspicious Activity

```javascript
// Alert on:
// - Multiple failed transactions
// - Unusual transaction patterns
// - High-value transactions
// - Rapid successive transactions
```

---

## Eko Support Contact

### Primary Contact

**Email:** support@eko.in
**Subject Line:** "IP Whitelisting Request - User Code 10171001"

### Information to Include

1. **User Code:** 10171001
2. **IP Address:** 50.63.132.44
3. **Services:** AEPS, DMT, BBPS, CMS, Recharge, PAN Card
4. **Go-Live Date:** [Your target date]
5. **Technical Contact:** [Your details]

### Expected Response Time

- **Initial Response:** 24-48 hours
- **IP Whitelisting:** 2-5 business days
- **Testing Window:** 1-2 weeks
- **Go-Live Approval:** After successful testing

---

## Checklist

### Before Contacting Eko

- [x] Production server deployed
- [x] Server IP confirmed: 50.63.132.44
- [x] All services integrated
- [x] Testing environment ready
- [ ] Email template prepared
- [ ] Technical contact assigned
- [ ] Go-live date decided

### After Eko Confirms Whitelisting

- [ ] Test connection from production server
- [ ] Test AEPS service
- [ ] Test DMT service
- [ ] Test BBPS service
- [ ] Test Recharge service
- [ ] Test PAN Card service
- [ ] Verify webhook delivery
- [ ] Check transaction logs
- [ ] Monitor error rates
- [ ] Document any issues

### Before Go-Live

- [ ] All services tested successfully
- [ ] Commission structure configured
- [ ] Webhook endpoint registered
- [ ] Balance monitoring setup
- [ ] Error handling verified
- [ ] User training completed
- [ ] Support process defined
- [ ] Backup plan ready

---

## Quick Reference

| Item | Value |
|------|-------|
| **Production IP** | 50.63.132.44 |
| **User Code** | 10171001 |
| **API Endpoint** | https://api.eko.in:25002/ekoicici |
| **Platform URL** | https://a7oe12i1t4.preview.c24.airoapp.ai |
| **Support Email** | support@eko.in |

---

## Next Steps

1. **Copy the email template above**
2. **Fill in your contact details**
3. **Send to support@eko.in**
4. **Wait for confirmation (2-5 business days)**
5. **Test all services after whitelisting**
6. **Report any issues to Eko support**
7. **Proceed with go-live after successful testing**

---

## Notes

- Keep this document updated if server IP changes
- Document all communication with Eko support
- Save all confirmation emails from Eko
- Update checklist as you complete each step
- Share this document with your technical team

**Last Updated:** January 8, 2026
**Server IP:** 50.63.132.44
**Status:** Ready for IP whitelisting request
