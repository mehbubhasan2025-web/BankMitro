# Pre-Deployment Testing Guide - Complete Verification

**Date**: January 27, 2026  
**Status**: Ready for Testing  
**Environment**: Production  
**IP Whitelisting**: ✅ Complete

## Overview

This guide provides step-by-step testing procedures for all Bank Mitro services before production deployment.

## Quick Status Check

### ✅ Services Implemented

1. **Eko API Integration** - Production credentials configured, IP whitelisted
2. **Merchant Onboarding** - Instant activation with document upload
3. **AEPS Daily KYC** - 24-hour authentication requirement
4. **AEPS Transactions** - Cash withdrawal, balance enquiry, mini statement, Aadhaar Pay
5. **RD Device Support** - Mantra, Morpho, Startek, Precision, Cogent, SecuGen
6. **Camera Support** - Mobile camera fallback for biometric capture
7. **DMT** - Money transfer with beneficiary management
8. **BBPS** - All 19 categories with 1,500+ operators (dynamic from Eko)
9. **Recharge** - Mobile and DTH via RechargeDaddy
10. **Wallet System** - Balance management and commission tracking
11. **Receipt System** - Download, share, print for all transactions

---

## Test 1: Eko API Connection

### Purpose
Verify production Eko API credentials and IP whitelisting.

### Test Steps

1. **API Connection Test**:
```bash
curl http://localhost:5000/api/eko/test-connection
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Eko API connection successful",
  "data": {
    "connected": true,
    "environment": "production",
    "timestamp": "2026-01-27T19:30:00.000Z",
    "bankCount": 100
  }
}
```

2. **Verify Secrets**:
```bash
# Check that all Eko secrets are configured
# EKO_API_BASE_URL - https://api.eko.in:25002/ekoicici
# EKO_DEVELOPER_KEY - Your production developer key
# EKO_SECRET_KEY - Your production secret key
# EKO_INITIATOR_ID - Your production initiator ID
```

### ✅ Success Criteria
- API connection successful
- Environment shows "production"
- Bank count > 50
- No authentication errors

### ❌ Troubleshooting
- **Connection failed**: Check IP whitelisting with Eko
- **Authentication error**: Verify credentials in secrets
- **Network error**: Check firewall/proxy settings

---

## Test 2: Eko Merchant Onboarding

### Purpose
Verify merchant onboarding flow with instant activation.

### Test Steps

1. **Login as Retailer**:
   - Go to http://localhost:5000/login
   - Login with BMR20261 (or any retailer account)

2. **Navigate to AEPS Page**:
   - Click "AEPS" in sidebar
   - Should see onboarding prompt if not onboarded

3. **Complete Onboarding**:
   - Fill in merchant details:
     - Shop Name: "Test Shop"
     - Mobile: 9876543210
     - Email: test@example.com
     - PAN: ABCDE1234F
     - Aadhaar: 123456789012
     - Address: Complete address
   - Upload documents:
     - PAN Card (front)
     - Aadhaar Card (front & back)
     - Shop Photo
   - Click "Submit for Verification"

4. **Verify Instant Activation**:
   - Should see success message
   - Status should change to "Active"
   - AEPS services should be accessible

### ✅ Success Criteria
- Onboarding form submits successfully
- Documents upload correctly
- Instant activation (no manual approval needed)
- AEPS page becomes accessible

### ❌ Troubleshooting
- **Upload fails**: Check file size (max 5MB) and format (JPG/PNG/PDF)
- **Submission fails**: Check Eko API logs for error details
- **Not activated**: Verify Eko response in server logs

---

## Test 3: AEPS Daily KYC (24h Authentication)

### Purpose
Verify daily authentication requirement before AEPS transactions.

### Test Steps

1. **Check Auth Status**:
```bash
curl "http://localhost:5000/api/aeps/daily-auth?userId=1"
```

**Expected Response (Not Authenticated)**:
```json
{
  "success": true,
  "data": {
    "authenticated": false,
    "needsOnboarding": false,
    "lastAuthDate": null,
    "message": "Daily authentication required"
  }
}
```

2. **Perform Daily Auth** (via UI):
   - Go to AEPS page
   - Click "Daily Authentication" button
   - Capture biometric (finger device or camera)
   - Submit authentication

3. **Verify Auth Success**:
   - Should see success message
   - Status should show "Authenticated for today"
   - AEPS transactions should be enabled

4. **Check Auth Status Again**:
```bash
curl "http://localhost:5000/api/aeps/daily-auth?userId=1"
```

**Expected Response (Authenticated)**:
```json
{
  "success": true,
  "data": {
    "authenticated": true,
    "needsOnboarding": false,
    "lastAuthDate": "2026-01-27",
    "message": "Already authenticated for today"
  }
}
```

### ✅ Success Criteria
- Auth status check works
- Daily authentication completes successfully
- Auth status updates correctly
- Authentication expires after 24 hours

### ❌ Troubleshooting
- **Auth fails**: Check biometric quality
- **Status not updating**: Check database `aepsLastAuthDate` field
- **Eko error**: Verify user is onboarded

---

## Test 4: AEPS with Finger Device Support

### Purpose
Verify RD Service integration and biometric capture.

### Test Steps

1. **Connect RD Device**:
   - Connect Mantra/Morpho/Startek device via USB
   - Install RD Service software (if not installed)
   - Start RD Service

2. **Detect Device** (via UI):
   - Go to AEPS page
   - Click "Detect Device" button
   - Should show detected device info:
     - Manufacturer
     - Model
     - Serial Number
     - Status: READY

3. **Capture Biometric**:
   - Select transaction type (e.g., Balance Enquiry)
   - Enter Aadhaar number
   - Select bank
   - Click "Capture Fingerprint"
   - Place finger on device
   - Should see quality score (60-100)

4. **Verify Capture Data**:
   - PID data should be captured
   - Biometric type: FMR or FIR
   - Quality score displayed
   - Device info shown

### ✅ Success Criteria
- Device detection works
- Biometric capture successful
- Quality score > 60
- PID data format valid

### ❌ Troubleshooting
- **Device not detected**: 
  - Check USB connection
  - Verify RD Service is running
  - Try different port (11100, 11101, 11200)
- **Capture fails**: 
  - Clean fingerprint sensor
  - Try different finger
  - Check device status
- **Low quality**: 
  - Clean finger and sensor
  - Press firmly
  - Try multiple times

---

## Test 5: AEPS with Mobile Camera Support

### Purpose
Verify camera-based authentication as fallback.

### Test Steps

1. **Enable Camera Mode**:
   - Go to AEPS page
   - Click "Use Camera" (if no RD device detected)
   - Allow camera permissions

2. **Capture Fingerprint Image**:
   - Position finger in camera frame
   - Ensure good lighting
   - Click "Capture" button
   - Review captured image

3. **Verify Image Quality**:
   - Image should be clear
   - Fingerprint ridges visible
   - Quality validation passes

4. **Submit Transaction**:
   - Complete transaction with camera-captured biometric
   - Verify Eko accepts the image

### ✅ Success Criteria
- Camera access granted
- Image capture works
- Quality validation passes
- Eko API accepts camera-captured biometric

### ❌ Troubleshooting
- **Camera not accessible**: Check browser permissions
- **Poor quality**: Improve lighting, clean lens
- **Eko rejects**: Camera mode may not be supported by Eko (use RD device)

---

## Test 6: AEPS Transactions

### Purpose
Test all AEPS transaction types end-to-end.

### Test 6.1: Cash Withdrawal

1. **Setup**:
   - Ensure daily auth completed
   - Have sufficient wallet balance

2. **Transaction**:
   - Select "Cash Withdrawal"
   - Enter Aadhaar: 999999990019 (Eko test number)
   - Select Bank: State Bank of India
   - Enter Amount: ₹100
   - Capture biometric
   - Submit transaction

3. **Verify**:
   - Transaction processes
   - Receipt generated
   - Wallet balance deducted
   - Commission calculated

### Test 6.2: Balance Enquiry

1. **Transaction**:
   - Select "Balance Enquiry"
   - Enter Aadhaar: 999999990019
   - Select Bank: State Bank of India
   - Capture biometric
   - Submit

2. **Verify**:
   - Balance displayed
   - Receipt shows balance
   - No amount deducted

### Test 6.3: Mini Statement

1. **Transaction**:
   - Select "Mini Statement"
   - Enter Aadhaar: 999999990019
   - Select Bank: State Bank of India
   - Capture biometric
   - Submit

2. **Verify**:
   - Last 5 transactions displayed
   - Receipt shows statement
   - Transaction details correct

### Test 6.4: Aadhaar Pay

1. **Transaction**:
   - Select "Aadhaar Pay"
   - Enter Aadhaar: 999999990019
   - Select Bank: State Bank of India
   - Enter Amount: ₹50
   - Capture biometric
   - Submit

2. **Verify**:
   - Payment processes
   - Receipt generated
   - Commission calculated

### ✅ Success Criteria
- All transaction types work
- Receipts generated correctly
- Wallet balance updates
- Commission calculated
- No errors in logs

---

## Test 7: DMT (Money Transfer)

### Purpose
Test beneficiary management and money transfer.

### Test Steps

1. **Add Beneficiary**:
   - Go to DMT page
   - Enter sender mobile: 9999999999
   - Click "Add Beneficiary"
   - Enter beneficiary details:
     - Name: Test User
     - Account: 1234567890
     - IFSC: SBIN0001234
     - Bank: State Bank of India
   - Submit

2. **Verify Beneficiary**:
   - Beneficiary should appear in list
   - Details should be correct
   - Status: Active

3. **Send Money**:
   - Select beneficiary
   - Enter amount: ₹100
   - Click "Send Money"
   - Confirm transaction

4. **Verify Transfer**:
   - Transaction processes
   - Receipt generated
   - Wallet balance deducted
   - Commission calculated

### ✅ Success Criteria
- Beneficiary management works
- Money transfer successful
- Receipt generated
- Commission calculated correctly

---

## Test 8: BBPS All Categories

### Purpose
Verify all 19 BBPS categories and operator loading.

### Quick Test

```bash
curl http://localhost:5000/api/bbps/test-all-categories
```

**Expected**: All 19 categories return operators (total 1,000+)

### Manual Test

1. **Test Electricity**:
   - Go to BBPS page
   - Select "Electricity"
   - Verify 100+ operators load
   - Select operator (e.g., TATA Power)
   - Enter consumer number
   - Fetch bill
   - Pay bill
   - Verify receipt

2. **Test DTH**:
   - Select "DTH"
   - Verify 10+ operators load
   - Complete recharge

3. **Test Credit Card**:
   - Select "Credit Card"
   - Verify 50+ operators load
   - Complete payment

### ✅ Success Criteria
- All 19 categories load operators
- Total operators > 1,000
- Bill fetch works
- Payment successful
- Receipt generated

**See**: `docs/BBPS_TESTING_GUIDE.md` for detailed testing

---

## Test 9: Recharge Services

### Purpose
Verify mobile and DTH recharge via RechargeDaddy.

### Test Steps

1. **Mobile Recharge**:
   - Go to Recharge page
   - Select "Mobile"
   - Enter mobile: 9876543210
   - Select operator: Airtel
   - Enter amount: ₹100
   - Click "Recharge"
   - Verify success

2. **DTH Recharge**:
   - Select "DTH"
   - Enter subscriber ID
   - Select operator: Tata Sky
   - Enter amount: ₹200
   - Click "Recharge"
   - Verify success

### ✅ Success Criteria
- Recharge processes successfully
- Receipt generated
- Wallet balance deducted
- Commission calculated

---

## Test 10: Wallet System

### Purpose
Verify wallet balance, transactions, and commission.

### Test Steps

1. **Check Balance**:
   - View wallet balance on dashboard
   - Should show current balance

2. **View Transactions**:
   - Go to Wallet page
   - View transaction history
   - Verify all transactions listed

3. **Test Commission**:
   - Complete a transaction (AEPS, DMT, BBPS)
   - Check commission earned
   - Verify commission added to balance

4. **Test Transfer**:
   - Transfer money to another user
   - Verify deduction and addition

### ✅ Success Criteria
- Balance displays correctly
- Transactions recorded
- Commission calculated
- Transfers work

---

## Test 11: Receipt Generation

### Purpose
Verify receipt generation for all services.

### Test Steps

1. **Complete Transaction** (any service)
2. **View Receipt**:
   - Receipt modal should open automatically
   - Should show:
     - ✅ Success icon
     - Transaction ID
     - API Transaction ID
     - Service details
     - Amount
     - Timestamp
     - User details

3. **Test Download**:
   - Click "Download" button
   - PDF should download
   - Open PDF and verify content

4. **Test Share**:
   - Click "Share" button
   - Share dialog should open
   - Test sharing via WhatsApp/Email

5. **Test Print**:
   - Click "Print" button
   - Print dialog should open
   - Verify print preview

### ✅ Success Criteria
- Receipt displays correctly
- Download works
- Share works
- Print works
- All details accurate

---

## Test 12: Complete End-to-End Flow

### Purpose
Test complete user journey from login to transaction.

### Test Steps

1. **Login**: BMR20261
2. **Onboard**: Complete merchant onboarding (if needed)
3. **Daily Auth**: Complete daily authentication
4. **AEPS Transaction**: Cash withdrawal ₹100
5. **DMT Transaction**: Send money ₹100
6. **BBPS Transaction**: Pay electricity bill ₹500
7. **Recharge**: Mobile recharge ₹100
8. **Check Wallet**: Verify balance and commissions
9. **View History**: Check all transactions
10. **Download Receipts**: Download all receipts

### ✅ Success Criteria
- Complete flow works without errors
- All services accessible
- Receipts generated for all
- Wallet balance correct
- Commission calculated

---

## Production Deployment Checklist

### Before Deployment

- [ ] All tests passed
- [ ] Eko API connection verified
- [ ] IP whitelisting confirmed
- [ ] Production credentials configured
- [ ] Database migrations applied
- [ ] User ID migration completed
- [ ] All secrets configured
- [ ] JWT configuration verified
- [ ] No demo credentials in code
- [ ] No mock data in production
- [ ] Type checking passes (`npm run type-check`)
- [ ] Build succeeds (`npm run build`)
- [ ] Server starts without errors

### After Deployment

- [ ] Test Eko API connection on production
- [ ] Test one transaction of each type
- [ ] Verify receipts generate correctly
- [ ] Check wallet balance calculations
- [ ] Monitor error logs
- [ ] Test from mobile device
- [ ] Test RD device on production
- [ ] Verify commission calculations
- [ ] Test user creation flow
- [ ] Verify brand isolation

---

## Known Issues

### Non-Blocking Issues

1. **TypeScript Errors**: Some legacy code has TypeScript errors (non-blocking)
2. **Vite Dev Server**: Occasional HTML proxy errors (restart fixes)
3. **Commission Schema**: Some endpoints use old schema fields (needs migration)

### Blocking Issues

**None currently identified**

---

## Support & Documentation

### Key Documentation Files

1. **BBPS**: `docs/BBPS_OPERATORS_DYNAMIC_SYSTEM.md`
2. **BBPS Testing**: `docs/BBPS_TESTING_GUIDE.md`
3. **Eko Integration**: `docs/EKO_PRODUCTION_READY.md`
4. **AEPS Daily Auth**: `docs/AEPS_DAILY_AUTH.md`
5. **RD Device**: `docs/RD_DEVICE_SETUP.md`
6. **Production Credentials**: `docs/PRODUCTION_CREDENTIALS_SETUP.md`
7. **JWT Configuration**: `docs/JWT_CONFIGURATION_GUIDE.md`
8. **Production Login**: `docs/PRODUCTION_LOGIN_SYSTEM.md`

### API Endpoints for Testing

```bash
# Eko Connection
GET /api/eko/test-connection

# AEPS Daily Auth
GET /api/aeps/daily-auth?userId=1
POST /api/aeps/daily-auth

# BBPS Test
GET /api/bbps/test-all-categories
POST /api/bbps/billers

# Wallet
GET /api/wallet/balance?userId=1
GET /api/wallet/transactions?userId=1
```

---

## Summary

✅ **All Services Implemented**  
✅ **Production Credentials Configured**  
✅ **IP Whitelisting Complete**  
✅ **Daily KYC System Active**  
✅ **RD Device Support Ready**  
✅ **Camera Support Available**  
✅ **BBPS Dynamic Operators (1,500+)**  
✅ **Receipt System Complete**  
✅ **Wallet & Commission System Active**  

**Status**: Ready for Production Deployment

**Next Step**: Complete systematic testing using this guide, then deploy to production.
