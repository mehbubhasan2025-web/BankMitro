# Eko API Credentials Setup

## Configured Credentials

The following Eko API credentials have been configured in the `.env` file:

### Production Environment

```bash
# API Base URL
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici

# Authentication Credentials
EKO_DEVELOPER_KEY=3d82ff0af56397758217a0a70f470472
EKO_SECRET_KEY=938e7927-6148-4c22-ac44-68af026c6000
EKO_INITIATOR_ID=8617392845
EKO_USER_CODE=10171001
```

## Credential Details

| Field | Value | Description |
|-------|-------|-------------|
| **Developer Key** | `3d82ff0af56397758217a0a70f470472` | Public API key for authentication |
| **Secret Key** | `938e7927-6148-4c22-ac44-68af026c6000` | Secret key for HMAC-SHA256 signature |
| **Initiator ID** | `8617392845` | Unique identifier for API requests |
| **User Code** | `10171001` | User-specific code for transactions |

## Authentication Method

The application uses **HMAC-SHA256** authentication for all Eko API requests:

```typescript
function generateSignature(timestamp: string, endpoint: string): string {
  const message = `${developerKey}${timestamp}${endpoint}`;
  return crypto.createHmac('sha256', secretKey).update(message).digest('hex');
}
```

### Request Headers

Every API request includes:

```javascript
{
  'developer_key': '3d82ff0af56397758217a0a70f470472',
  'secret-key': '938e7927-6148-4c22-ac44-68af026c6000',
  'secret-key-timestamp': '<unix_timestamp>',
  'Content-Type': 'application/json'
}
```

## Testing the Connection

### Test Endpoint

A test endpoint has been created to verify the credentials:

**GET** `/api/eko/test-connection`

**Response (Success):**
```json
{
  "success": true,
  "message": "Eko API connection successful",
  "data": {
    "connected": true,
    "environment": "production",
    "timestamp": "2025-01-02T04:00:00.000Z",
    "bankCount": 50
  }
}
```

**Response (Failure):**
```json
{
  "success": false,
  "error": "Connection test failed",
  "message": "Invalid credentials"
}
```

### Testing from Browser

1. Open your application
2. Open browser console (F12)
3. Run:
```javascript
fetch('/api/eko/test-connection')
  .then(r => r.json())
  .then(console.log);
```

### Testing from Command Line

```bash
curl http://localhost:3000/api/eko/test-connection
```

## Environment Configuration

### Production (Current)

```bash
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
```

### Staging (Alternative)

```bash
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
```

## Security Best Practices

1. **Never commit credentials to Git**
   - `.env` file is in `.gitignore`
   - Use environment variables in production

2. **Rotate credentials regularly**
   - Update credentials every 90 days
   - Monitor for unauthorized access

3. **Use different credentials for staging/production**
   - Keep staging and production separate
   - Test with staging credentials first

4. **Monitor API usage**
   - Track API calls and errors
   - Set up alerts for unusual activity

## Supported Services

With these credentials, the following services are available:

### AEPS (Aadhaar Enabled Payment System)
- Cash Withdrawal
- Balance Enquiry
- Mini Statement
- Aadhaar Pay
- Daily Authentication (2FA)

### DMT (Domestic Money Transfer)
- Sender Registration
- Beneficiary Management
- Money Transfer (IMPS/NEFT)
- Transaction Status

### BBPS (Bharat Bill Payment System)
- Biller Search
- Bill Fetch
- Bill Payment

### CMS (Cash Management Service)
- Cash Deposit
- Cash Withdrawal

## API Endpoints

All endpoints are prefixed with the base URL:

```
https://api.eko.in:25002/ekoicici
```

### AEPS Endpoints
- `POST /aeps/withdrawal` - Cash withdrawal
- `POST /aeps/balance` - Balance enquiry
- `POST /aeps/ministatement` - Mini statement
- `POST /aeps/aadhaar-pay` - Aadhaar Pay
- `POST /aeps/2fa` - Daily authentication
- `GET /banks/aeps` - Get bank list

### DMT Endpoints
- `GET /customers/mobile_number:{mobile}` - Verify sender
- `POST /customers` - Register sender
- `GET /customers/mobile_number:{mobile}/recipients` - Get beneficiaries
- `POST /customers/mobile_number:{mobile}/recipients` - Add beneficiary
- `POST /customers/mobile_number:{mobile}/recipients/recipient_id:{id}/transactions` - Transfer money

### BBPS Endpoints
- `GET /billers` - Get billers
- `POST /bill/fetch` - Fetch bill
- `POST /bill/pay` - Pay bill

## Troubleshooting

### Invalid Credentials Error

**Error:** `Authentication failed` or `Invalid developer key`

**Solution:**
1. Verify credentials in `.env` file
2. Check for extra spaces or quotes
3. Ensure server restarted after changes
4. Test with `/api/eko/test-connection`

### Connection Timeout

**Error:** `ETIMEDOUT` or `ECONNREFUSED`

**Solution:**
1. Check internet connection
2. Verify firewall settings
3. Ensure API base URL is correct
4. Try staging URL if production fails

### HMAC Signature Mismatch

**Error:** `Invalid signature` or `Authentication failed`

**Solution:**
1. Verify secret key is correct
2. Check timestamp generation
3. Ensure message format matches: `${developerKey}${timestamp}${endpoint}`
4. Verify HMAC-SHA256 algorithm

### Rate Limiting

**Error:** `Too many requests` or `Rate limit exceeded`

**Solution:**
1. Implement request throttling
2. Add retry logic with exponential backoff
3. Contact Eko support for limit increase

## Support

### Eko Support Channels

- **Developer Portal:** https://developers.eko.in/
- **Documentation:** https://developers.eko.in/docs
- **Support Email:** support@eko.in
- **Phone:** +91-XXXX-XXXXXX (check portal for current number)

### Internal Support

For application-specific issues:

1. Check logs: `logs/` directory
2. Review error messages in browser console
3. Test individual endpoints with Postman/curl
4. Verify database records for transaction history

## Next Steps

1. ✅ Credentials configured
2. ⏳ Test connection with `/api/eko/test-connection`
3. ⏳ Complete AEPS onboarding
4. ⏳ Perform daily authentication
5. ⏳ Test AEPS transactions
6. ⏳ Test DMT transactions
7. ⏳ Test BBPS bill payments

## Changelog

### 2025-01-02
- Initial credential setup
- Configured production environment
- Created test endpoint
- Updated from staging to production URL
- Added comprehensive documentation
