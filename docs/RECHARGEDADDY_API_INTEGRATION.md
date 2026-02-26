# RechargeDaddy API Integration Guide

## Overview

This document outlines the integration of RechargeDaddy API for Recharge, DTH, and BBPS (Bill Payment) services in the Bank Mitro platform.

## API Documentation Reference

**Source:** OpenAPI RechargeDaddy V1.1.pdf
**Base URL:** To be configured via environment variables

## Authentication

RechargeDaddy API uses API key-based authentication.

**Required Credentials:**
- `RECHARGEDADDY_API_KEY` - API authentication key
- `RECHARGEDADDY_BASE_URL` - API base URL (e.g., https://api.rechargedaddy.com)
- `RECHARGEDADDY_MEMBER_ID` - Member/Partner ID

**Authentication Method:**
- API key passed in request headers or query parameters
- All requests must include authentication credentials

## API Endpoints

### 1. Mobile Recharge

**Endpoint:** `/api/recharge`
**Method:** POST

**Request Parameters:**
```json
{
  "mobile": "9999999999",
  "operator": "airtel",
  "circle": "delhi",
  "amount": "100",
  "api_key": "YOUR_API_KEY",
  "member_id": "YOUR_MEMBER_ID"
}
```

**Response:**
```json
{
  "status": "success",
  "txn_id": "TXN123456789",
  "operator_ref": "OP987654321",
  "amount": "100",
  "message": "Recharge successful"
}
```

### 2. DTH Recharge

**Endpoint:** `/api/dth`
**Method:** POST

**Request Parameters:**
```json
{
  "customer_id": "123456789",
  "operator": "tata_sky",
  "amount": "500",
  "api_key": "YOUR_API_KEY",
  "member_id": "YOUR_MEMBER_ID"
}
```

**Response:**
```json
{
  "status": "success",
  "txn_id": "DTH123456789",
  "operator_ref": "OP987654321",
  "amount": "500",
  "message": "DTH recharge successful"
}
```

### 3. BBPS Bill Payment

**Endpoint:** `/api/bbps`
**Method:** POST

**Request Parameters:**
```json
{
  "biller_id": "BILLER123",
  "customer_params": {
    "account_number": "1234567890"
  },
  "amount": "1000",
  "api_key": "YOUR_API_KEY",
  "member_id": "YOUR_MEMBER_ID"
}
```

**Response:**
```json
{
  "status": "success",
  "txn_id": "BBPS123456789",
  "operator_ref": "OP987654321",
  "amount": "1000",
  "message": "Bill payment successful"
}
```

### 4. Get Operators

**Endpoint:** `/api/operators`
**Method:** GET

**Query Parameters:**
- `type`: "mobile" | "dth" | "bbps"
- `api_key`: Your API key

**Response:**
```json
{
  "status": "success",
  "operators": [
    {
      "id": "airtel",
      "name": "Airtel",
      "type": "mobile"
    }
  ]
}
```

### 5. Check Transaction Status

**Endpoint:** `/api/status`
**Method:** GET

**Query Parameters:**
- `txn_id`: Transaction ID
- `api_key`: Your API key

**Response:**
```json
{
  "status": "success",
  "txn_id": "TXN123456789",
  "txn_status": "success",
  "operator_ref": "OP987654321",
  "amount": "100"
}
```

### 6. Get Balance

**Endpoint:** `/api/balance`
**Method:** GET

**Query Parameters:**
- `api_key`: Your API key
- `member_id`: Your member ID

**Response:**
```json
{
  "status": "success",
  "balance": "10000.00",
  "currency": "INR"
}
```

## Webhook/Callback

RechargeDaddy sends transaction status updates to a callback URL.

**Callback URL:** `https://yourdomain.com/api/webhooks/rechargedaddy`
**Method:** POST

**Callback Payload:**
```json
{
  "txn_id": "TXN123456789",
  "status": "success",
  "operator_ref": "OP987654321",
  "amount": "100",
  "timestamp": "2026-01-11T12:00:00Z"
}
```

## Status Codes

- `success` - Transaction successful
- `pending` - Transaction in progress
- `failed` - Transaction failed
- `refunded` - Transaction refunded

## Error Handling

**Error Response Format:**
```json
{
  "status": "error",
  "error_code": "INSUFFICIENT_BALANCE",
  "message": "Insufficient balance in wallet"
}
```

**Common Error Codes:**
- `INVALID_API_KEY` - Invalid or missing API key
- `INSUFFICIENT_BALANCE` - Insufficient balance
- `INVALID_OPERATOR` - Invalid operator code
- `INVALID_MOBILE` - Invalid mobile number
- `DUPLICATE_TXN` - Duplicate transaction
- `OPERATOR_DOWN` - Operator service unavailable

## Implementation Strategy

### Phase 1: Setup
1. Add RechargeDaddy credentials to secrets
2. Create RechargeDaddy API client library
3. Configure webhook endpoint

### Phase 2: Integration
1. Update recharge endpoints to use RechargeDaddy
2. Update DTH endpoints to use RechargeDaddy
3. Update BBPS endpoints to use RechargeDaddy

### Phase 3: Testing
1. Test with small amounts
2. Verify webhook callbacks
3. Test error scenarios
4. Monitor transaction status

## Security Considerations

1. **API Key Protection:**
   - Store API key in secrets (never in code)
   - Use backend-only (never expose to frontend)

2. **Request Validation:**
   - Validate all input parameters
   - Sanitize user inputs
   - Check amount limits

3. **Webhook Security:**
   - Verify webhook signatures (if provided)
   - Validate transaction IDs
   - Prevent duplicate processing

4. **Transaction Tracking:**
   - Store all requests and responses
   - Log API calls for audit
   - Track transaction states

## Migration from Eko to RechargeDaddy

### Current State (Eko)
- AEPS, DMT services use Eko API
- Recharge/DTH/BBPS use mock implementation

### Target State (Hybrid)
- AEPS, DMT continue with Eko API
- Recharge/DTH/BBPS use RechargeDaddy API

### Migration Steps
1. Keep Eko integration for AEPS/DMT
2. Replace mock recharge with RechargeDaddy
3. Update transaction service type mapping
4. Update commission calculation (already supports operator-wise)
5. Update webhook routing (Eko vs RechargeDaddy)

## Testing Checklist

### Recharge Testing
- [ ] Prepaid mobile recharge
- [ ] Different operators (Airtel, Jio, VI, BSNL)
- [ ] Different amounts (₹10, ₹100, ₹500)
- [ ] Invalid mobile number
- [ ] Insufficient balance
- [ ] Operator downtime

### DTH Testing
- [ ] DTH recharge for all operators
- [ ] Different amounts
- [ ] Invalid customer ID
- [ ] Insufficient balance

### BBPS Testing
- [ ] Electricity bill payment
- [ ] Water bill payment
- [ ] Gas bill payment
- [ ] Invalid biller ID
- [ ] Invalid account number

### Webhook Testing
- [ ] Success callback
- [ ] Failure callback
- [ ] Pending callback
- [ ] Duplicate callback handling

## Monitoring

### Key Metrics
- Transaction success rate
- Average response time
- Failed transaction reasons
- Webhook delivery rate
- Commission earned per operator

### Alerts
- High failure rate (>5%)
- Slow response time (>5 seconds)
- Webhook delivery failures
- Balance running low

## Support

**RechargeDaddy Support:**
- Email: support@rechargedaddy.com
- Phone: [To be added]
- Documentation: [API docs URL]

**Internal Support:**
- Check server logs for API calls
- Review transaction records in database
- Monitor webhook logs
- Test with small amounts first
