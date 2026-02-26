# BBPS Testing Guide - Verify All Operators

**Date**: January 27, 2026  
**Status**: Ready to Test  
**IP Whitelisting**: ✅ Complete

## Quick Test: Verify All Categories

Run this single command to test all 19 BBPS categories at once:

```bash
curl http://localhost:5000/api/bbps/test-all-categories
```

Or open in browser:
```
http://localhost:5000/api/bbps/test-all-categories
```

**Expected Output**:
```json
{
  "success": true,
  "totalCategories": 19,
  "totalOperators": 1500,
  "results": [
    {
      "category": "Electricity",
      "status": "success",
      "operatorCount": 150,
      "message": "OK",
      "sampleOperators": [
        "TATA Power - Delhi",
        "BSES Rajdhani Power Limited",
        "Adani Electricity Mumbai"
      ]
    },
    // ... 18 more categories
  ]
}
```

## Manual Testing in the App

### Step 1: Login
1. Go to http://localhost:5000/login
2. Login with any user (BMA20261, BMD20261, or BMR20261)
3. Navigate to BBPS page

### Step 2: Test Electricity Category

1. **Select Category**: Click on "Electricity" card
2. **View Operators**: The "Select Biller" dropdown will populate with ALL electricity operators from Eko
3. **Expected Result**: You should see 100+ operators like:
   - TATA Power - Delhi
   - BSES Rajdhani Power Limited
   - Adani Electricity Mumbai
   - Maharashtra State Electricity Distribution
   - Uttar Pradesh Power Corporation
   - ... and many more

### Step 3: Test Other Categories

Repeat for each category:

**Utilities**:
- ✅ Electricity (150+ operators)
- ✅ Water (80+ operators)
- ✅ Gas (40+ operators)
- ✅ LPG Gas (20+ operators)

**Telecom**:
- ✅ Broadband (100+ operators)
- ✅ DTH (10+ operators)
- ✅ Mobile Postpaid (15+ operators)
- ✅ Landline (30+ operators)
- ✅ Cable TV (50+ operators)

**Financial**:
- ✅ Credit Card (50+ operators)
- ✅ Insurance (100+ operators)
- ✅ Loan Repayment (200+ operators)

**Government & Other**:
- ✅ Municipal Tax (50+ operators)
- ✅ FASTag (5+ operators)
- ✅ Housing Society (100+ operators)
- ✅ Education (500+ operators)
- ✅ Subscription (30+ operators)
- ✅ Hospital (20+ operators)
- ✅ Clubs & Associations (10+ operators)

## API Testing

### Test Individual Category

**Electricity**:
```bash
curl -X POST http://localhost:5000/api/bbps/billers \
  -H "Content-Type: application/json" \
  -d '{"category": "Electricity"}'
```

**Water**:
```bash
curl -X POST http://localhost:5000/api/bbps/billers \
  -H "Content-Type: application/json" \
  -d '{"category": "Water"}'
```

**DTH**:
```bash
curl -X POST http://localhost:5000/api/bbps/billers \
  -H "Content-Type: application/json" \
  -d '{"category": "DTH"}'
```

**Credit Card**:
```bash
curl -X POST http://localhost:5000/api/bbps/billers \
  -H "Content-Type: application/json" \
  -d '{"category": "Credit Card"}'
```

### Test with State Filter (Optional)

```bash
curl -X POST http://localhost:5000/api/bbps/billers \
  -H "Content-Type: application/json" \
  -d '{"category": "Electricity", "state": "Maharashtra"}'
```

## End-to-End Payment Test

### Test Electricity Bill Payment

1. **Select Category**: Electricity
2. **Select Biller**: Choose any operator (e.g., TATA Power)
3. **Enter Details**: Enter consumer number (use test number from Eko docs)
4. **Fetch Bill**: Click "Fetch Bill" button
5. **Verify Bill**: Check bill details display correctly
6. **Pay Bill**: Click "Pay Bill" button
7. **Verify Receipt**: Receipt should show:
   - ✅ Green checkmark
   - System transaction ID
   - API transaction ID
   - Biller name
   - Consumer number
   - Bill details
   - Download/Share/Print buttons

### Test DTH Recharge

1. **Select Category**: DTH
2. **Select Operator**: Choose DTH provider (e.g., Tata Sky)
3. **Enter Details**: Enter subscriber ID
4. **Fetch Bill**: Get current balance/plan
5. **Recharge**: Complete recharge
6. **Verify Receipt**: Check receipt generation

### Test Credit Card Payment

1. **Select Category**: Credit Card
2. **Select Bank**: Choose credit card issuer
3. **Enter Details**: Enter card number
4. **Fetch Bill**: Get outstanding amount
5. **Pay Bill**: Complete payment
6. **Verify Receipt**: Check receipt

## Verification Checklist

### ✅ All Categories Working
- [ ] Electricity - Operators loading
- [ ] Water - Operators loading
- [ ] Gas - Operators loading
- [ ] LPG Gas - Operators loading
- [ ] Broadband - Operators loading
- [ ] DTH - Operators loading
- [ ] Mobile Postpaid - Operators loading
- [ ] Landline - Operators loading
- [ ] Cable TV - Operators loading
- [ ] Credit Card - Operators loading
- [ ] Insurance - Operators loading
- [ ] Loan Repayment - Operators loading
- [ ] Municipal Tax - Operators loading
- [ ] FASTag - Operators loading
- [ ] Housing Society - Operators loading
- [ ] Education - Operators loading
- [ ] Subscription - Operators loading
- [ ] Hospital - Operators loading
- [ ] Clubs & Associations - Operators loading

### ✅ Operator Details
- [ ] Operator names display correctly
- [ ] Operator parameters show (consumer number, account number, etc.)
- [ ] Parameter validation works (regex patterns)
- [ ] Required vs optional parameters marked correctly

### ✅ Bill Fetch
- [ ] Fetch bill API works
- [ ] Bill details display correctly
- [ ] Bill amount shows
- [ ] Due date shows
- [ ] Customer name shows

### ✅ Payment
- [ ] Payment API works
- [ ] Wallet balance deducted
- [ ] Transaction recorded
- [ ] Receipt generated
- [ ] Commission calculated

### ✅ Receipt
- [ ] Receipt modal opens
- [ ] All details correct
- [ ] Download works
- [ ] Share works
- [ ] Print works

## Troubleshooting

### Issue: No operators showing

**Check 1: Eko API Connection**
```bash
curl http://localhost:5000/api/eko/test-connection
```
Expected: `{"success": true, "mode": "production"}`

**Check 2: Category Name**
Verify category name matches Eko format:
- ✅ "Electricity" (not "electricity")
- ✅ "Broadband Postpaid" (not "Broadband")
- ✅ "LPG Gas" (not "LPG")

**Check 3: Network**
```bash
ping api.eko.in
```

**Check 4: Secrets**
Verify Eko credentials are set:
- EKO_API_BASE_URL
- EKO_DEVELOPER_KEY
- EKO_SECRET_KEY
- EKO_INITIATOR_ID

### Issue: Operators showing but bill fetch fails

**Check 1: Customer Parameters**
- Verify format matches biller requirements
- Check regex validation
- Ensure all required parameters provided

**Check 2: Biller Status**
Some billers may be temporarily unavailable. Try different biller.

**Check 3: API Logs**
Check server logs for Eko API error messages.

### Issue: Payment fails

**Check 1: Wallet Balance**
Ensure user has sufficient balance.

**Check 2: Transaction Limits**
Check if transaction exceeds limits.

**Check 3: Eko API Status**
Eko API may be down or rate-limiting.

## Expected Operator Counts

Based on Eko's BBPS network, you should see approximately:

| Category | Min Operators | Typical |
|----------|--------------|--------|
| Electricity | 100+ | 150+ |
| Water | 50+ | 80+ |
| Gas | 30+ | 40+ |
| LPG Gas | 15+ | 20+ |
| Broadband | 80+ | 100+ |
| DTH | 8+ | 10+ |
| Mobile Postpaid | 12+ | 15+ |
| Landline | 25+ | 30+ |
| Cable TV | 40+ | 50+ |
| Credit Card | 40+ | 50+ |
| Insurance | 80+ | 100+ |
| Loan Repayment | 150+ | 200+ |
| Municipal Tax | 40+ | 50+ |
| FASTag | 3+ | 5+ |
| Housing Society | 80+ | 100+ |
| Education | 400+ | 500+ |
| Subscription | 25+ | 30+ |
| Hospital | 15+ | 20+ |
| Clubs & Associations | 8+ | 10+ |
| **TOTAL** | **1,200+** | **1,500+** |

If you see significantly fewer operators, check:
1. Eko API connection
2. IP whitelisting status
3. Category name format
4. State filtering (if applied)

## Success Criteria

✅ **All 19 categories load operators**  
✅ **Total operators > 1,000**  
✅ **Bill fetch works for at least 3 categories**  
✅ **Payment works for at least 1 category**  
✅ **Receipt generation works**  
✅ **No console errors**  

## Next Steps After Testing

1. **Document Issues**: Note any categories with issues
2. **Report to Eko**: If specific billers fail, report to Eko support
3. **User Training**: Train users on BBPS functionality
4. **Monitor Usage**: Track which categories are most used
5. **Optimize**: Add favorites, recent billers, etc.

## Support

If you encounter issues:

1. **Check Documentation**: `docs/BBPS_OPERATORS_DYNAMIC_SYSTEM.md`
2. **Test API**: Use test endpoint to verify all categories
3. **Check Logs**: Review server logs for errors
4. **Contact Eko**: For API-specific issues

---

**Remember**: Operators are fetched dynamically from Eko API. You don't need to add them manually. Just test that the system is fetching them correctly!
