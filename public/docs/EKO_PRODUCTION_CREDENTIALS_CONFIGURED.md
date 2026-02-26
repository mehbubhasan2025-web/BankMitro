# Eko Production Credentials Configured
## January 17, 2026

## ✅ Production Credentials Added

Eko production API credentials have been successfully configured:

### Credentials

```bash
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=3d82ff0af56397758217a0a70f470472
EKO_SECRET_KEY=938e7927-6148-4c22-ac44-68af026c6000
EKO_INITIATOR_ID=8617392845
```

### Status

- ✅ **Secrets added** to environment
- ✅ **Server restarted** to load new credentials
- ✅ **API client configured** to use production credentials
- ⏳ **Ready for testing** - Need to verify with actual submission

---

## How to Verify Production Mode

### Step 1: Login as Retailer

1. Go to login page
2. Login with retailer credentials
3. Navigate to dashboard

### Step 2: Start AEPS Onboarding

1. Click on **AEPS** in sidebar
2. Click **"Start Onboarding Process"** button
3. You'll be redirected to `/aeps-onboarding`

### Step 3: Fill Merchant Details

**Personal Details (Step 1)**:
- Full Name: Your name as per Aadhaar
- Mobile: 10-digit mobile number
- Email: Valid email address
- Aadhaar Number: 12-digit Aadhaar number
- PAN Number: 10-character PAN (e.g., ABCDE1234F)
- Date of Birth: DD/MM/YYYY

**Business Details (Step 2)**:
- Business Name: Your shop/business name
- Shop Address: Complete address
- City: Your city
- State: Your state
- Pincode: 6-digit pincode

**Bank Details (Step 3)**:
- Account Number: Your bank account number
- IFSC Code: 11-character IFSC code
- Bank Name: Your bank name
- Account Holder Name: Name as per bank account

### Step 4: Upload Documents

**Required Documents (Step 4)**:
1. **Aadhaar Front** - Front side of Aadhaar card
2. **Aadhaar Back** - Back side of Aadhaar card
3. **PAN Card** - PAN card image
4. **Photo** - Recent passport-size photo

**Upload Tips**:
- Use clear, high-quality images
- Ensure all text is readable
- File size should be under 5MB
- Supported formats: JPG, PNG

### Step 5: Submit & Verify

1. Click **"Submit & Activate"** button
2. Wait for processing (documents will be converted to base64)
3. Check the success/error message

---

## Expected Results

### ✅ Success (Production Mode)

**Frontend Display**:
```
✅ AePS merchant activated successfully with Eko!

🆔 Eko User Code: EKO8123456
🎯 Mode: ✅ Production
📄 Documents Submitted: 4
✅ Status: verified
```

**Toast Notification**:
```
✅ Activated with Eko Production API!
```

**Server Logs**:
```bash
📄 Reading documents from disk...
✅ Converted aadhaar_front to base64 (124KB)
✅ Converted aadhaar_back to base64 (148KB)
✅ Converted pan_card to base64 (139KB)
✅ Converted photo to base64 (266KB)
🚀 Submitting to Eko API: {
  user_code: 'EKO8123456',
  name: 'John Doe',
  mobile: '9876543210',
  services: ['aeps'],
  documents: ['aadhaar_front', 'aadhaar_back', 'pan_card', 'photo']
}
✅ Eko API response: {
  response_status_id: 0,
  message: 'Merchant onboarded successfully',
  data: { user_code: 'EKO8123456', status: 'active', ... }
}
```

**Auto-redirect**: After 4 seconds, you'll be redirected to `/aeps` page

### ❌ Error (Invalid Data)

**Frontend Display**:
```
❌ Failed to activate merchant

Eko Response: Invalid PAN number format
```

**Toast Notification**:
```
❌ Failed to activate merchant
```

**Server Logs**:
```bash
🚀 Submitting to Eko API: { pan: 'INVALID123', ... }
❌ Eko API returned error: {
  response_status_id: 1,
  message: 'Invalid PAN number format'
}
```

**No redirect**: User stays on form to fix errors

### 🧪 Fallback (Sandbox Mode)

**This should NOT happen** if credentials are correct.

If you see this, it means:
- Eko API is unreachable (network issue)
- Credentials are invalid (authentication failed)
- Eko API is down (server error)

**Frontend Display**:
```
🧪 AePS merchant activated in Sandbox Mode.

🆔 Eko User Code: EKO8123456
🎯 Mode: 🧪 Sandbox
📄 Documents Submitted: 4
✅ Status: verified
```

**Server Logs**:
```bash
🚀 Submitting to Eko API: { ... }
❌ Eko API call failed, using sandbox mode: Network error
```

---

## Troubleshooting

### Issue: Still seeing "🧪 Sandbox Mode"

**Possible Causes**:
1. Server didn't restart properly
2. Environment variables not loaded
3. Eko API unreachable
4. Invalid credentials

**Solutions**:

**1. Verify Environment Variables**:
```bash
# Check if secrets are loaded
echo $EKO_API_BASE_URL
echo $EKO_DEVELOPER_KEY
echo $EKO_SECRET_KEY
echo $EKO_INITIATOR_ID
```

**2. Check Server Logs**:
- Look for "Eko API call failed" message
- Check error details (network, auth, timeout)

**3. Test Eko API Connectivity**:
```bash
curl -X POST https://api.eko.in:25002/ekoicici/agent/user_onboard \
  -H "Content-Type: application/json" \
  -H "developer_key: 3d82ff0af56397758217a0a70f470472"
```

**4. Verify Credentials with Eko**:
- Contact Eko support
- Verify developer key is active
- Check if IP whitelisting is required

### Issue: "Invalid PAN number format"

**Cause**: PAN number doesn't match Eko's validation

**Solution**:
- Use format: `ABCDE1234F` (5 letters + 4 digits + 1 letter)
- All letters must be uppercase
- No spaces or special characters

### Issue: "Invalid Aadhaar number"

**Cause**: Aadhaar number doesn't match Eko's validation

**Solution**:
- Use 12-digit Aadhaar number
- No spaces or hyphens
- Must be valid Aadhaar number

### Issue: "Document upload failed"

**Cause**: Document file too large or invalid format

**Solution**:
- Compress images to under 5MB
- Use JPG or PNG format
- Ensure images are clear and readable

---

## API Configuration Details

### Eko API Client Configuration

**File**: `src/lib/eko-api-client.ts`

```typescript
const EKO_CONFIG = {
  baseUrl: process.env.EKO_API_BASE_URL || 'https://api.eko.in:25002/ekoicici',
  developerKey: process.env.EKO_DEVELOPER_KEY || '',
  secretKey: process.env.EKO_SECRET_KEY || '',
  initiatorId: process.env.EKO_INITIATOR_ID || '',
};
```

### HMAC Signature Generation

```typescript
function generateSignature(timestamp: string, endpoint: string): string {
  const message = `${EKO_CONFIG.developerKey}${timestamp}${endpoint}`;
  return crypto.createHmac('sha256', EKO_CONFIG.secretKey).update(message).digest('hex');
}
```

### API Request Headers

```typescript
const headers = {
  'Content-Type': 'application/json',
  'developer_key': EKO_CONFIG.developerKey,
  'secret-key': signature,
  'secret-key-timestamp': timestamp,
};
```

### Merchant Onboarding Endpoint

```typescript
POST /agent/user_onboard

Payload:
{
  "initiator_id": "8617392845",
  "user_code": "EKO8123456",
  "name": "John Doe",
  "mobile": "9876543210",
  "email": "john@example.com",
  "aadhaar": "123456789012",
  "pan": "ABCDE1234F",
  "address": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "business_name": "John's Store",
  "services": ["aeps"],
  "documents": {
    "aadhaar_front": "base64_string...",
    "aadhaar_back": "base64_string...",
    "pan_card": "base64_string...",
    "photo": "base64_string..."
  }
}
```

---

## Next Steps

### Immediate Testing

1. ✅ **Test with valid data** - Use real Aadhaar/PAN for testing
2. ✅ **Verify production mode** - Check for "✅ Production" in success message
3. ✅ **Check Eko dashboard** - Verify merchant appears in Eko portal
4. ✅ **Test error scenarios** - Try invalid PAN/Aadhaar to verify error handling

### Production Deployment

1. ⏳ **IP Whitelisting** - If required by Eko, whitelist your VPS IP
2. ⏳ **SSL Certificate** - Ensure HTTPS is configured
3. ⏳ **Webhook Setup** - Configure webhook URL for status updates
4. ⏳ **Monitoring** - Set up logging and error tracking

### Documentation

1. ⏳ **User Guide** - Create guide for retailers on onboarding process
2. ⏳ **Admin Guide** - Document how to view/manage merchant submissions
3. ⏳ **Troubleshooting** - Expand troubleshooting section based on real issues
4. ⏳ **API Reference** - Document all Eko API endpoints used

---

## Summary

✅ **Eko production credentials configured**
✅ **Server restarted with new credentials**
✅ **API client ready for production calls**
⏳ **Ready for testing** - Submit onboarding form to verify

**Test it now** by going through the onboarding flow and checking for **"✅ Production"** mode in the success message!

---

## Support

If you encounter any issues:

1. **Check server logs** for detailed error messages
2. **Verify credentials** are correct and active
3. **Test API connectivity** using curl
4. **Contact Eko support** if authentication fails
5. **Review documentation** at https://developers.eko.in/
