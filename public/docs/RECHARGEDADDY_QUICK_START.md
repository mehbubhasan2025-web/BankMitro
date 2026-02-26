# RechargeDaddy Integration - Quick Start Guide

## 🚀 Quick Setup (5 Minutes)

### Step 1: Verify Credentials ✅

Your RechargeDaddy credentials are already configured:
- ✅ `RECHARGEDADDY_API_KEY`
- ✅ `RECHARGEDADDY_BASE_URL`
- ✅ `RECHARGEDADDY_MEMBER_ID`

### Step 2: Test API Connection

**Open in browser:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/rechargedaddy/test
```

**Expected Response:**
```json
{
  "success": true,
  "message": "RechargeDaddy API connection successful",
  "data": {
    "configured": true,
    "balance": "1000.00"
  }
}
```

### Step 3: Configure Webhook

**In RechargeDaddy Dashboard:**
1. Go to Settings → Webhooks
2. Add webhook URL:
   ```
   https://a7oe12i1t4.preview.c24.airoapp.ai/api/webhooks/rechargedaddy
   ```
3. Enable notifications
4. Save

### Step 4: Test Transaction

**Test Mobile Recharge:**
1. Login as Retailer
2. Go to Recharge page
3. Enter mobile: `9999999999`
4. Select operator: `Airtel`
5. Amount: `₹10`
6. Click "Recharge Now"

**Expected:**
- ✅ Wallet deducted
- ✅ Transaction created
- ✅ Success message
- ✅ Webhook received (within 30 seconds)
- ✅ Commission credited

## 📋 What's Integrated

### Services
- ✅ **Mobile Recharge** - All operators (Airtel, Jio, VI, BSNL, MTNL)
- ✅ **DTH Recharge** - All operators (Tata Sky, Dish TV, etc.)
- ✅ **BBPS** - Bill payments (Electricity, Water, Gas, etc.)

### Features
- ✅ **Real-time transactions** via RechargeDaddy API
- ✅ **Automatic wallet management** (debit on initiate, refund on fail)
- ✅ **Webhook processing** for status updates
- ✅ **Commission calculation** (package-based + operator-specific)
- ✅ **Error handling** with automatic refunds
- ✅ **Transaction tracking** with external reference IDs

## 🔧 API Endpoints

### Recharge
```
POST /api/recharge/process
{
  "mobile": "9999999999",
  "operator": "airtel",
  "amount": 100,
  "serviceType": "mobile"
}
```

### DTH
```
POST /api/recharge/process
{
  "mobile": "123456789",
  "operator": "tata_sky",
  "amount": 500,
  "serviceType": "dth",
  "customerId": "123456789"
}
```

### BBPS
```
POST /api/bbps/pay-bill
{
  "billerId": "BILLER123",
  "customerParams": {
    "account_number": "1234567890"
  },
  "amount": 1000,
  "category": "electricity"
}
```

### Webhook
```
POST /api/webhooks/rechargedaddy
{
  "txn_id": "TXN123456789",
  "status": "success",
  "operator_ref": "OP987654321",
  "amount": "100",
  "message": "Transaction successful"
}
```

## 💰 Commission Flow

### How It Works

1. **Transaction Initiated**
   - User performs recharge/DTH/BBPS
   - Wallet debited immediately
   - Transaction created with status "pending"

2. **RechargeDaddy API Called**
   - Request sent to RechargeDaddy
   - External transaction ID stored
   - Response status updated

3. **Webhook Received** (async)
   - RechargeDaddy sends status update
   - Transaction status updated
   - Commission calculated

4. **Commission Credited**
   - Package-based rates checked first
   - Operator-specific rates applied (for recharge/DTH)
   - Generic rates for other services
   - Commission credited to wallet

### Commission Configuration

**Package-Based (Recommended):**
- Create commission package in Super Admin
- Configure operator-wise rates
- Assign package to users
- Automatic commission calculation

**Example Package:**
```json
{
  "recharge": {
    "airtel": {
      "type": "commission",
      "rateType": "percentage",
      "rateValue": "2.0",
      "minAmount": 10,
      "maxAmount": 10000
    },
    "jio": {
      "type": "commission",
      "rateType": "percentage",
      "rateValue": "1.5",
      "minAmount": 10,
      "maxAmount": 10000
    }
  },
  "dth": {
    "tata_sky": {
      "type": "commission",
      "rateType": "percentage",
      "rateValue": "1.0",
      "minAmount": 100,
      "maxAmount": 10000
    }
  },
  "bbps": {
    "type": "commission",
    "rateType": "percentage",
    "rateValue": "0.5",
    "minAmount": 100,
    "maxAmount": 50000
  }
}
```

## 🔍 Testing Checklist

### Quick Tests
- [ ] API connection test passes
- [ ] Webhook URL configured
- [ ] Mobile recharge works
- [ ] DTH recharge works
- [ ] BBPS payment works
- [ ] Commission credited correctly
- [ ] Failed transaction refunded

### Detailed Tests
See `RECHARGEDADDY_TESTING_GUIDE.md` for comprehensive testing.

## 📊 Monitoring

### Key Metrics
- **Transaction Success Rate:** >95% (target)
- **API Response Time:** <3 seconds (target)
- **Webhook Delivery:** 100% (target)
- **Commission Accuracy:** 100% (target)

### Check Logs
```bash
# View RechargeDaddy API logs
grep "RechargeDaddy" /var/log/app.log

# View webhook logs
grep "RechargeDaddy Webhook" /var/log/app.log

# View commission logs
grep "Commission" /var/log/app.log
```

## 🐛 Troubleshooting

### Issue: API Connection Failed
**Solution:** Verify credentials in secrets, check RechargeDaddy API status

### Issue: Webhook Not Received
**Solution:** Check webhook URL in RechargeDaddy dashboard, verify endpoint is accessible

### Issue: Commission Not Credited
**Solution:** Check if user has commission package assigned, verify package configuration

### Issue: Transaction Failed
**Solution:** Check wallet balance, verify operator/biller details, review API error logs

## 📚 Documentation

### Full Documentation
- **API Integration:** `RECHARGEDADDY_API_INTEGRATION.md`
- **Implementation Summary:** `RECHARGEDADDY_IMPLEMENTATION_SUMMARY.md`
- **Testing Guide:** `RECHARGEDADDY_TESTING_GUIDE.md`
- **Quick Start:** This document

### Code Locations
- **API Client:** `src/lib/rechargedaddy-client.ts`
- **Recharge Endpoint:** `src/server/api/recharge/process/POST.ts`
- **BBPS Endpoint:** `src/server/api/bbps/pay-bill/POST.ts`
- **Webhook Handler:** `src/server/api/webhooks/rechargedaddy/POST.ts`
- **Test Endpoint:** `src/server/api/rechargedaddy/test/GET.ts`

## 🎯 Next Steps

### Immediate
1. ✅ Test API connection
2. ✅ Configure webhook URL
3. ✅ Perform test transaction
4. ✅ Verify commission credited

### Before Production
1. Complete all test cases
2. Configure commission packages
3. Update webhook URL to production domain
4. Test with production credentials
5. Monitor for 24 hours
6. Go live

## 🆘 Support

### RechargeDaddy Support
- **Email:** support@rechargedaddy.com
- **Dashboard:** [Your RechargeDaddy dashboard URL]

### Internal Support
- Check server logs
- Review transaction records
- Test with small amounts
- Contact development team if needed

## ✅ Success Criteria

**Integration is successful when:**
- ✅ API connection test passes
- ✅ Test transactions complete successfully
- ✅ Webhooks received and processed
- ✅ Commission calculated correctly
- ✅ Failed transactions refunded automatically
- ✅ No wallet discrepancies
- ✅ Transaction success rate >95%

---

**Status:** 🟢 Ready for Testing

**Last Updated:** January 11, 2026
