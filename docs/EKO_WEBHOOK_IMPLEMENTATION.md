# Eko Webhook Implementation Guide

## Overview

The Bank Mitro platform now has a fully functional webhook endpoint to receive real-time transaction status updates from Eko. This enables automatic transaction reconciliation, refunds, and commission processing.

## Webhook Endpoint

**URL**: `https://your-domain.com/api/webhooks/eko`  
**Method**: `POST`  
**Security**: HMAC-SHA256 signature verification

## Features Implemented

### 1. **HMAC Signature Verification**
- Validates all incoming webhook requests using HMAC-SHA256
- Uses `EKO_SECRET_KEY` from secrets for verification
- Rejects unauthorized requests with 401 status

### 2. **Transaction Status Updates**
- Maps Eko status codes to platform status:
  - `0` → `success` (Transaction completed)
  - `1` → `pending` (Transaction in progress)
  - `2` → `failed` (Transaction failed)
  - `3` → `failed` (Transaction reversed)
- Updates transaction records in real-time
- Stores Eko transaction ID and bank reference number

### 3. **Automatic Refunds**
- Detects failed transactions
- Automatically refunds amount to user wallet
- Creates refund wallet transaction record
- Logs refund details for audit

### 4. **Commission Processing**
- Calculates commission on successful transactions
- Supports operator-specific commission slabs
- Credits commission to user wallet automatically
- Handles both commission and surcharge types
- Falls back to generic slabs if operator-specific not found

### 5. **Comprehensive Logging**
- Logs all webhook events with timestamps
- Tracks processing time for each webhook
- Maintains in-memory log (last 1000 events)
- Detailed console logging for debugging
- Visual indicators (✅ ❌ ℹ️ 💰) for easy monitoring

### 6. **Wallet Reconciliation**
- Updates user wallet balance on transaction completion
- Maintains balance history (before/after)
- Creates wallet transaction records for audit trail
- Prevents duplicate processing with status checks

## Webhook Payload Format

### Eko Sends:

```json
{
  "client_ref_id": "TXN123456789",
  "tid": "EKO987654321",
  "status": 0,
  "response_status_id": 0,
  "response_type_id": 1,
  "amount": 1000.00,
  "balance": 5000.00,
  "bank_ref_num": "BANK123456",
  "message": "Transaction successful",
  "timestamp": "2026-01-10T12:00:00Z",
  "service_type": "AEPS",
  "operator": "Airtel"
}
```

### Platform Responds:

```json
{
  "success": true,
  "message": "Webhook processed successfully",
  "transaction_id": 123,
  "status": "success",
  "processing_time_ms": 45
}
```

## Status Code Mapping

| Eko Status | Code | Platform Status | Action Taken |
|------------|------|-----------------|-------------|
| Success | 0 | success | Process commission |
| Pending | 1 | pending | No action |
| Failed | 2 | failed | Refund amount |
| Reversed | 3 | failed | Refund amount |

## Commission Processing Logic

### Step 1: Find Matching Slab
1. Query commission slabs for service and user role
2. Try to find operator-specific slab (for Recharge/DTH)
3. Fall back to generic slab if operator-specific not found
4. Match amount range (minAmount ≤ amount ≤ maxAmount)

### Step 2: Calculate Commission
- **Percentage**: `commission = (amount × rate) / 100`
- **Flat**: `commission = rate`
- **Surcharge**: Make commission negative

### Step 3: Credit to Wallet
- Update user wallet balance
- Create wallet transaction record
- Log commission details

## Testing the Webhook

### Test Payloads

#### 1. Successful Transaction
```bash
curl -X POST https://your-domain.com/api/webhooks/eko \
  -H "Content-Type: application/json" \
  -H "x-eko-signature: <calculated-hmac>" \
  -d '{
    "client_ref_id": "TXN123456789",
    "tid": "EKO987654321",
    "status": 0,
    "amount": 1000.00,
    "message": "Transaction successful",
    "service_type": "AEPS"
  }'
```

#### 2. Failed Transaction
```bash
curl -X POST https://your-domain.com/api/webhooks/eko \
  -H "Content-Type: application/json" \
  -H "x-eko-signature: <calculated-hmac>" \
  -d '{
    "client_ref_id": "TXN123456789",
    "tid": "EKO987654321",
    "status": 2,
    "amount": 1000.00,
    "message": "Insufficient balance",
    "service_type": "AEPS"
  }'
```

#### 3. Recharge with Operator
```bash
curl -X POST https://your-domain.com/api/webhooks/eko \
  -H "Content-Type: application/json" \
  -H "x-eko-signature: <calculated-hmac>" \
  -d '{
    "client_ref_id": "TXN123456789",
    "tid": "EKO987654321",
    "status": 0,
    "amount": 500.00,
    "message": "Recharge successful",
    "service_type": "Recharge",
    "operator": "Airtel"
  }'
```

### Calculating HMAC Signature

```javascript
const crypto = require('crypto');

const payload = JSON.stringify({
  client_ref_id: "TXN123456789",
  tid: "EKO987654321",
  status: 0,
  amount: 1000.00,
  message: "Transaction successful",
  service_type: "AEPS"
});

const secretKey = "your-eko-secret-key";
const signature = crypto
  .createHmac('sha256', secretKey)
  .update(payload)
  .digest('hex');

console.log('x-eko-signature:', signature);
```

### Python Example

```python
import hmac
import hashlib
import json

payload = json.dumps({
    "client_ref_id": "TXN123456789",
    "tid": "EKO987654321",
    "status": 0,
    "amount": 1000.00,
    "message": "Transaction successful",
    "service_type": "AEPS"
})

secret_key = "your-eko-secret-key"
signature = hmac.new(
    secret_key.encode(),
    payload.encode(),
    hashlib.sha256
).hexdigest()

print(f"x-eko-signature: {signature}")
```

## Monitoring Webhook Activity

### Console Logs

The webhook produces detailed console logs:

```
========== EKO WEBHOOK RECEIVED ==========
[Webhook] Timestamp: 2026-01-10T12:00:00.000Z
[Webhook] ✅ Signature verified successfully
[Webhook] ✅ Found transaction: {
  id: 123,
  transactionId: 'TXN123456789',
  service: 'AEPS',
  amount: '1000.00',
  currentStatus: 'pending',
  userId: 45
}
[Webhook] ✅ Transaction status updated: pending -> success
[Webhook] 💰 Transaction succeeded
[Commission] ✅ Found matching slab
[Commission] ✅ Commission credited: {
  amount: 10,
  balanceBefore: 5000,
  balanceAfter: 5010
}
[Webhook] ✅ Webhook processed successfully in 45 ms
========== WEBHOOK PROCESSING COMPLETE ==========
```

### Error Logs

```
========== WEBHOOK ERROR ==========
[Webhook] ❌ Error processing webhook: Transaction not found
[Webhook] Processing time: 12 ms
===================================
```

## Security Considerations

### 1. **HMAC Verification**
- Always verify signature before processing
- Use constant-time comparison to prevent timing attacks
- Reject requests with missing or invalid signatures

### 2. **Idempotency**
- Check if status has already changed
- Prevent duplicate refunds/commission credits
- Log duplicate webhook attempts

### 3. **Secret Management**
- Store `EKO_SECRET_KEY` in secrets (not in code)
- Rotate keys periodically
- Never log secret keys

### 4. **Rate Limiting**
- Consider implementing rate limiting for webhook endpoint
- Prevent webhook flooding attacks
- Monitor for unusual webhook patterns

## Database Schema Impact

### Transactions Table
- `status`: Updated to success/failed
- `externalRef`: Stores Eko transaction ID
- `remarks`: Stores status message
- `updatedAt`: Timestamp of last update

### Wallet Transactions Table
- New records created for:
  - Refunds (type: 'credit')
  - Commission (type: 'credit')
  - Surcharge (type: 'debit')

### Users Table
- `walletBalance`: Updated on refund/commission

## Troubleshooting

### Issue: Signature Verification Failed
**Cause**: Secret key mismatch or payload modification  
**Solution**: 
1. Verify `EKO_SECRET_KEY` is correctly configured
2. Check payload is not modified in transit
3. Ensure JSON serialization matches Eko's format

### Issue: Transaction Not Found
**Cause**: Invalid `client_ref_id` or transaction not in database  
**Solution**:
1. Verify transaction was created before webhook
2. Check `client_ref_id` matches `transactionId` in database
3. Review transaction creation logs

### Issue: Commission Not Credited
**Cause**: No matching commission slab  
**Solution**:
1. Check commission slabs are configured for service
2. Verify amount falls within slab range
3. Check operator matches (for Recharge/DTH)
4. Review commission processing logs

### Issue: Duplicate Processing
**Cause**: Webhook sent multiple times by Eko  
**Solution**:
- Webhook automatically detects unchanged status
- No action taken if status already matches
- Safe to receive duplicate webhooks

## Next Steps

### 1. **Production Deployment**
- Ensure webhook URL is accessible from Eko servers
- Verify SSL certificate is valid
- Test with Eko sandbox environment first

### 2. **Monitoring Setup**
- Set up alerts for webhook failures
- Monitor processing times
- Track refund/commission volumes

### 3. **Database Logging** (Optional Enhancement)
- Move webhook logs from memory to database
- Create `webhook_logs` table for permanent storage
- Enable advanced analytics and reporting

### 4. **Admin Dashboard** (Optional Enhancement)
- Create admin page to view webhook logs
- Display real-time webhook activity
- Show success/failure rates
- Export logs for analysis

## Configuration Checklist

- [ ] `EKO_SECRET_KEY` configured in secrets
- [ ] Webhook URL registered with Eko
- [ ] SSL certificate valid and active
- [ ] Commission slabs configured for all services
- [ ] Test transactions created in database
- [ ] Webhook tested with sample payloads
- [ ] Monitoring and alerts configured
- [ ] Production IP whitelisted by Eko

## Support

For webhook-related issues:
1. Check console logs for detailed error messages
2. Verify webhook payload format matches documentation
3. Test signature calculation independently
4. Review transaction and wallet records in database
5. Contact Eko support if issue persists

---

**Last Updated**: January 10, 2026  
**Version**: 1.0  
**Status**: Production Ready ✅
