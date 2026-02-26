# Eko AEPS API Integration Guide

## Overview

This document explains the integration of Eko's AEPS (Aadhaar Enabled Payment System) API into the Bank Mitro application.

**Developer Portal:** https://developers.eko.in/

## Architecture

### Backend Components

1. **Eko API Client** (`src/lib/eko-client.ts`)
   - Handles authentication with HMAC-SHA256 signatures
   - Provides typed interfaces for all AEPS operations
   - Manages API requests and responses

2. **API Routes** (`src/server/api/aeps/`)
   - `/api/aeps/cash-withdrawal` - Cash withdrawal transactions
   - `/api/aeps/balance-enquiry` - Balance inquiry
   - `/api/aeps/mini-statement` - Mini statement retrieval
   - `/api/aeps/aadhaar-pay` - Aadhaar Pay transactions

### Frontend Components

1. **AEPS Transaction Page** (`src/pages/aeps.tsx`)
   - Tab-based interface for different transaction types
   - Biometric authentication (fingerprint/iris)
   - Real-time transaction processing
   - Result display with transaction details

## Configuration

### Environment Variables

Add the following to your `.env` file:

```bash
# Eko AEPS API Configuration
# Staging URL: https://staging.eko.in:25004/ekoapi/v1
# Production URL: https://api.eko.in:25002/ekoicici
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
EKO_DEVELOPER_KEY=your_developer_key_here
EKO_SECRET_KEY=your_secret_key_here
EKO_INITIATOR_ID=your_initiator_id_here
EKO_USER_CODE=your_user_code_here
EKO_ENCRYPTION_KEY=your_encryption_key_here
```

### Quick Reference: Environment URLs

| Environment | URL | Port | Path |
|-------------|-----|------|------|
| **Staging** | `https://staging.eko.in:25004/ekoapi/v1` | 25004 | `/ekoapi/v1` |
| **Production** | `https://api.eko.in:25002/ekoicici` | 25002 | `/ekoicici` |

### Getting Credentials

1. Register at https://developers.eko.in/
2. Complete KYC verification
3. Get your API credentials from the dashboard
4. Use staging credentials for testing
5. Switch to production URL for live transactions

## API Endpoints

### 1. Cash Withdrawal

**Endpoint:** `POST /api/aeps/cash-withdrawal`

**Request Body:**
```json
{
  "aadhaarNumber": "123456789012",
  "mobileNumber": "9876543210",
  "bankCode": "SBIN",
  "amount": "500",
  "biometricData": "base64_encoded_data",
  "biometricType": "FMR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "TXN123456",
    "amount": 500,
    "balance": "45230.50",
    "bankRef": "REF789012",
    "status": "success",
    "message": "Transaction successful",
    "recipientName": "John Doe",
    "timestamp": "2025-12-28T15:30:00.000Z"
  }
}
```

### 2. Balance Enquiry

**Endpoint:** `POST /api/aeps/balance-enquiry`

**Request Body:**
```json
{
  "aadhaarNumber": "123456789012",
  "mobileNumber": "9876543210",
  "bankCode": "SBIN",
  "biometricData": "base64_encoded_data",
  "biometricType": "FMR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "TXN123456",
    "balance": "45230.50",
    "bankRef": "REF789012",
    "status": "success",
    "message": "Balance retrieved successfully",
    "recipientName": "John Doe",
    "timestamp": "2025-12-28T15:30:00.000Z"
  }
}
```

### 3. Mini Statement

**Endpoint:** `POST /api/aeps/mini-statement`

**Request Body:**
```json
{
  "aadhaarNumber": "123456789012",
  "mobileNumber": "9876543210",
  "bankCode": "SBIN",
  "biometricData": "base64_encoded_data",
  "biometricType": "FMR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "TXN123456",
    "balance": "45230.50",
    "bankRef": "REF789012",
    "status": "success",
    "message": "Mini statement retrieved",
    "recipientName": "John Doe",
    "miniStatement": [
      {
        "date": "2025-12-28",
        "txnType": "CR",
        "amount": "5000.00",
        "narration": "Salary credit"
      },
      {
        "date": "2025-12-27",
        "txnType": "DR",
        "amount": "500.00",
        "narration": "ATM withdrawal"
      }
    ],
    "timestamp": "2025-12-28T15:30:00.000Z"
  }
}
```

### 4. Aadhaar Pay

**Endpoint:** `POST /api/aeps/aadhaar-pay`

**Request Body:**
```json
{
  "aadhaarNumber": "123456789012",
  "mobileNumber": "9876543210",
  "bankCode": "SBIN",
  "amount": "1000",
  "biometricData": "base64_encoded_data",
  "biometricType": "FMR"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionId": "TXN123456",
    "amount": 1000,
    "balance": "44230.50",
    "bankRef": "REF789012",
    "status": "success",
    "message": "Payment successful",
    "recipientName": "John Doe",
    "timestamp": "2025-12-28T15:30:00.000Z"
  }
}
```

## Authentication

### HMAC-SHA256 Signature

Eko API uses HMAC-SHA256 for request authentication:

```typescript
function generateSignature(timestamp: string, endpoint: string): string {
  const message = `${developerKey}${timestamp}${endpoint}`;
  return crypto.createHmac('sha256', secretKey).update(message).digest('hex');
}
```

### Request Headers

```typescript
const headers = {
  'Content-Type': 'application/json',
  'developer_key': EKO_DEVELOPER_KEY,
  'secret-key': signature,
  'secret-key-timestamp': timestamp,
};
```

## Biometric Data

### Device Integration

The application simulates biometric capture. In production, integrate with actual biometric devices:

1. **Mantra MFS100** - Fingerprint scanner
2. **Mantra IRIS** - Iris scanner
3. Use device SDK to capture biometric data
4. Encode data as Base64 string
5. Send with transaction request

### Biometric Types

- **FMR** (Fingerprint Minutiae Record) - Fingerprint data
- **FIR** (Finger Image Record) - Iris data

### Example Integration

```typescript
// Placeholder - replace with actual device SDK
const biometricData = btoa(JSON.stringify({
  type: 'FMR',
  timestamp: Date.now(),
  deviceId: 'MANTRA_MFS100',
}));
```

## Bank Codes

Bank codes are IFSC prefixes or bank IDs:

```typescript
const bankCodes = {
  'State Bank of India': 'SBIN',
  'HDFC Bank': 'HDFC',
  'ICICI Bank': 'ICIC',
  'Axis Bank': 'UTIB',
  'Punjab National Bank': 'PUNB',
  'Bank of Baroda': 'BARB',
  'Canara Bank': 'CNRB',
  'Union Bank of India': 'UBIN',
  'Bank of India': 'BKID',
  // ... more banks
};
```

## Error Handling

### Common Error Codes

- **400** - Invalid request (missing fields, invalid amount)
- **401** - Authentication failed (invalid credentials)
- **403** - Forbidden (insufficient permissions)
- **500** - Server error (Eko API unavailable)

### Error Response Format

```json
{
  "success": false,
  "error": "Transaction failed",
  "message": "Insufficient balance"
}
```

### Frontend Error Handling

```typescript
try {
  const response = await fetch(endpoint, { /* ... */ });
  const result = await response.json();
  
  if (result.success) {
    // Handle success
  } else {
    // Handle API error
    setTransactionResult({
      error: 'Transaction failed',
      reason: result.error || 'Unknown error',
    });
  }
} catch (error) {
  // Handle network error
  setTransactionResult({
    error: 'Transaction failed',
    reason: 'Network error or server unavailable',
  });
}
```

## Validation Rules

### Aadhaar Number
- Must be exactly 12 digits
- Numeric only
- No spaces or special characters

### Mobile Number
- Must be exactly 10 digits
- Numeric only
- Valid Indian mobile number

### Amount (for withdrawal/Aadhaar Pay)
- Minimum: ₹100
- Maximum: ₹10,000
- Must be in multiples of ₹50
- Example: 100, 150, 200, 250, ..., 10000

### Bank Selection
- Must select from approved AEPS banks
- Bank code must be valid

### Biometric Authentication
- Must capture either fingerprint OR iris
- Biometric data must be Base64 encoded
- Device must be connected

## Testing

### Staging Environment

```bash
EKO_API_BASE_URL=https://staging.eko.in:25004/ekoapi/v1
```

### Test Credentials

Use test credentials provided by Eko for staging environment.

### Test Aadhaar Numbers

Eko provides test Aadhaar numbers for staging:
- Check Eko developer documentation for test data
- Use only in staging environment

### Testing Checklist

- [ ] Cash withdrawal with valid amount
- [ ] Cash withdrawal with invalid amount
- [ ] Balance enquiry
- [ ] Mini statement retrieval
- [ ] Aadhaar Pay transaction
- [ ] Invalid Aadhaar number
- [ ] Invalid bank code
- [ ] Missing biometric data
- [ ] Network error handling
- [ ] Device connection status

## Production Deployment

### Pre-deployment Checklist

1. **Credentials**
   - [ ] Production API credentials configured
   - [ ] Secret keys stored securely
   - [ ] Environment variables set correctly

2. **Device Integration**
   - [ ] Real biometric device SDK integrated
   - [ ] Device drivers installed
   - [ ] Device connection tested

3. **Security**
   - [ ] HTTPS enabled
   - [ ] API keys not exposed in frontend
   - [ ] Request/response logging configured
   - [ ] Error messages don't leak sensitive data

4. **Compliance**
   - [ ] KYC verification completed
   - [ ] NPCI guidelines followed
   - [ ] Data privacy policies in place
   - [ ] Transaction limits configured

### Production URL

```bash
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
```

**Important:** The production URL uses port 25002 and the `/ekoicici` path. Make sure to update this when switching from staging to production.

## Monitoring & Logging

### Transaction Logging

Log all transactions for audit and reconciliation:

```typescript
console.log('AEPS Transaction:', {
  type: activeTab,
  transactionId: result.data.transactionId,
  status: result.data.status,
  timestamp: new Date().toISOString(),
});
```

### Error Logging

```typescript
console.error('AEPS Error:', {
  endpoint,
  error: error.message,
  timestamp: new Date().toISOString(),
});
```

### Metrics to Track

- Total transactions per day
- Success rate
- Average transaction time
- Error rates by type
- Bank-wise transaction distribution

## Support

### Eko Support

- **Email:** support@eko.in
- **Phone:** Check developer portal
- **Documentation:** https://developers.eko.in/docs

### Common Issues

1. **Authentication Failed**
   - Check developer key and secret key
   - Verify timestamp is current
   - Ensure signature generation is correct

2. **Transaction Failed**
   - Verify Aadhaar number is valid
   - Check bank code is correct
   - Ensure biometric data is properly encoded
   - Verify amount is within limits

3. **Device Not Connected**
   - Check USB connection
   - Install device drivers
   - Verify device SDK is integrated

## Additional Resources

- [Eko Developer Portal](https://developers.eko.in/)
- [NPCI AEPS Guidelines](https://www.npci.org.in/what-we-do/aeps/product-overview)
- [Mantra Device SDK](https://www.mantratec.com/)
- [UIDAI Aadhaar](https://uidai.gov.in/)

## License

This integration is subject to Eko's terms of service and API usage policies.
