# RechargeDaddy Callback URL Setup

## ✅ No Separate Webhook Registration Needed!

The callback URL you configure in RechargeDaddy dashboard **IS** the webhook registration. There's no additional step required.

## 📍 Your Callback URL

### For Testing (Preview Environment)
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/sms_recharge/rechdaddyback
```

### For Production (Your Domain)
```
http://bankmitro.in/api/sms_recharge/rechdaddyback
```

## 🔧 How to Configure

### Step 1: Login to RechargeDaddy Dashboard
1. Go to your RechargeDaddy partner dashboard
2. Login with your credentials

### Step 2: Navigate to Callback Settings
1. Look for **Settings** or **API Settings**
2. Find **Callback URL** or **Webhook URL** section
3. Some dashboards call it **Notification URL** or **Response URL**

### Step 3: Enter Your Callback URL

**For Testing:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/sms_recharge/rechdaddyback
```

**For Production:**
```
http://bankmitro.in/api/sms_recharge/rechdaddyback
```

### Step 4: Enable Notifications
1. Check the box to **Enable Callback Notifications**
2. Select notification types (if options available):
   - ✅ Transaction Success
   - ✅ Transaction Failed
   - ✅ Transaction Pending

### Step 5: Save Configuration
1. Click **Save** or **Update**
2. You should see a success message
3. Some dashboards may send a test callback

## 🎯 What Happens After Configuration

### Automatic Callback Flow

1. **User Initiates Transaction**
   - Mobile recharge, DTH, or BBPS
   - Your system calls RechargeDaddy API
   - Transaction ID stored

2. **RechargeDaddy Processes Transaction**
   - Contacts operator
   - Processes payment
   - Gets result (success/failed)

3. **RechargeDaddy Sends Callback** (Automatic)
   - POST request to your callback URL
   - Contains transaction status
   - No action needed from you!

4. **Your System Processes Callback**
   - Updates transaction status
   - Credits commission (if success)
   - Refunds wallet (if failed)

## 📦 Callback Payload Format

RechargeDaddy will send data like this:

```json
{
  "txn_id": "RD123456789",
  "status": "success",
  "operator_ref": "OP987654321",
  "amount": "100",
  "message": "Recharge successful",
  "timestamp": "2026-01-11T12:00:00Z",
  "mobile": "9999999999",
  "operator": "airtel"
}
```

### Status Values
- `success` - Transaction completed successfully
- `failed` or `failure` - Transaction failed
- `pending` - Transaction still processing

## ✅ Verification Steps

### Test the Callback Endpoint

**1. Check if endpoint is accessible:**
```bash
curl -X POST https://a7oe12i1t4.preview.c24.airoapp.ai/api/sms_recharge/rechdaddyback \
  -H "Content-Type: application/json" \
  -d '{
    "txn_id": "TEST123",
    "status": "success",
    "amount": "10"
  }'
```

**Expected Response:**
```json
{
  "success": false,
  "error": "Transaction not found"
}
```

This is correct! It means the endpoint is working, but the test transaction doesn't exist in your database.

### Test with Real Transaction

**1. Perform a small recharge:**
- Login as Retailer
- Recharge ₹10 to any mobile number
- Note the transaction ID

**2. Wait for callback:**
- RechargeDaddy will send callback within 30 seconds
- Check server logs for callback receipt

**3. Verify in database:**
```sql
SELECT * FROM transactions 
WHERE transactionId = 'YOUR_TRANSACTION_ID';
```

**4. Check commission:**
```sql
SELECT * FROM wallet_transactions 
WHERE description LIKE '%Commission%' 
ORDER BY createdAt DESC 
LIMIT 1;
```

## 🔍 Monitoring Callbacks

### Check Server Logs

**View callback logs:**
```bash
grep "RechargeDaddy Callback" /var/log/app.log
```

**Expected log entries:**
```
[RechargeDaddy Callback] Received: { txn_id: 'RD123', status: 'success' }
[RechargeDaddy Callback] Found transaction: { id: 456, transactionId: 'RCH123' }
[RechargeDaddy Callback] Transaction updated: { id: 456, status: 'success' }
[Commission] Processing for transaction: RCH123
[Commission] ✅ Credited: { amount: 2.00, balanceAfter: 1002.00 }
```

### Dashboard Monitoring

Some RechargeDaddy dashboards show:
- Callback delivery status
- Callback response codes
- Failed callback attempts
- Retry information

Check your dashboard for these features.

## 🐛 Troubleshooting

### Issue 1: Callback Not Received

**Symptoms:**
- Transaction stuck in "pending"
- No commission credited
- No logs in server

**Solutions:**
1. **Verify callback URL in dashboard**
   - Check for typos
   - Ensure protocol is correct (http/https)
   - Verify path is `/api/sms_recharge/rechdaddyback`

2. **Check if endpoint is accessible**
   - Test with curl command above
   - Verify server is running
   - Check firewall settings

3. **Check RechargeDaddy dashboard**
   - Look for callback delivery logs
   - Check for error messages
   - Verify notifications are enabled

4. **Contact RechargeDaddy support**
   - Provide your callback URL
   - Ask them to verify configuration
   - Request test callback

### Issue 2: Callback Received but Not Processed

**Symptoms:**
- Logs show callback received
- Transaction status not updated
- Commission not credited

**Solutions:**
1. **Check server logs for errors**
   ```bash
   grep "RechargeDaddy Callback" /var/log/app.log | grep -i error
   ```

2. **Verify transaction exists**
   - Check if `externalRef` matches `txn_id`
   - Ensure transaction was created before callback

3. **Check database connection**
   - Verify database is accessible
   - Check for connection errors

4. **Review callback payload**
   - Check if required fields are present
   - Verify field names match expected format

### Issue 3: Commission Not Credited

**Symptoms:**
- Transaction status updated to "success"
- No commission in wallet
- No commission transaction created

**Solutions:**
1. **Check if user has commission package**
   ```sql
   SELECT id, fullName, commissionPackageId 
   FROM users 
   WHERE id = YOUR_USER_ID;
   ```

2. **Verify package configuration**
   ```sql
   SELECT * FROM commission_packages 
   WHERE id = PACKAGE_ID;
   ```

3. **Check commission calculation logs**
   ```bash
   grep "Commission" /var/log/app.log | tail -20
   ```

4. **Verify amount is within range**
   - Check `minAmount` and `maxAmount` in package
   - Ensure transaction amount qualifies

### Issue 4: Duplicate Callbacks

**Symptoms:**
- Same callback received multiple times
- Commission credited multiple times
- Duplicate wallet transactions

**Solutions:**
1. **Check for idempotency**
   - Our handler updates transaction (idempotent)
   - Commission should only be credited once

2. **Verify in database**
   ```sql
   SELECT COUNT(*) FROM wallet_transactions 
   WHERE description LIKE '%Commission%YOUR_TXN_ID%';
   ```
   Should return 1, not more.

3. **Review callback logs**
   - Check timestamps of duplicate callbacks
   - Verify if RechargeDaddy is retrying

## 📋 Configuration Checklist

### Initial Setup
- [ ] Callback URL configured in RechargeDaddy dashboard
- [ ] Notifications enabled
- [ ] Endpoint tested with curl
- [ ] Server logs accessible

### Testing
- [ ] Test transaction performed
- [ ] Callback received within 30 seconds
- [ ] Transaction status updated
- [ ] Commission credited (if applicable)
- [ ] Logs show successful processing

### Production
- [ ] Callback URL updated to production domain
- [ ] SSL certificate valid (if using https)
- [ ] Firewall allows RechargeDaddy IPs
- [ ] Monitoring alerts configured
- [ ] Support team informed

## 🔐 Security Considerations

### Validate Callback Source

Currently, the endpoint accepts callbacks from any source. For production, consider:

1. **IP Whitelisting**
   - Get RechargeDaddy's callback IPs
   - Configure firewall to allow only those IPs

2. **Signature Verification**
   - If RechargeDaddy provides signature/hash
   - Verify signature before processing

3. **HTTPS Only**
   - Use HTTPS for production
   - Prevents man-in-the-middle attacks

### Example IP Whitelist (if needed)

```typescript
const ALLOWED_IPS = [
  '123.45.67.89',  // RechargeDaddy IP 1
  '123.45.67.90',  // RechargeDaddy IP 2
];

const clientIP = req.ip || req.connection.remoteAddress;
if (!ALLOWED_IPS.includes(clientIP)) {
  return res.status(403).json({ error: 'Forbidden' });
}
```

## 📞 Support Contacts

### RechargeDaddy Support
- **Email:** support@rechargedaddy.com
- **Phone:** [Your support number]
- **Dashboard:** [Your dashboard URL]

### Questions to Ask RechargeDaddy

1. What is the exact callback payload format?
2. What are the possible status values?
3. How long until callback is sent after transaction?
4. Do you retry failed callbacks?
5. What are your callback server IPs (for whitelisting)?
6. Do you provide signature verification?
7. Can you send a test callback?

## ✅ Success Criteria

**Callback setup is successful when:**
- ✅ Callback URL configured in dashboard
- ✅ Test transaction triggers callback
- ✅ Callback received within 30 seconds
- ✅ Transaction status updated correctly
- ✅ Commission credited on success
- ✅ Refund processed on failure
- ✅ Logs show successful processing
- ✅ No errors in server logs

## 🎯 Next Steps

1. **Configure callback URL** in RechargeDaddy dashboard
2. **Test with small transaction** (₹10)
3. **Verify callback received** in logs
4. **Check commission credited** in wallet
5. **Monitor for 24 hours** before full rollout
6. **Update to production URL** when ready

---

**Remember:** The callback URL configuration in RechargeDaddy dashboard IS the webhook registration. No additional steps needed!

**Status:** 🟢 Ready to Configure

**Last Updated:** January 11, 2026
