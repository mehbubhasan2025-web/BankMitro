# Bank Mitro - Quick Start Guide

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Eko API

**Get Your Credentials:**
1. Visit https://developers.eko.in/
2. Register and complete KYC
3. Get your API credentials from dashboard

**Update `.env` file:**

```bash
# Eko AEPS API Configuration
# Start with staging for testing
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
EKO_DEVELOPER_KEY=your_developer_key_here
EKO_SECRET_KEY=your_secret_key_here
EKO_INITIATOR_ID=your_initiator_id_here
EKO_USER_CODE=your_user_code_here
EKO_ENCRYPTION_KEY=your_encryption_key_here
```

### 3. Start Development Server

```bash
npm run dev
```

Application will be available at: http://localhost:5173

## 💻 Using the Application

### Retailer Dashboard

**Login as Retailer:**
- Navigate to the retailer dashboard
- Access AEPS transactions page

**Get Eko Onboarding:**
- Click the "Get Eko Onboarding" button on the dashboard
- Opens Eko Developer Portal (https://developers.eko.in/)
- Complete merchant registration and KYC
- Receive production API credentials
- Update `.env` file with production credentials

**Perform AEPS Transaction:**
1. **Check Device Connection** - Click USB icon to connect device
2. **Select Transaction Type** - Choose from tabs:
   - Cash Withdrawal
   - Balance Enquiry
   - Mini Statement
   - Aadhaar Pay
3. **Enter Customer Details:**
   - Aadhaar Number (12 digits)
   - Mobile Number (10 digits)
   - Select Bank (or use quick-select buttons)
   - Amount (for withdrawal/Aadhaar Pay: ₹100-₹10,000 in ₹50 multiples)
4. **Capture Biometric:**
   - Use Fingerprint Scanner (left panel)
   - OR use Iris Scanner (right panel)
5. **Review & Confirm** - Check details in confirmation dialog
6. **View Result** - Transaction success/failure with details

### Admin Panel

**Access Admin Features:**
- User Management - Add/edit/suspend users
- Network View - See distributor-retailer hierarchy
- Commission Management - Configure rates and process payouts

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run type-check   # Check TypeScript types
npm run lint         # Lint code
npm run test         # Run tests
```

### Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn UI components
│   └── ...              # Custom components
├── layouts/
│   ├── RetailerDashboard.tsx  # Retailer layout
│   └── RootLayout.tsx         # Main layout
├── lib/
│   ├── eko-client.ts    # Eko API client
│   └── utils.ts         # Utilities
├── pages/
│   ├── admin/           # Admin pages
│   ├── aeps.tsx         # AEPS transactions
│   ├── wallet.tsx       # Wallet management
│   ├── reports.tsx      # Reports & analytics
│   ├── profile.tsx      # Profile settings
│   └── support.tsx      # Support center
├── server/
│   └── api/
│       └── aeps/        # AEPS API routes
└── styles/
    └── globals.css      # Global styles
```

## 🔐 API Endpoints

### AEPS Transactions

**Cash Withdrawal:**
```bash
POST /api/aeps/cash-withdrawal
Body: { aadhaarNumber, mobileNumber, bankCode, amount, biometricData, biometricType }
```

**Balance Enquiry:**
```bash
POST /api/aeps/balance-enquiry
Body: { aadhaarNumber, mobileNumber, bankCode, biometricData, biometricType }
```

**Mini Statement:**
```bash
POST /api/aeps/mini-statement
Body: { aadhaarNumber, mobileNumber, bankCode, biometricData, biometricType }
```

**Aadhaar Pay:**
```bash
POST /api/aeps/aadhaar-pay
Body: { aadhaarNumber, mobileNumber, bankCode, amount, biometricData, biometricType }
```

## 🛡️ Security

**Best Practices:**
- ✅ API credentials stored in backend only
- ✅ HMAC-SHA256 request signing
- ✅ Biometric data encryption
- ✅ Amount validation
- ✅ Error handling without exposing sensitive data

**Never expose in frontend:**
- ❌ EKO_SECRET_KEY
- ❌ EKO_DEVELOPER_KEY
- ❌ EKO_ENCRYPTION_KEY

## 📊 Testing

### Staging Environment

**Use staging URL for testing:**
```bash
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
```

**Test Credentials:**
- Get test credentials from Eko developer portal
- Use test Aadhaar numbers provided by Eko
- Test all transaction types before going live

### Testing Checklist

- [ ] Cash withdrawal with valid amount
- [ ] Cash withdrawal with invalid amount (should fail validation)
- [ ] Balance enquiry
- [ ] Mini statement retrieval
- [ ] Aadhaar Pay transaction
- [ ] Invalid Aadhaar number (should fail)
- [ ] Invalid bank code (should fail)
- [ ] Missing biometric data (should fail)
- [ ] Network error handling
- [ ] Device connection status

## 🚀 Production Deployment

### Pre-deployment Checklist

**1. Credentials:**
- [ ] Production API credentials configured
- [ ] Secret keys stored securely
- [ ] Environment variables set correctly

**2. Device Integration:**
- [ ] Real biometric device SDK integrated
- [ ] Device drivers installed
- [ ] Device connection tested

**3. Security:**
- [ ] HTTPS enabled
- [ ] API keys not exposed in frontend
- [ ] Request/response logging configured
- [ ] Error messages don't leak sensitive data

**4. Compliance:**
- [ ] KYC verification completed
- [ ] NPCI guidelines followed
- [ ] Data privacy policies in place
- [ ] Transaction limits configured

### Switch to Production

**Update `.env` file:**
```bash
# Production URL
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici

# Production credentials
EKO_DEVELOPER_KEY=your_production_key
EKO_SECRET_KEY=your_production_secret
# ... other production credentials
```

**Build for production:**
```bash
npm run build
```

**Deploy:**
- Upload `dist/` folder to your server
- Configure environment variables on server
- Enable HTTPS
- Test thoroughly before going live

## 📚 Documentation

**Detailed Guides:**
- `docs/EKO_API_INTEGRATION.md` - Complete Eko API integration guide
- `README.md` - Project overview and features

**External Resources:**
- [Eko Developer Portal](https://developers.eko.in/)
- [NPCI AEPS Guidelines](https://www.npci.org.in/what-we-do/aeps/product-overview)
- [Mantra Device SDK](https://www.mantratec.com/)

## ❓ Troubleshooting

### Common Issues

**1. Authentication Failed**
- Check developer key and secret key are correct
- Verify timestamp is current
- Ensure signature generation is correct

**2. Transaction Failed**
- Verify Aadhaar number is valid (12 digits)
- Check bank code is correct
- Ensure biometric data is properly encoded
- Verify amount is within limits (₹100-₹10,000 in ₹50 multiples)

**3. Device Not Connected**
- Check USB connection
- Install device drivers
- Verify device SDK is integrated
- Click "Connect Device" button

**4. Network Error**
- Check internet connection
- Verify API URL is correct
- Check firewall settings
- Ensure server is running

## 📞 Support

**Eko Support:**
- Email: support@eko.in
- Documentation: https://developers.eko.in/docs

**Application Issues:**
- Check logs in browser console
- Review error messages
- Verify environment configuration
- Test with staging credentials first

## 📝 License

This project is subject to Eko's terms of service and API usage policies.
