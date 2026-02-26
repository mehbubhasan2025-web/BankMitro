# Domain Verification - Quick Reference

**Last Updated**: January 29, 2026

---

## 🚀 Quick Setup (5 Minutes)

### 1. Add Domain
```
1. Login: /super-admin/login
2. Go to: Domain Management
3. Click: Add Domain
4. Enter: example.com
5. Enter: Brand ID
6. Click: Add Domain
```

### 2. Get DNS Records
```
1. Click: DNS Setup button
2. Copy: TXT verification token
3. Note: Static IP = 160.153.0.194
```

### 3. Add DNS Records at Registrar
```
TXT Record:
  Name:  _bankmitro-verification
  Value: [token from panel]
  TTL:   3600

A Record (Root):
  Name:  @
  Value: 160.153.0.194
  TTL:   3600

A Record (WWW):
  Name:  www
  Value: 160.153.0.194
  TTL:   3600
```

### 4. Wait & Verify
```
1. Wait: 1-2 hours for DNS propagation
2. Check: https://dnschecker.org/
3. Click: Verify button in panel
4. Status: Should change to "Active"
```

---

## ✅ Verification Checklist

- [ ] Domain added in panel
- [ ] TXT record added at registrar
- [ ] A record for @ added
- [ ] A record for www added
- [ ] Waited 1-2 hours
- [ ] Verified with DNS checker
- [ ] Clicked Verify button
- [ ] Status is Active

---

## 🔍 Check DNS Propagation

**TXT Record:**
```bash
nslookup -type=TXT _bankmitro-verification.example.com
```

**A Record:**
```bash
nslookup example.com
```

**Online Tool:**
```
https://dnschecker.org/
```

---

## ⚠️ Common Errors

### "TXT record not found"
→ Wait longer for DNS propagation  
→ Check record name has underscore: `_bankmitro-verification`  
→ Verify token matches panel  

### "DNS verification failed: ENOTFOUND"
→ DNS not propagated yet  
→ Wait 1-2 hours more  
→ Check records at registrar  

### "No verification token found"
→ Delete and re-add domain  
→ New token will be generated  

---

## 📊 Status Meanings

| Status | Meaning |
|--------|----------|
| 🟡 **Pending** | DNS not configured yet |
| 🟢 **Active** | Domain verified and live |
| 🔴 **Failed** | Verification failed |

---

## 📞 Quick Links

- **DNS Checker**: https://dnschecker.org/
- **What's My DNS**: https://www.whatsmydns.net/
- **Full Guide**: `docs/DOMAIN_VERIFICATION_GUIDE.md`

---

## 🔑 Super Admin Access

```
URL:      /super-admin/login
Email:    superadmin@bankmitro.com
Password: SuperAdmin@123
```

---

**Need detailed help?** See `DOMAIN_VERIFICATION_GUIDE.md`
