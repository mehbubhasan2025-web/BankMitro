# Eko API Credentials Configuration Guide

**Date**: February 22, 2026  
**Status**: 🔧 **CONFIGURATION REQUIRED**  
**Priority**: Critical for AEPS, DMT, and Merchant Onboarding

---

## 🎯 Overview

This guide will help you configure proper Eko API credentials for:
- **Merchant Onboarding** - Register merchants for AEPS services
- **AEPS** - Aadhaar Enabled Payment System (Cash Withdrawal, Balance Enquiry, Mini Statement)
- **DMT** - Domestic Money Transfer

---

## 🔑 Required Eko Credentials

### 1. Production Credentials (Live Transactions)

You need to obtain these from Eko India:

| Credential | Description | Example Format |
|------------|-------------|----------------|
| **EKO_API_BASE_URL** | Production API endpoint | `https://api.eko.in:25002/ekoicici` |
| **EKO_DEVELOPER_KEY** | Your developer key | `becbbce45f79c6f5109f848acd540567` |
| **EKO_SECRET_KEY** | Secret key for authentication | `f74c50a1-f705-4634-9cda-30a477df545b` |
| **EKO_INITIATOR_ID** | Your initiator/partner ID | `9962981729` |

### 2. Sandbox Credentials (Testing)

For testing purposes, use Eko's sandbox environment:

| Credential | Sandbox Value |
|------------|---------------|
| **EKO_API_BASE_URL** | `https://staging.eko.in:25002/ekoicici` |
| **EKO_DEVELOPER_KEY** | Provided by Eko during sandbox registration |
| **EKO_SECRET_KEY** | Provided by Eko during sandbox registration |
| **EKO_INITIATOR_ID** | Your sandbox initiator ID |

---

## 📝 Current Configuration Status

### Configured Secrets

✅ **Currently Configured** (from secrets):
1. `EKO_API_BASE_URL`
2. `EKO_DEVELOPER_KEY`
3. `EKO_SECRET_KEY`
4. `EKO_INITIATOR_ID`

### Where Credentials Are Used

**Merchant Onboarding**:
- File: `src/server/api/eko/merchant-onboard/POST.ts`
- Uses: `ekoApiClient` from `src/lib/eko-api-client.ts`
- Credentials: All 4 required

**AEPS Services**:
- Files: `src/server/api/aeps/*.ts`
- Uses: `ekoApiClient`
- Credentials: All 4 required

**DMT Services**:
- Files: `src/server/api/dmt/*.ts`
- Uses: `ekoApiClient`
- Credentials: All 4 required

---

## ⚙️ How to Configure Credentials

### Method 1: Using Airo Platform (Recommended)

1. **Go to Settings** in the Airo platform
2. **Navigate to Secrets** section
3. **Add/Update the following secrets**:

```
EKO_API_BASE_URL = https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY = your_developer_key_here
EKO_SECRET_KEY = your_secret_key_here
EKO_INITIATOR_ID = your_initiator_id_here
```

4. **Save** the secrets
5. **Restart** the application

### Method 2: Using .env File (Local Development)

1. **Create/Edit** `.env` file in project root
2. **Add the following**:

```env
# Eko API Configuration
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=your_developer_key_here
EKO_SECRET_KEY=your_secret_key_here
EKO_INITIATOR_ID=your_initiator_id_here
```

3. **Save** the file
4. **Restart** the development server: `npm run dev`

---

## 📦 How to Get Eko Credentials

### Step 1: Register with Eko India

1. **Visit**: [https://eko.in/](https://eko.in/)
2. **Contact**: Eko sales team
3. **Request**: API access for AEPS, DMT services
4. **Provide**: Your business details, documents

### Step 2: Complete KYC Process

1. **Submit**: Business registration documents
2. **Submit**: PAN card, GST certificate
3. **Submit**: Bank account details
4. **Wait**: For Eko verification (2-5 business days)

### Step 3: Receive Credentials

Once approved, Eko will provide:
- Developer Key
- Secret Key
- Initiator ID
- API documentation
- Sandbox access (for testing)

### Step 4: Test in Sandbox

1. **Configure** sandbox credentials
2. **Test** all services (AEPS, DMT, Onboarding)
3. **Verify** transactions work correctly
4. **Request** production access

### Step 5: Go Live

1. **Switch** to production credentials
2. **Update** secrets in platform
3. **Test** with small transactions
4. **Monitor** for any issues
5. **Go live** with full services

---

## 📊 Testing Eko Configuration

### Test 1: Check Eko Connection

**Endpoint**: `GET /api/eko/check-mode`

**Expected Response**:
```json
{
  "success": true,
  "mode": "production",
  "message": "Eko API is configured for production"
}
```

### Test 2: Test Eko API Connection

**Endpoint**: `GET /api/eko/test-connection`

**Expected Response**:
```json
{
  "success": true,
  "message": "Eko API connection successful",
  "data": {
    "status": "active",
    "balance": 50000.00
  }
}
```

### Test 3: Verify Mobile Number

**Endpoint**: `POST /api/eko/verify-mobile`

**Request**:
```json
{
  "mobile": "9876543210"
}
```

**Expected Response**:
```json
{
  "success": true,
  "message": "Mobile number verified",
  "data": {
    "mobile": "9876543210",
    "registered": false
  }
}
```

---

## 🔐 Security Best Practices

### 1. Never Commit Credentials

❌ **DON'T**:
```javascript
const EKO_SECRET_KEY = 'f74c50a1-f705-4634-9cda-30a477df545b';
```

✅ **DO**:
```javascript
import { getSecret } from '#airo/secrets';
const EKO_SECRET_KEY = getSecret('EKO_SECRET_KEY');
```

### 2. Use Environment-Specific Credentials

- **Development**: Use sandbox credentials
- **Staging**: Use sandbox credentials
- **Production**: Use production credentials

### 3. Rotate Credentials Regularly

- Change credentials every 90 days
- Update in secrets management
- Test after rotation

### 4. Monitor API Usage

- Track API calls
- Monitor for unusual activity
- Set up alerts for failures

---

## 🛠️ Troubleshooting

### Issue 1: "Invalid Developer Key"

**Cause**: Wrong or expired developer key

**Solution**:
1. Verify `EKO_DEVELOPER_KEY` is correct
2. Check if key has expired
3. Contact Eko support for new key

### Issue 2: "Authentication Failed"

**Cause**: Wrong secret key or signature mismatch

**Solution**:
1. Verify `EKO_SECRET_KEY` is correct
2. Check signature generation logic
3. Ensure timestamp is correct

### Issue 3: "Initiator Not Found"

**Cause**: Wrong initiator ID

**Solution**:
1. Verify `EKO_INITIATOR_ID` is correct
2. Check if initiator is active
3. Contact Eko support

### Issue 4: "Service Not Enabled"

**Cause**: Service not activated for your account

**Solution**:
1. Contact Eko support
2. Request service activation
3. Complete required KYC/documentation

### Issue 5: "Insufficient Balance"

**Cause**: Low balance in Eko wallet

**Solution**:
1. Check balance: `GET /api/eko/check-balance`
2. Add funds to Eko wallet
3. Contact Eko for payment details

---

## 📝 Configuration Checklist

### Pre-Production Checklist

- [ ] Registered with Eko India
- [ ] Completed KYC process
- [ ] Received production credentials
- [ ] Tested in sandbox environment
- [ ] Configured production credentials in secrets
- [ ] Tested Eko connection
- [ ] Tested AEPS services
- [ ] Tested DMT services
- [ ] Tested merchant onboarding
- [ ] Set up monitoring and alerts
- [ ] Documented credentials securely
- [ ] Trained team on Eko services

### Post-Production Checklist

- [ ] Monitor API calls daily
- [ ] Check transaction success rates
- [ ] Monitor Eko wallet balance
- [ ] Review error logs
- [ ] Test services weekly
- [ ] Rotate credentials quarterly
- [ ] Keep Eko contact updated
- [ ] Maintain backup credentials

---

## 📞 Eko Support Contacts

**Eko India Contact Information**:

- **Website**: [https://eko.in/](https://eko.in/)
- **Support Email**: support@eko.in
- **Sales Email**: sales@eko.in
- **Phone**: +91-11-4084-5000
- **Address**: Eko India Financial Services Pvt. Ltd., New Delhi

**Support Hours**:
- Monday - Friday: 9:00 AM - 6:00 PM IST
- Saturday: 9:00 AM - 1:00 PM IST
- Sunday: Closed

**Emergency Support**:
- For critical issues, use emergency support number
- Available 24/7 for production issues

---

## 📚 Additional Resources

### Eko API Documentation

- **Main Docs**: [https://developers.eko.in/](https://developers.eko.in/)
- **AEPS Guide**: [https://developers.eko.in/docs/aeps](https://developers.eko.in/docs/aeps)
- **DMT Guide**: [https://developers.eko.in/docs/dmt](https://developers.eko.in/docs/dmt)
- **Onboarding Guide**: [https://developers.eko.in/docs/onboarding](https://developers.eko.in/docs/onboarding)

### Internal Documentation

- `docs/EKO_INTEGRATION_COMPLETE.md` - Integration details
- `docs/EKO_PRODUCTION_READY.md` - Production setup
- `docs/EKO_TESTING_GUIDE.md` - Testing procedures
- `docs/AEPS_MERCHANT_ONBOARDING_PAGE.md` - Onboarding flow

---

## ✅ Quick Start (For Testing)

### Using Sandbox Credentials

If you want to test immediately without production credentials:

1. **Request Sandbox Access** from Eko
2. **Configure Sandbox Credentials**:

```env
EKO_API_BASE_URL=https://staging.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=sandbox_developer_key
EKO_SECRET_KEY=sandbox_secret_key
EKO_INITIATOR_ID=sandbox_initiator_id
```

3. **Test Services**:
   - Merchant Onboarding: `/aeps-onboarding`
   - AEPS: `/aeps`
   - DMT: `/dmt`

4. **Use Test Data**:
   - Test Aadhaar: `999999990019`
   - Test Mobile: `9999999999`
   - Test Amount: `100.00`

---

## 🚀 Next Steps

1. **Configure Credentials** using Method 1 or Method 2 above
2. **Test Connection** using the test endpoints
3. **Test Each Service**:
   - Merchant Onboarding
   - AEPS (Cash Withdrawal, Balance Enquiry)
   - DMT (Money Transfer)
4. **Monitor Logs** for any errors
5. **Go Live** once testing is successful

---

**Configuration Status**: 🔧 **PENDING**  
**Action Required**: Configure Eko production credentials  
**Priority**: High - Required for AEPS, DMT, and Merchant Onboarding  
**Estimated Time**: 15 minutes (if credentials available)

---

**Last Updated**: February 22, 2026  
**Document Version**: 1.0  
**Maintained By**: Development Team
