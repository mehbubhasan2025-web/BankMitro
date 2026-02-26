# Eko Credentials - Quick Setup Guide

**⚡ Fast Configuration in 5 Minutes**

---

## 🔑 Required Credentials

You need **4 credentials** from Eko India:

```
1. EKO_API_BASE_URL
2. EKO_DEVELOPER_KEY
3. EKO_SECRET_KEY
4. EKO_INITIATOR_ID
```

---

## ⚙️ Configuration Methods

### Option A: Via Airo Platform (Recommended)

1. **Open Settings** → **Secrets**
2. **Add these 4 secrets**:

| Secret Name | Value |
|-------------|-------|
| `EKO_API_BASE_URL` | `https://api.eko.in:25002/ekoicici` |
| `EKO_DEVELOPER_KEY` | Your developer key from Eko |
| `EKO_SECRET_KEY` | Your secret key from Eko |
| `EKO_INITIATOR_ID` | Your initiator ID from Eko |

3. **Save** and **Restart** the app

### Option B: Via .env File (Local)

1. **Create/Edit** `.env` file
2. **Add**:

```env
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=your_key_here
EKO_SECRET_KEY=your_secret_here
EKO_INITIATOR_ID=your_id_here
```

3. **Restart**: `npm run dev`

---

## 🧪 Test Configuration

### Test 1: Check Connection
```bash
GET /api/eko/check-mode
```

**Expected**: `{"success": true, "mode": "production"}`

### Test 2: Verify API
```bash
GET /api/eko/test-connection
```

**Expected**: `{"success": true, "message": "Eko API connection successful"}`

---

## 📦 Don't Have Credentials?

### For Testing (Sandbox)

Contact Eko for sandbox access:
- **Email**: support@eko.in
- **Phone**: +91-11-4084-5000

Use sandbox URL:
```
EKO_API_BASE_URL=https://staging.eko.in:25002/ekoicici
```

### For Production

1. **Register**: Visit [eko.in](https://eko.in)
2. **Submit**: Business KYC documents
3. **Wait**: 2-5 business days
4. **Receive**: Production credentials via email

---

## ✅ What Works After Configuration

- ✅ **Merchant Onboarding** - Register merchants for AEPS
- ✅ **AEPS Services** - Cash withdrawal, balance enquiry, mini statement
- ✅ **DMT Services** - Money transfer to bank accounts
- ✅ **Daily Authentication** - Biometric authentication for agents

---

## 🚨 Current Status

**Credentials**: ✅ Already configured in secrets  
**Status**: Ready to use (if valid credentials)  
**Action**: Verify credentials are correct for your Eko account

---

## 📞 Need Help?

**Eko Support**:
- Email: support@eko.in
- Phone: +91-11-4084-5000

**Documentation**:
- Full Guide: `docs/EKO_CREDENTIALS_CONFIGURATION.md`
- Eko Docs: [developers.eko.in](https://developers.eko.in)

---

**Setup Time**: 5 minutes (if credentials available)  
**Difficulty**: Easy  
**Priority**: High - Required for AEPS/DMT functionality
