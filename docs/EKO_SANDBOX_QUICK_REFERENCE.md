# Eko Sandbox - Quick Reference Card

**Last Updated:** January 15, 2026  
**Environment:** Sandbox  
**Base URL:** `https://staging.eko.in:25004/ekoapi/v1`

---

## 🚀 Quick Start

### 1. Configure Environment

```bash
# Add to .env
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
EKO_DEVELOPER_KEY=your_sandbox_key
EKO_SECRET_KEY=your_sandbox_secret
EKO_INITIATOR_ID=your_initiator_id
EKO_USER_CODE=your_user_code
```

### 2. Start Server

```bash
npm run dev
```

### 3. Access Application

```
https://a7oe12i1t4.preview.c24.airoapp.ai
```

---

## 🧪 Test Credentials

### Test Aadhaar Numbers (AEPS)

| Aadhaar | Result | Balance |
|---------|--------|----------|
| `999999990019` | ✅ Success | ₹50,000 |
| `999999990027` | ✅ Success | ₹1,00,000 |
| `999999990035` | ✅ Success | ₹25,000 |
| `999999990043` | ❌ Insufficient | ₹100 |
| `999999990050` | ❌ Invalid | - |

### Test Mobile Numbers

| Mobile | Purpose | Status |
|--------|---------|--------|
| `9999999999` | AEPS Customer | Valid |
| `9876543210` | DMT Sender | Valid |
| `9999888877` | DMT Recipient | Valid |
| `8888888888` | Invalid Test | Invalid |

### Test Bank Codes

| Code | Bank Name |
|------|----------|
| `SBIN` | State Bank of India |
| `HDFC` | HDFC Bank |
| `ICIC` | ICICI Bank |
| `UTIB` | Axis Bank |
| `PUNB` | Punjab National Bank |

---

## 📋 AEPS Testing Flow

### Step 1: Onboarding
```
1. Login as Retailer
2. Go to AEPS page
3. Click "Complete Onboarding"
4. Fill form:
   - Shop Name: Test Shop
   - Address: 123 Test Street
   - Pincode: 110001
   - PAN: ABCDE1234F
   - Email: test@example.com
5. Submit
```

### Step 2: Daily Auth
```
1. AEPS page (after onboarding)
2. Dialog appears automatically
3. Click "Authenticate Now"
4. Success!
```

### Step 3: Balance Enquiry
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN (State Bank of India)

Expected: ₹50,000.00
```

### Step 4: Cash Withdrawal
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN
Amount: 500 (₹100-₹10,000, multiples of ₹50)

Expected: Success
```

### Step 5: Mini Statement
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN

Expected: 5 transactions + balance
```

### Step 6: Aadhaar Pay
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN
Amount: 1000

Expected: Payment success
```

---

## 💸 DMT Testing Flow

### Step 1: Register Sender
```
Mobile: 9876543210
Name: Test Sender
Address: 123 Test Street
Pincode: 110001
DOB: 1990-01-01

Expected: Sender ID + ₹25,000 limit
```

### Step 2: Add Beneficiary
```
Name: Test Recipient
Mobile: 9999888877
Account: 1234567890
IFSC: SBIN0001234
Bank: State Bank of India

Expected: Beneficiary ID
```

### Step 3: Transfer Money
```
Amount: 1000
Mode: IMPS (₹100-₹25,000)

Expected: Transaction ID + Bank Ref
```

---

## 📊 Settlement Testing

### View Reports
```
1. Login as Admin/Super Admin
2. Go to Reports page
3. Select "Settlement Reports"
4. Choose date range
5. Generate Report

Expected: Transaction list + totals
```

### Reconciliation
```
1. Reports page
2. Select "Reconciliation"
3. Upload Eko CSV file
4. Click "Reconcile"

Expected: Matched/unmatched report
```

---

## 🔍 Database Verification

### Check AEPS Activation
```sql
SELECT id, mobile, aepsActivated, ekoUserCode, aepsLastAuthDate
FROM users
WHERE role = 'retailer'
ORDER BY id DESC;
```

### Check Recent Transactions
```sql
SELECT t.transactionId, t.service, t.amount, t.status, u.mobile
FROM transactions t
JOIN users u ON t.userId = u.id
WHERE t.createdAt >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
ORDER BY t.createdAt DESC;
```

### Check Commission Credits
```sql
SELECT wt.amount, wt.description, u.mobile
FROM wallet_transactions wt
JOIN users u ON wt.userId = u.id
WHERE wt.type = 'credit' AND wt.description LIKE '%Commission%'
ORDER BY wt.createdAt DESC LIMIT 10;
```

---

## ⚠️ Common Issues

### "AEPS service not activated"
✅ Complete onboarding first

### "Daily authentication required"
✅ Complete daily auth (once per day)

### "Invalid signature"
✅ Check Eko credentials in .env

### "Insufficient balance"
✅ Use test Aadhaar: 999999990019

### "Transaction failed"
✅ Check sandbox test data
✅ Verify API credentials
✅ Check server logs

---

## 📱 API Endpoints

### AEPS
- `POST /api/aeps/onboard` - Merchant registration
- `POST /api/aeps/daily-auth` - Daily authentication
- `POST /api/aeps/balance-enquiry` - Balance check
- `POST /api/aeps/cash-withdrawal` - Cash withdrawal
- `POST /api/aeps/mini-statement` - Mini statement
- `POST /api/aeps/aadhaar-pay` - Aadhaar Pay

### DMT
- `POST /api/dmt/register-sender` - Register sender
- `GET /api/dmt/verify-sender/:mobile` - Verify sender
- `POST /api/dmt/add-beneficiary` - Add beneficiary
- `POST /api/dmt/transfer` - Transfer money
- `GET /api/dmt/status/:transactionId` - Check status

### Settlement
- `GET /api/reports/settlement` - Settlement reports
- `POST /api/reports/reconcile` - Reconciliation

---

## ✅ Testing Checklist

### AEPS
- [ ] Onboarding successful
- [ ] Daily auth working
- [ ] Balance enquiry ✅
- [ ] Cash withdrawal ✅
- [ ] Mini statement ✅
- [ ] Aadhaar Pay ✅
- [ ] Commission credited

### DMT
- [ ] Sender registration ✅
- [ ] Beneficiary added ✅
- [ ] IMPS transfer ✅
- [ ] NEFT transfer ✅
- [ ] Status check ✅
- [ ] Commission credited

### Settlement
- [ ] Reports generated ✅
- [ ] Reconciliation working ✅
- [ ] CSV export ✅

---

## 📞 Support

**Eko Support:**
- Email: support@eko.in
- Portal: https://developers.eko.in/

**Application Logs:**
```bash
# View console logs
npm run dev

# Check browser DevTools
F12 → Console/Network tabs
```

---

## 🎯 Success Criteria

**Testing is successful when:**
- ✅ All AEPS transactions work
- ✅ DMT transfers complete
- ✅ Transactions saved in database
- ✅ Commission credited correctly
- ✅ Settlement reports accurate
- ✅ No critical errors in logs

---

**Quick Reference Version:** 1.0  
**Last Updated:** January 15, 2026
