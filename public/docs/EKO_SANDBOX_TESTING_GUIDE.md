# Eko Sandbox Testing Guide

## Overview

This guide provides step-by-step instructions for testing all Eko services in the sandbox environment.

**Last Updated:** January 15, 2026  
**Environment:** Sandbox  
**Base URL:** `https://staging.eko.in:25004/ekoapi/v1`

---

## Prerequisites

### 1. Sandbox Credentials

Ensure you have the following in your `.env` file:

```bash
# Eko Sandbox Configuration
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
EKO_DEVELOPER_KEY=your_sandbox_developer_key
EKO_SECRET_KEY=your_sandbox_secret_key
EKO_INITIATOR_ID=your_sandbox_initiator_id
EKO_USER_CODE=your_sandbox_user_code
EKO_ENCRYPTION_KEY=your_sandbox_encryption_key
```

### 2. Test User Account

Create a test retailer account:
- Login as Super Admin
- Create Admin → Create Distributor → Create Retailer
- Note the retailer's mobile number and credentials

### 3. Start Development Server

```bash
npm run dev
```

Access at: `https://a7oe12i1t4.preview.c24.airoapp.ai`

---

## Part 1: AEPS Testing

### Step 1: AEPS Onboarding (Merchant Registration)

**Purpose:** Register the retailer as an AEPS merchant with Eko.

**Navigation:**
1. Login as Retailer
2. Go to AEPS page
3. Click "Complete Onboarding" button

**Required Information:**
- Shop name
- Shop address
- Shop pincode
- PAN card number
- Email address
- Biometric authentication (mock data in sandbox)

**Expected Result:**
- Success message: "AEPS onboarding successful"
- User's `aepsActivated` flag set to `true`
- User's `ekoUserCode` stored in database

**Test Data (Sandbox):**
```json
{
  "shopName": "Test Shop",
  "shopAddress": "123 Test Street, Test City",
  "pincode": "110001",
  "panNumber": "ABCDE1234F",
  "email": "test@example.com"
}
```

**API Endpoint:** `POST /api/aeps/onboard`

**Verification:**
```sql
SELECT id, mobile, aepsActivated, ekoUserCode 
FROM users 
WHERE mobile = 'your_test_mobile';
```

---

### Step 2: AEPS Daily Authentication

**Purpose:** Authenticate once per day before performing AEPS transactions.

**Navigation:**
1. Login as Retailer (with AEPS activated)
2. Go to AEPS page
3. Daily auth dialog appears automatically
4. Click "Authenticate Now"

**Expected Result:**
- Success message: "Daily authentication successful"
- User's `aepsLastAuthDate` updated to today
- Can now perform AEPS transactions

**API Endpoint:** `POST /api/aeps/daily-auth`

**Request:**
```json
{
  "userId": 1,
  "biometricData": "MOCK_BIOMETRIC_DATA",
  "biometricType": "FMR",
  "latitude": "0.0",
  "longitude": "0.0"
}
```

**Verification:**
```sql
SELECT id, mobile, aepsLastAuthDate 
FROM users 
WHERE mobile = 'your_test_mobile';
```

---

### Step 3: AEPS Balance Enquiry

**Purpose:** Check bank account balance using Aadhaar.

**Navigation:**
1. Go to AEPS page
2. Select "Balance Enquiry" tab
3. Fill in details
4. Click "Check Balance"

**Test Data (Eko Sandbox):**
```json
{
  "aadhaarNumber": "999999990019",
  "mobileNumber": "9999999999",
  "bankCode": "SBIN"
}
```

**Expected Result:**
- Transaction successful
- Balance displayed: ₹50,000.00 (sandbox default)
- Transaction saved in database
- Commission credited (if configured)

**API Endpoint:** `POST /api/aeps/balance-enquiry`

**Verification:**
```sql
SELECT * FROM transactions 
WHERE service = 'aeps' 
AND JSON_EXTRACT(metadata, '$.transactionType') = 'balance_enquiry'
ORDER BY createdAt DESC LIMIT 1;
```

---

### Step 4: AEPS Cash Withdrawal

**Purpose:** Withdraw cash from bank account using Aadhaar.

**Navigation:**
1. Go to AEPS page
2. Select "Cash Withdrawal" tab
3. Fill in details
4. Click "Withdraw Cash"

**Test Data:**
```json
{
  "aadhaarNumber": "999999990019",
  "mobileNumber": "9999999999",
  "bankCode": "SBIN",
  "amount": "500"
}
```

**Amount Rules:**
- Minimum: ₹100
- Maximum: ₹10,000
- Must be in multiples of ₹50

**Expected Result:**
- Transaction successful
- Amount withdrawn: ₹500
- Balance displayed
- Wallet debited (if configured)
- Commission credited

**API Endpoint:** `POST /api/aeps/cash-withdrawal`

**Verification:**
```sql
SELECT * FROM transactions 
WHERE service = 'aeps' 
AND JSON_EXTRACT(metadata, '$.transactionType') = 'cash_withdrawal'
ORDER BY createdAt DESC LIMIT 1;
```

---

### Step 5: AEPS Mini Statement

**Purpose:** Get last 5 transactions from bank account.

**Navigation:**
1. Go to AEPS page
2. Select "Mini Statement" tab
3. Fill in details
4. Click "Get Statement"

**Test Data:**
```json
{
  "aadhaarNumber": "999999990019",
  "mobileNumber": "9999999999",
  "bankCode": "SBIN"
}
```

**Expected Result:**
- Transaction successful
- List of 5 transactions displayed
- Current balance shown
- Transaction saved in database

**API Endpoint:** `POST /api/aeps/mini-statement`

---

### Step 6: AEPS Aadhaar Pay

**Purpose:** Make payment using Aadhaar authentication.

**Navigation:**
1. Go to AEPS page
2. Select "Aadhaar Pay" tab
3. Fill in details
4. Click "Make Payment"

**Test Data:**
```json
{
  "aadhaarNumber": "999999990019",
  "mobileNumber": "9999999999",
  "bankCode": "SBIN",
  "amount": "1000"
}
```

**Expected Result:**
- Payment successful
- Amount: ₹1,000
- Balance updated
- Transaction saved

**API Endpoint:** `POST /api/aeps/aadhaar-pay`

---

## Part 2: DMT Testing

### Step 1: DMT Sender Registration

**Purpose:** Register a customer for money transfer.

**Navigation:**
1. Login as Retailer
2. Go to DMT page
3. Enter sender mobile number
4. Click "Verify Sender"
5. If not registered, fill registration form

**Test Data:**
```json
{
  "mobile": "9876543210",
  "name": "Test Sender",
  "address": "123 Test Street",
  "pincode": "110001",
  "dob": "1990-01-01"
}
```

**Expected Result:**
- Sender registered successfully
- Sender ID generated
- Available limit: ₹25,000 (default)

**API Endpoint:** `POST /api/dmt/register-sender`

---

### Step 2: Add Beneficiary

**Purpose:** Add a recipient for money transfer.

**Navigation:**
1. After sender verification
2. Click "Add Beneficiary"
3. Fill beneficiary details
4. Click "Add"

**Test Data:**
```json
{
  "recipientName": "Test Recipient",
  "recipientMobile": "9999888877",
  "accountNumber": "1234567890",
  "ifscCode": "SBIN0001234",
  "bankName": "State Bank of India"
}
```

**Expected Result:**
- Beneficiary added successfully
- Beneficiary ID generated
- Appears in beneficiary list

**API Endpoint:** `POST /api/dmt/add-beneficiary`

---

### Step 3: Money Transfer

**Purpose:** Transfer money to beneficiary.

**Navigation:**
1. Select beneficiary from list
2. Enter amount
3. Select transfer mode (IMPS/NEFT)
4. Click "Transfer"

**Test Data:**
```json
{
  "amount": "1000",
  "channel": "IMPS"
}
```

**Amount Rules:**
- IMPS: ₹100 - ₹25,000
- NEFT: ₹100 - ₹2,00,000

**Expected Result:**
- Transfer successful
- Transaction ID generated
- Wallet debited
- Commission credited
- Bank reference number provided

**API Endpoint:** `POST /api/dmt/transfer`

**Verification:**
```sql
SELECT * FROM transactions 
WHERE service = 'dmt' 
ORDER BY createdAt DESC LIMIT 1;
```

---

### Step 4: Check Transaction Status

**Purpose:** Verify transaction status.

**Navigation:**
1. Go to Transactions page
2. Find DMT transaction
3. Click "Check Status"

**Expected Result:**
- Current status displayed
- Bank reference number
- Timestamp

**API Endpoint:** `GET /api/dmt/status/:transactionId`

---

## Part 3: Settlement Testing

### Step 1: View Settlement Reports

**Purpose:** View daily settlement reports from Eko.

**Navigation:**
1. Login as Admin or Super Admin
2. Go to Reports page
3. Select "Settlement Reports"
4. Choose date range
5. Click "Generate Report"

**Expected Result:**
- List of all transactions for date range
- Total transaction amount
- Total commission
- Net settlement amount
- Downloadable report

**API Endpoint:** `GET /api/reports/settlement`

---

### Step 2: Transaction Reconciliation

**Purpose:** Match transactions with Eko's records.

**Navigation:**
1. Go to Reports page
2. Select "Reconciliation"
3. Upload Eko settlement file (CSV)
4. Click "Reconcile"

**Expected Result:**
- Matched transactions highlighted
- Unmatched transactions flagged
- Discrepancy report generated

**API Endpoint:** `POST /api/reports/reconcile`

---

## Eko Sandbox Test Credentials

### Test Aadhaar Numbers

**For Successful Transactions:**
```
999999990019 - Success (Balance: ₹50,000)
999999990027 - Success (Balance: ₹1,00,000)
999999990035 - Success (Balance: ₹25,000)
```

**For Failed Transactions:**
```
999999990043 - Insufficient balance
999999990050 - Invalid Aadhaar
999999990068 - Bank server down
```

### Test Bank Codes

```
SBIN - State Bank of India
HDFC - HDFC Bank
ICIC - ICICI Bank
UTIB - Axis Bank
PUNB - Punjab National Bank
```

### Test Mobile Numbers

```
9999999999 - Valid customer
9876543210 - Valid sender (DMT)
8888888888 - Invalid customer
```

---

## Common Issues & Solutions

### Issue 1: "AEPS service not activated"

**Solution:**
1. Complete AEPS onboarding first
2. Verify `aepsActivated` is `true` in database
3. Check `ekoUserCode` is stored

### Issue 2: "Daily authentication required"

**Solution:**
1. Complete daily authentication
2. Verify `aepsLastAuthDate` is today
3. Try transaction again

### Issue 3: "Transaction failed - Invalid signature"

**Solution:**
1. Check Eko credentials in `.env`
2. Verify `EKO_DEVELOPER_KEY` and `EKO_SECRET_KEY`
3. Ensure timestamp is current
4. Check signature generation logic

### Issue 4: "Insufficient balance"

**Solution:**
1. Use test Aadhaar with sufficient balance
2. Try smaller amount
3. Check sandbox account limits

### Issue 5: "Beneficiary verification failed"

**Solution:**
1. Verify IFSC code format (11 characters)
2. Check account number (9-18 digits)
3. Use valid bank name
4. Try different test account

---

## Testing Checklist

### AEPS
- [ ] Onboarding successful
- [ ] Daily authentication working
- [ ] Balance enquiry successful
- [ ] Cash withdrawal successful
- [ ] Mini statement retrieved
- [ ] Aadhaar Pay successful
- [ ] Transaction saved in database
- [ ] Commission credited

### DMT
- [ ] Sender registration successful
- [ ] Sender verification working
- [ ] Beneficiary added successfully
- [ ] IMPS transfer successful
- [ ] NEFT transfer successful
- [ ] Transaction status check working
- [ ] Wallet debited correctly
- [ ] Commission credited

### Settlement
- [ ] Settlement reports generated
- [ ] Date range filtering working
- [ ] Transaction reconciliation working
- [ ] CSV export working
- [ ] Discrepancy detection working

---

## Database Verification Queries

### Check AEPS Activation
```sql
SELECT id, mobile, name, aepsActivated, ekoUserCode, aepsLastAuthDate
FROM users
WHERE role = 'retailer'
ORDER BY id DESC;
```

### Check Recent Transactions
```sql
SELECT 
  t.transactionId,
  t.service,
  t.amount,
  t.status,
  t.createdAt,
  u.mobile as user_mobile
FROM transactions t
JOIN users u ON t.userId = u.id
WHERE t.createdAt >= DATE_SUB(NOW(), INTERVAL 1 HOUR)
ORDER BY t.createdAt DESC;
```

### Check Commission Credits
```sql
SELECT 
  wt.id,
  wt.userId,
  wt.amount,
  wt.type,
  wt.description,
  wt.createdAt,
  u.mobile
FROM wallet_transactions wt
JOIN users u ON wt.userId = u.id
WHERE wt.type = 'credit'
  AND wt.description LIKE '%Commission%'
ORDER BY wt.createdAt DESC
LIMIT 10;
```

### Check Wallet Balances
```sql
SELECT 
  u.id,
  u.mobile,
  u.name,
  u.role,
  u.walletBalance
FROM users u
WHERE u.role IN ('retailer', 'distributor', 'admin')
ORDER BY u.walletBalance DESC;
```

---

## Next Steps After Sandbox Testing

### 1. Document Test Results
- Record all successful transactions
- Note any errors encountered
- Document workarounds used

### 2. Production Preparation
- Request production credentials from Eko
- Update `.env` with production values
- Change base URL to production
- Request IP whitelisting

### 3. Go-Live Checklist
- [ ] All sandbox tests passed
- [ ] Production credentials configured
- [ ] IP whitelisting completed
- [ ] Webhook URL registered
- [ ] Real biometric devices integrated
- [ ] Compliance documentation ready
- [ ] Support team trained

---

## Support

**Eko Support:**
- Email: support@eko.in
- Developer Portal: https://developers.eko.in/

**Internal Support:**
- Check application logs: `npm run dev` console
- Check database: MySQL queries above
- Review API responses in browser DevTools

---

**Document Version:** 1.0  
**Last Updated:** January 15, 2026  
**Status:** Ready for Testing
