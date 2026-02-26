# AEPS Page Access Guide

**Date**: January 16, 2026  
**Status**: ✅ Available

## How to Access AEPS Page

### For Retailers

1. **Login** to the application as a retailer
2. **Navigate** to the dashboard
3. **Click** on "AEPS" in the left sidebar navigation
4. **URL**: `/aeps`

### Navigation Location

The AEPS link is available in:
- **RetailerDashboard** sidebar (between Dashboard and DMT)
- Icon: Fingerprint icon
- Label: "AEPS"

### Page Features

The AEPS page includes:
- **Cash Withdrawal**: Withdraw cash using Aadhaar authentication
- **Balance Enquiry**: Check account balance instantly
- **Mini Statement**: Get last 5 transactions
- **Aadhaar Pay**: Merchant payment via Aadhaar

### Requirements

1. **User must be logged in** as a retailer
2. **AEPS service must be activated** (complete onboarding first)
3. **RD Device** (fingerprint scanner) for biometric capture

### Troubleshooting

#### Issue: AEPS link not visible
**Solution**: Make sure you're logged in as a **retailer**. Admin and distributor dashboards don't have AEPS access.

#### Issue: Page not loading
**Possible causes**:
1. Server restart needed - wait 30 seconds and try again
2. Browser cache - clear cache and reload
3. JavaScript error - check browser console (F12)

#### Issue: "Complete onboarding" message
**Solution**: Click "Start Onboarding" and complete the 4-step KYC process:
1. Select services (AEPS, DMT, etc.)
2. Enter personal and business details
3. Upload required documents
4. Submit KYC

### Direct URL Access

You can also access the AEPS page directly:
```
https://your-domain.com/aeps
```

Or in development:
```
http://localhost:5173/aeps
```

### Page Structure

```
AEPS Page
├── Header (from RetailerDashboard)
├── Tabs
│   ├── Cash Withdrawal
│   ├── Balance Enquiry
│   ├── Mini Statement
│   └── Aadhaar Pay
├── Transaction Form
│   ├── Aadhaar Number
│   ├── Mobile Number
│   ├── Bank Selection
│   ├── Amount (if required)
│   └── Biometric Capture
└── Transaction History
```

### Related Pages

- **AEPS Onboarding**: `/aeps-onboarding` - Complete KYC to activate AEPS
- **Dashboard**: `/` - Main dashboard with wallet balance
- **Transactions**: `/transactions` - View all transaction history
- **Wallet**: `/wallet` - Manage wallet balance

### API Endpoints Used

- `POST /api/aeps/withdrawal` - Cash withdrawal
- `POST /api/aeps/balance` - Balance enquiry
- `POST /api/aeps/ministatement` - Mini statement
- `POST /api/aeps/aadharpay` - Aadhaar pay
- `GET /api/eko/onboarding-status` - Check if AEPS is activated

### Security

- All transactions require biometric authentication
- Aadhaar number is masked after entry
- Transaction data is encrypted
- Session timeout after 15 minutes of inactivity

---

**Note**: If you're still unable to access the AEPS page after following these steps, please check the server logs or contact support.
