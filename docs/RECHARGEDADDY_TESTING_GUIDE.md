# RechargeDaddy API Testing Guide

## Overview

This guide provides step-by-step instructions for testing the RechargeDaddy API integration in the Bank Mitro platform.

## Prerequisites

✅ **Completed:**
- RechargeDaddy credentials added to secrets
- API client library implemented
- Webhook handler created
- API endpoints updated

⏳ **Required:**
- RechargeDaddy partner account with active API access
- Test wallet balance in RechargeDaddy account
- Webhook URL configured in RechargeDaddy dashboard

## Step 1: Verify API Configuration

### Test API Connection

**Endpoint:** `GET /api/rechargedaddy/test`

**Expected Response:**
```json
{
  "success": true,
  "message": "RechargeDaddy API connection successful",
  "data": {
    "configured": true,
    "balance": "1000.00",
    "baseUrl": "https://api.rechargedaddy.com"
  }
}
```

**How to Test:**
1. Open browser developer tools (F12)
2. Navigate to Network tab
3. Visit: `https://a7oe12i1t4.preview.c24.airoapp.ai/api/rechargedaddy/test`
4. Check response status is 200
5. Verify balance is displayed

**Troubleshooting:**
- **400 Error:** Credentials not configured - check secrets
- **500 Error:** API connection failed - verify credentials are correct
- **Network Error:** Check if RechargeDaddy API is accessible

## Step 2: Configure Webhook URL

### Webhook Endpoint

**URL:** `https://a7oe12i1t4.preview.c24.airoapp.ai/api/webhooks/rechargedaddy`

**Configuration Steps:**
1. Login to RechargeDaddy partner dashboard
2. Navigate to Settings → Webhooks
3. Add webhook URL: `https://a7oe12i1t4.preview.c24.airoapp.ai/api/webhooks/rechargedaddy`
4. Enable webhook notifications
5. Save configuration

**Note:** Replace with your actual domain when deploying to production.

## Step 3: Test Mobile Recharge

### Test Case 1: Successful Recharge

**Scenario:** Recharge with sufficient wallet balance

**Steps:**
1. Login as Retailer user
2. Navigate to Recharge page
3. Select "Mobile" tab
4. Enter test mobile number: `9999999999`
5. Select operator: `Airtel`
6. Enter amount: `₹10`
7. Click "Recharge Now"

**Expected Result:**
- Wallet balance deducted by ₹10
- Transaction created with status "pending" or "success"
- Transaction ID displayed
- Success message shown

**Verify in Database:**
```sql
SELECT * FROM transactions 
WHERE service = 'recharge' 
ORDER BY createdAt DESC 
LIMIT 1;
```

**Check Fields:**
- `status`: "pending" or "success"
- `amount`: "10.00"
- `externalRef`: RechargeDaddy transaction ID
- `metadata`: Contains operator info

### Test Case 2: Insufficient Balance

**Scenario:** Recharge with insufficient wallet balance

**Steps:**
1. Login as Retailer with low balance (< ₹10)
2. Navigate to Recharge page
3. Try to recharge ₹100

**Expected Result:**
- Error message: "Insufficient wallet balance"
- No transaction created
- Wallet balance unchanged

### Test Case 3: Invalid Mobile Number

**Scenario:** Recharge with invalid mobile number

**Steps:**
1. Enter mobile number: `123` (invalid)
2. Try to recharge

**Expected Result:**
- Validation error: "Invalid mobile number"
- No API call made
- Wallet balance unchanged

## Step 4: Test DTH Recharge

### Test Case 1: Successful DTH Recharge

**Scenario:** DTH recharge with valid customer ID

**Steps:**
1. Login as Retailer user
2. Navigate to Recharge page
3. Select "DTH" tab
4. Enter customer ID: `123456789`
5. Select operator: `Tata Sky`
6. Enter amount: `₹100`
7. Click "Recharge Now"

**Expected Result:**
- Wallet balance deducted by ₹100
- Transaction created with status "pending" or "success"
- Transaction ID displayed
- Success message shown

**Verify in Database:**
```sql
SELECT * FROM transactions 
WHERE service = 'dth' 
ORDER BY createdAt DESC 
LIMIT 1;
```

### Test Case 2: Invalid Customer ID

**Scenario:** DTH recharge with invalid customer ID

**Steps:**
1. Enter invalid customer ID: `000`
2. Try to recharge

**Expected Result:**
- API error from RechargeDaddy
- Wallet refunded automatically
- Transaction marked as "failed"
- Error message displayed

## Step 5: Test BBPS Bill Payment

### Test Case 1: Successful Bill Payment

**Scenario:** Pay electricity bill

**Steps:**
1. Login as Retailer user
2. Navigate to BBPS page
3. Select category: "Electricity"
4. Select biller (e.g., "MSEDCL")
5. Enter account number
6. Fetch bill (if supported)
7. Enter amount: `₹500`
8. Click "Pay Bill"

**Expected Result:**
- Wallet balance deducted by ₹500
- Transaction created with status "pending" or "success"
- Transaction ID displayed
- Success message shown

**Verify in Database:**
```sql
SELECT * FROM transactions 
WHERE service = 'bbps' 
ORDER BY createdAt DESC 
LIMIT 1;
```

### Test Case 2: Invalid Biller ID

**Scenario:** Bill payment with invalid biller

**Steps:**
1. Try to pay bill with invalid biller ID

**Expected Result:**
- API error from RechargeDaddy
- Wallet refunded automatically
- Transaction marked as "failed"
- Error message displayed

## Step 6: Test Webhook Processing

### Test Case 1: Success Webhook

**Scenario:** RechargeDaddy sends success webhook

**Webhook Payload:**
```json
{
  "txn_id": "TXN123456789",
  "status": "success",
  "operator_ref": "OP987654321",
  "amount": "10",
  "timestamp": "2026-01-11T12:00:00Z",
  "message": "Recharge successful"
}
```

**Expected Result:**
1. Transaction status updated to "success"
2. Commission calculated based on package/slab
3. Commission credited to wallet
4. Wallet transaction created

**Verify Commission:**
```sql
SELECT * FROM wallet_transactions 
WHERE description LIKE '%Commission%' 
ORDER BY createdAt DESC 
LIMIT 1;
```

**Check Fields:**
- `type`: "credit"
- `amount`: Commission amount (e.g., "0.50")
- `description`: "Commission for recharge transaction #..."

### Test Case 2: Failed Webhook

**Scenario:** RechargeDaddy sends failed webhook

**Webhook Payload:**
```json
{
  "txn_id": "TXN123456789",
  "status": "failed",
  "amount": "10",
  "timestamp": "2026-01-11T12:00:00Z",
  "message": "Operator down"
}
```

**Expected Result:**
1. Transaction status updated to "failed"
2. Wallet refunded (if not already)
3. Refund wallet transaction created
4. No commission credited

**Verify Refund:**
```sql
SELECT * FROM wallet_transactions 
WHERE description LIKE '%Refund%' 
ORDER BY createdAt DESC 
LIMIT 1;
```

### Test Case 3: Duplicate Webhook

**Scenario:** RechargeDaddy sends same webhook twice

**Expected Result:**
- First webhook processed normally
- Second webhook updates transaction (idempotent)
- Commission credited only once
- No duplicate wallet transactions

## Step 7: Test Commission Calculation

### Test Case 1: Package-Based Commission

**Scenario:** User has commission package assigned

**Setup:**
1. Create commission package with recharge rates
2. Assign package to retailer user
3. Perform recharge transaction

**Expected Result:**
- Commission calculated from package configuration
- Operator-specific rate used (if configured)
- Commission credited to wallet

**Verify:**
```sql
SELECT u.fullName, u.commissionPackageId, wt.amount, wt.description
FROM wallet_transactions wt
JOIN users u ON wt.userId = u.id
WHERE wt.description LIKE '%Commission%'
ORDER BY wt.createdAt DESC
LIMIT 1;
```

### Test Case 2: Operator-Specific Commission

**Scenario:** Different commission for different operators

**Setup:**
1. Configure package with:
   - Airtel: 2% commission
   - Jio: 1.5% commission
2. Perform recharge with both operators

**Expected Result:**
- Airtel recharge: 2% commission
- Jio recharge: 1.5% commission

**Test:**
```
Airtel ₹100 recharge → ₹2 commission
Jio ₹100 recharge → ₹1.50 commission
```

### Test Case 3: Surcharge

**Scenario:** Service has surcharge instead of commission

**Setup:**
1. Configure package with surcharge (negative commission)
2. Perform transaction

**Expected Result:**
- Surcharge deducted from wallet
- Negative wallet transaction created

## Step 8: Monitor Logs

### API Call Logs

**Check Server Logs:**
```bash
# View recent logs
tail -f /var/log/app.log

# Filter RechargeDaddy logs
grep "RechargeDaddy" /var/log/app.log
```

**Expected Log Entries:**
```
[RechargeDaddy] POST request: /api/recharge
[RechargeDaddy] Response: { status: 'success', txnId: 'TXN123' }
```

### Webhook Logs

**Check Webhook Logs:**
```bash
# Filter webhook logs
grep "RechargeDaddy Webhook" /var/log/app.log
```

**Expected Log Entries:**
```
[RechargeDaddy Webhook] Received: { txn_id: 'TXN123', status: 'success' }
[RechargeDaddy Webhook] Transaction updated: { id: 456, status: 'success' }
[Commission] Processing for transaction: RCH123456789
[Commission] ✅ Credited: { amount: 2.50, balanceAfter: 1002.50 }
```

## Step 9: Performance Testing

### Load Testing

**Scenario:** Multiple concurrent transactions

**Test:**
1. Create 10 retailer accounts
2. Perform 10 simultaneous recharges
3. Monitor API response times
4. Check for any failures

**Expected Result:**
- All transactions processed successfully
- API response time < 3 seconds
- No wallet discrepancies
- All commissions credited correctly

### Stress Testing

**Scenario:** High volume transactions

**Test:**
1. Perform 100 transactions in 1 minute
2. Monitor system performance
3. Check database load
4. Verify all transactions processed

**Expected Result:**
- System remains responsive
- No transaction failures
- Database handles load
- All webhooks processed

## Step 10: End-to-End Testing

### Complete User Journey

**Scenario:** New retailer performs first recharge

**Steps:**
1. Admin creates retailer account
2. Admin assigns commission package
3. Admin credits wallet (₹1000)
4. Retailer logs in
5. Retailer performs mobile recharge (₹50)
6. Wait for webhook
7. Verify commission credited
8. Check wallet balance
9. View transaction history

**Expected Result:**
- Wallet: ₹1000 → ₹950 (after recharge)
- Commission: ₹1 credited (2% of ₹50)
- Final balance: ₹951
- Transaction history shows:
  - Debit: ₹50 (recharge)
  - Credit: ₹1 (commission)

## Testing Checklist

### Configuration
- [ ] RechargeDaddy credentials configured
- [ ] API connection test passes
- [ ] Webhook URL configured
- [ ] Commission packages created
- [ ] Test users created

### Mobile Recharge
- [ ] Successful recharge
- [ ] Insufficient balance error
- [ ] Invalid mobile number error
- [ ] Operator-specific commission
- [ ] Wallet deduction correct
- [ ] Transaction record created

### DTH Recharge
- [ ] Successful recharge
- [ ] Invalid customer ID error
- [ ] Commission calculation correct
- [ ] Wallet deduction correct
- [ ] Transaction record created

### BBPS Bill Payment
- [ ] Successful payment
- [ ] Invalid biller error
- [ ] Commission calculation correct
- [ ] Wallet deduction correct
- [ ] Transaction record created

### Webhook Processing
- [ ] Success webhook received
- [ ] Failed webhook received
- [ ] Commission credited correctly
- [ ] Refund processed correctly
- [ ] Duplicate webhook handled
- [ ] Transaction status updated

### Commission System
- [ ] Package-based commission works
- [ ] Operator-specific rates applied
- [ ] Generic rates applied
- [ ] Surcharge deducted correctly
- [ ] Wallet transaction created
- [ ] Commission amount correct

### Error Handling
- [ ] API errors handled gracefully
- [ ] Wallet refunded on failure
- [ ] Error messages displayed
- [ ] Logs captured correctly
- [ ] No wallet discrepancies

### Performance
- [ ] API response time < 3 seconds
- [ ] Concurrent transactions work
- [ ] High volume handled
- [ ] No memory leaks
- [ ] Database performs well

## Common Issues and Solutions

### Issue 1: Webhook Not Received

**Symptoms:**
- Transaction stuck in "pending"
- Commission not credited

**Solution:**
1. Check webhook URL in RechargeDaddy dashboard
2. Verify webhook endpoint is accessible
3. Check server logs for webhook errors
4. Test webhook manually using curl:
```bash
curl -X POST https://a7oe12i1t4.preview.c24.airoapp.ai/api/webhooks/rechargedaddy \
  -H "Content-Type: application/json" \
  -d '{
    "txn_id": "TEST123",
    "status": "success",
    "amount": "10"
  }'
```

### Issue 2: Commission Not Credited

**Symptoms:**
- Transaction successful
- Webhook received
- No commission in wallet

**Solution:**
1. Check if user has commission package assigned
2. Verify package configuration
3. Check webhook logs for commission processing
4. Verify operator matches (for recharge/DTH)
5. Check amount is within configured range

### Issue 3: Wallet Discrepancy

**Symptoms:**
- Wallet balance doesn't match transactions
- Missing debit/credit entries

**Solution:**
1. Query all wallet transactions for user
2. Calculate expected balance
3. Compare with actual balance
4. Check for failed transactions
5. Verify refunds processed

**SQL Query:**
```sql
SELECT 
  userId,
  SUM(CASE WHEN type = 'credit' THEN CAST(amount AS DECIMAL(10,2)) ELSE 0 END) as total_credits,
  SUM(CASE WHEN type = 'debit' THEN CAST(amount AS DECIMAL(10,2)) ELSE 0 END) as total_debits,
  (SUM(CASE WHEN type = 'credit' THEN CAST(amount AS DECIMAL(10,2)) ELSE 0 END) - 
   SUM(CASE WHEN type = 'debit' THEN CAST(amount AS DECIMAL(10,2)) ELSE 0 END)) as calculated_balance
FROM wallet_transactions
WHERE userId = ?
GROUP BY userId;
```

## Production Deployment Checklist

### Pre-Deployment
- [ ] All tests passed
- [ ] Commission calculations verified
- [ ] Webhook URL updated to production domain
- [ ] RechargeDaddy production credentials configured
- [ ] Database backup taken
- [ ] Monitoring alerts configured

### Post-Deployment
- [ ] Test API connection in production
- [ ] Perform test transaction with small amount
- [ ] Verify webhook received
- [ ] Check commission credited
- [ ] Monitor logs for errors
- [ ] Verify performance metrics

### Monitoring
- [ ] Transaction success rate > 95%
- [ ] API response time < 3 seconds
- [ ] Webhook delivery 100%
- [ ] Commission accuracy 100%
- [ ] No wallet discrepancies

## Support and Escalation

### Level 1: Self-Service
- Check server logs
- Review transaction records
- Verify configuration
- Test with small amounts

### Level 2: RechargeDaddy Support
- Email: support@rechargedaddy.com
- Provide transaction ID
- Share error logs
- Request status update

### Level 3: Development Team
- Review webhook handler code
- Check commission calculation logic
- Investigate wallet discrepancies
- Fix bugs and deploy patches

## Conclusion

This testing guide covers all aspects of the RechargeDaddy API integration. Follow the steps systematically to ensure the integration works correctly before going live with production traffic.

**Remember:**
- Always test with small amounts first
- Monitor logs during testing
- Verify commission calculations
- Check wallet balances after each test
- Document any issues found

**Next Steps:**
1. Complete all test cases
2. Fix any issues found
3. Update webhook URL to production
4. Deploy to production
5. Monitor production traffic
