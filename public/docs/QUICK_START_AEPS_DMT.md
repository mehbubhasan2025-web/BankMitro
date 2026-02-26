# Quick Start: AEPS Mode Check & DMT Sender Management

**Date:** January 17, 2026

## 🚀 Quick Summary

Two new features implemented:

### 1. AEPS Mode Indicator ✅

**What:** Visual badge showing Production vs Sandbox mode on AEPS pages

**Where to see it:**
- Navigate to `/aeps` or `/aeps-onboarding`
- Look at top-right corner for badge
- Read alert banner below header

**Badge Colors:**
- 🟢 **Green with checkmark** = Production Mode (real Eko API)
- ⚪ **Gray with flask** = Sandbox Mode (mock responses)

### 2. DMT Sender Verification & Registration ✅

**What:** Real Eko API integration for DMT sender management

**Features:**
- Verify existing senders by mobile number
- Register new senders with name
- Display sender limits (₹25,000 default)
- Automatic beneficiary loading

---

## 📍 How to Check AEPS Mode

### Option 1: Visual (Easiest)

1. Open `/aeps` or `/aeps-onboarding` page
2. Check badge in top-right corner
3. Read alert message

### Option 2: API Call

```bash
curl http://localhost:5000/api/eko/check-mode
```

**Response:**
```json
{
  "success": true,
  "mode": "production",  // or "sandbox"
  "status": {
    "message": "✅ Production mode active - Using real Eko API"
  }
}
```

### Option 3: Browser Console

```javascript
fetch('/api/eko/check-mode')
  .then(r => r.json())
  .then(d => console.log('Mode:', d.mode));
```

---

## 👥 How to Use DMT Sender Features

### Verify Existing Sender

1. Go to `/dmt` page
2. Enter mobile number (10 digits, starts with 6-9)
3. Click "Verify Sender"
4. If found: See sender details and limits
5. If not found: Registration form appears

### Register New Sender

1. After "Sender not found" message
2. Enter sender name (minimum 3 characters)
3. Click "Register Sender"
4. Success: Sender registered with ₹25,000 limit
5. Beneficiary list loads automatically

---

## 🛠️ API Endpoints

### Check AEPS Mode

```bash
GET /api/eko/check-mode

# No authentication required
# Returns: mode, credentials (masked), status
```

### Verify DMT Sender

```bash
POST /api/dmt/verify-sender
Content-Type: application/json

{
  "mobile": "9876543210"
}

# Returns: exists (true/false), sender data if found
```

### Register DMT Sender

```bash
POST /api/dmt/register-sender
Content-Type: application/json

{
  "mobile": "9876543210",
  "name": "Rajesh Kumar"
}

# Returns: sender data with limits
```

---

## ⚙️ Configuration

### Enable Production Mode

**Required Secrets (all 4):**

```bash
EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=your_developer_key
EKO_SECRET_KEY=your_secret_key
EKO_INITIATOR_ID=your_initiator_id
```

**How to add:**
1. Go to Settings → Secrets
2. Add all 4 credentials
3. Refresh AEPS page
4. Badge should show "Production Mode"

### Use Sandbox Mode

- Remove Eko credentials (or leave them empty)
- System automatically uses sandbox
- Badge shows "Sandbox Mode"

---

## ✅ Testing Checklist

### AEPS Mode Indicator

- [ ] Navigate to `/aeps` page
- [ ] Badge appears in top-right corner
- [ ] Alert banner shows mode message
- [ ] Call `/api/eko/check-mode` endpoint
- [ ] Response shows correct mode

### DMT Sender Verification

- [ ] Navigate to `/dmt` page
- [ ] Enter valid mobile number
- [ ] Click "Verify Sender"
- [ ] See appropriate message (found/not found)
- [ ] If not found, registration form appears

### DMT Sender Registration

- [ ] Enter mobile number (new sender)
- [ ] Click "Verify Sender" (should say not found)
- [ ] Enter name in registration form
- [ ] Click "Register Sender"
- [ ] Success toast shows with limit amount
- [ ] Sender card appears with details

---

## 🐞 Troubleshooting

### Badge shows "Sandbox" but I configured credentials

**Fix:**
- Verify ALL 4 credentials are set (not just 3)
- Check for typos in secret names
- Restart server after adding secrets
- Check browser console for errors

### "Failed to verify sender" error

**Fix:**
- Check Eko credentials are configured
- Verify mobile number format (10 digits, 6-9)
- Check server logs for detailed error
- Ensure Eko API is accessible

### Sender registration fails

**Fix:**
- Name must be at least 3 characters
- Check if sender already exists (verify first)
- Verify initiator_id is correct
- Check server logs for Eko API response

---

## 📚 Full Documentation

For detailed implementation guide, see:
`docs/AEPS_MODE_INDICATOR_AND_DMT_FIXES.md`

---

## 📝 Summary

**Files Created:**
- `src/server/api/eko/check-mode/GET.ts`

**Files Updated:**
- `src/server/api/dmt/verify-sender/POST.ts`
- `src/server/api/dmt/register-sender/POST.ts`
- `src/pages/aeps-optimized.tsx`
- `src/pages/aeps-onboarding.tsx`
- `src/pages/dmt.tsx`
- `src/lib/eko-api-client.ts`

**Status:** ✅ Production Ready

---

**Last Updated:** January 17, 2026
