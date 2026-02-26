# Bank Mitro - API Routes Export

## Complete API Endpoints Documentation

Total API Routes: **95 endpoints**

---

## Authentication APIs

### POST /api/auth/login
**Purpose**: User login (all roles)
**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
**Response**: JWT token + user details

### POST /api/auth/register
**Purpose**: New user registration
**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "mobile": "9876543210",
  "role": "retailer"
}
```

### GET /api/auth/verify
**Purpose**: Verify JWT token
**Headers**: `Authorization: Bearer <token>`
**Response**: User details

### POST /api/auth/logout
**Purpose**: Logout user
**Headers**: `Authorization: Bearer <token>`

---

## AEPS APIs (Aadhaar Enabled Payment System)

### POST /api/aeps/onboard
**Purpose**: Merchant onboarding with KYC
**Request Body**: Multipart form data with documents
**Files**: aadhaar_front, aadhaar_back, pan_card, photo

### GET /api/aeps/onboard
**Purpose**: Get onboarding status
**Response**: Activation status, Eko user code

### GET /api/aeps/daily-auth
**Purpose**: Check if daily auth is required
**Response**: `{ required: boolean, lastAuthDate: string }`

### POST /api/aeps/daily-auth
**Purpose**: Perform daily 2FA authentication
**Request Body**:
```json
{
  "biometricData": "base64_encoded_data",
  "deviceInfo": { ... }
}
```

### POST /api/aeps/cash-withdrawal
**Purpose**: Cash withdrawal transaction
**Request Body**:
```json
{
  "aadhaarNumber": "123456789012",
  "amount": 1000,
  "bankIIN": "508505",
  "biometricData": "base64_encoded"
}
```

### POST /api/aeps/balance-enquiry
**Purpose**: Check Aadhaar-linked bank balance
**Request Body**:
```json
{
  "aadhaarNumber": "123456789012",
  "bankIIN": "508505",
  "biometricData": "base64_encoded"
}
```

### POST /api/aeps/mini-statement
**Purpose**: Get mini bank statement
**Request Body**: Same as balance enquiry

### POST /api/aeps/aadhaar-pay
**Purpose**: Aadhaar Pay transaction
**Request Body**: Same as cash withdrawal

---

## DMT APIs (Domestic Money Transfer)

### POST /api/dmt/verify-sender
**Purpose**: Verify existing DMT sender
**Request Body**:
```json
{
  "mobile": "9876543210"
}
```
**Response**: Sender details + limits

### POST /api/dmt/register-sender
**Purpose**: Register new DMT sender
**Request Body**:
```json
{
  "mobile": "9876543210",
  "name": "John Doe"
}
```

### GET /api/dmt/beneficiaries
**Purpose**: Get all beneficiaries for sender
**Query**: `?mobile=9876543210`

### POST /api/dmt/add-beneficiary
**Purpose**: Add new beneficiary
**Request Body**:
```json
{
  "mobile": "9876543210",
  "beneficiaryName": "Jane Doe",
  "accountNumber": "1234567890",
  "ifsc": "SBIN0001234",
  "bankName": "State Bank of India"
}
```

### POST /api/dmt/delete-beneficiary
**Purpose**: Remove beneficiary
**Request Body**:
```json
{
  "mobile": "9876543210",
  "beneficiaryId": "12345"
}
```

### POST /api/dmt/transfer
**Purpose**: Transfer money to beneficiary
**Request Body**:
```json
{
  "mobile": "9876543210",
  "beneficiaryId": "12345",
  "amount": 5000,
  "mode": "IMPS"
}
```

---

## BBPS APIs (Bharat Bill Payment System)

### GET /api/bbps/billers
**Purpose**: Get all billers by category
**Query**: `?category=electricity`

### POST /api/bbps/billers
**Purpose**: Search billers
**Request Body**:
```json
{
  "category": "electricity",
  "state": "Maharashtra"
}
```

### POST /api/bbps/fetch-bill
**Purpose**: Fetch bill details
**Request Body**:
```json
{
  "billerId": "MSEB123",
  "consumerNumber": "123456789"
}
```

### POST /api/bbps/pay-bill
**Purpose**: Pay bill
**Request Body**:
```json
{
  "billerId": "MSEB123",
  "consumerNumber": "123456789",
  "amount": 1500
}
```

---

## CMS APIs (Cash Management System)

### GET /api/cms/banks
**Purpose**: Get list of supported banks

### POST /api/cms/deposit
**Purpose**: Cash deposit
**Request Body**:
```json
{
  "accountNumber": "1234567890",
  "ifsc": "SBIN0001234",
  "amount": 10000
}
```

### POST /api/cms/withdrawal
**Purpose**: Cash withdrawal
**Request Body**: Same as deposit

---

## Recharge APIs (RechargeDaddy Integration)

### GET /api/recharge/operators
**Purpose**: Get all operators
**Query**: `?type=mobile` (mobile/dth/datacard)

### POST /api/recharge/plans
**Purpose**: Get recharge plans
**Request Body**:
```json
{
  "operator": "Airtel",
  "circle": "Maharashtra"
}
```

### POST /api/recharge/process
**Purpose**: Process recharge
**Request Body**:
```json
{
  "mobile": "9876543210",
  "operator": "Airtel",
  "amount": 299,
  "circle": "Maharashtra"
}
```

### GET /api/rechargedaddy/test
**Purpose**: Test RechargeDaddy API connection

---

## Eko APIs (Service Provider)

### GET /api/eko/check-mode
**Purpose**: Check if running in production or sandbox
**Response**: `{ mode: "production" | "sandbox" }`

### GET /api/eko/test-connection
**Purpose**: Test Eko API connectivity

### GET /api/eko/onboarding-status
**Purpose**: Check AEPS onboarding status
**Response**: Activation status, Eko user code

### POST /api/eko/merchant-onboard
**Purpose**: Submit merchant onboarding to Eko

### POST /api/eko/submit-kyc
**Purpose**: Submit KYC documents to Eko

### POST /api/eko/upload-document
**Purpose**: Upload KYC document
**Request**: Multipart form data

### GET /api/eko/documents
**Purpose**: Get all uploaded documents

### GET /api/eko/documents/:documentId
**Purpose**: Get specific document details

---

## Wallet APIs

### GET /api/wallet/transactions
**Purpose**: Get wallet transaction history
**Query**: `?limit=50&offset=0`

### POST /api/wallet/transfer
**Purpose**: Transfer wallet balance to another user
**Request Body**:
```json
{
  "recipientId": 123,
  "amount": 1000,
  "remarks": "Payment for services"
}
```

### POST /api/wallet/transfer-by-mobile
**Purpose**: Transfer by mobile number
**Request Body**:
```json
{
  "mobile": "9876543210",
  "amount": 1000,
  "remarks": "Payment"
}
```

### POST /api/wallet/validate-mobile
**Purpose**: Validate mobile number exists
**Request Body**:
```json
{
  "mobile": "9876543210"
}
```

### POST /api/wallet/admin-credit-debit
**Purpose**: Admin credit/debit wallet (Admin only)
**Request Body**:
```json
{
  "userId": 123,
  "amount": 5000,
  "type": "credit",
  "remarks": "Wallet load"
}
```

---

## Commission APIs

### GET /api/commission/packages
**Purpose**: Get all commission packages

### POST /api/commission/packages
**Purpose**: Create commission package
**Request Body**:
```json
{
  "packageName": "Gold Package",
  "userRole": "retailer",
  "configuration": { ... }
}
```

### PUT /api/commission/packages/:packageId
**Purpose**: Update commission package

### DELETE /api/commission/packages/:packageId
**Purpose**: Delete commission package

### GET /api/commission/slabs
**Purpose**: Get commission slabs

### POST /api/commission/slabs
**Purpose**: Create commission slab

### POST /api/commission/calculate
**Purpose**: Calculate commission for transaction
**Request Body**:
```json
{
  "serviceType": "aeps_withdrawal",
  "amount": 1000,
  "userRole": "retailer"
}
```

---

## Super Admin APIs

### GET /api/super-admin/dashboard-stats
**Purpose**: Get dashboard statistics
**Response**: Total users, transactions, revenue, etc.

### GET /api/super-admin/users
**Purpose**: Get all users
**Query**: `?role=admin&limit=50`

### PUT /api/super-admin/users/:userId
**Purpose**: Update user details

### DELETE /api/super-admin/users/:userId
**Purpose**: Delete user

### POST /api/super-admin/users/:userId/reset-password
**Purpose**: Reset user password

### GET /api/super-admin/admins
**Purpose**: Get all admin users

### POST /api/super-admin/admins
**Purpose**: Create new admin

### PUT /api/super-admin/admins/:adminId
**Purpose**: Update admin

### DELETE /api/super-admin/admins/:adminId
**Purpose**: Delete admin

### GET /api/super-admin/brands
**Purpose**: Get all white-label brands

### POST /api/super-admin/brands
**Purpose**: Create new brand

### PUT /api/super-admin/brands/:brandId
**Purpose**: Update brand

### DELETE /api/super-admin/brands/:brandId
**Purpose**: Delete brand

### GET /api/super-admin/commission
**Purpose**: Get commission configurations

### POST /api/super-admin/commission
**Purpose**: Set commission for admin

### PUT /api/super-admin/commission/:commissionId
**Purpose**: Update commission config

### DELETE /api/super-admin/commission/:commissionId
**Purpose**: Delete commission config

### GET /api/super-admin/commission-slabs
**Purpose**: Get all commission slabs

### POST /api/super-admin/commission-slabs
**Purpose**: Create commission slab

### PUT /api/super-admin/commission-slabs/:slabId
**Purpose**: Update commission slab

### DELETE /api/super-admin/commission-slabs/:slabId
**Purpose**: Delete commission slab

### GET /api/super-admin/upi/list
**Purpose**: Get UPI payment requests

### POST /api/super-admin/upi/approve
**Purpose**: Approve UPI payment request

### POST /api/super-admin/upi/reject
**Purpose**: Reject UPI payment request

### PUT /api/super-admin/profile
**Purpose**: Update super admin profile

### POST /api/super-admin/change-password
**Purpose**: Change super admin password

### POST /api/super-admin/eko/test-connection/:brandId
**Purpose**: Test Eko connection for specific brand

---

## Admin APIs

### GET /api/admin/users
**Purpose**: Get users under admin

### POST /api/admin/users
**Purpose**: Create user (distributor/retailer)

### GET /api/admin/commission-slabs
**Purpose**: Get commission slabs for admin's users

### POST /api/admin/commission-slabs
**Purpose**: Create commission slab

### PUT /api/admin/commission-slabs/:slabId
**Purpose**: Update commission slab

### DELETE /api/admin/commission-slabs/:slabId
**Purpose**: Delete commission slab

---

## Distributor APIs

### GET /api/distributor/users
**Purpose**: Get retailers under distributor

### POST /api/distributor/users
**Purpose**: Create retailer

### GET /api/distributor/commission-slabs
**Purpose**: Get commission slabs

### POST /api/distributor/commission-slabs
**Purpose**: Create commission slab

### PUT /api/distributor/commission-slabs/:slabId
**Purpose**: Update commission slab

### DELETE /api/distributor/commission-slabs/:slabId
**Purpose**: Delete commission slab

---

## Brand APIs (White-Label)

### GET /api/brands/list
**Purpose**: Get all active brands

### GET /api/brands/by-domain
**Purpose**: Get brand by domain
**Query**: `?domain=example.com`

### GET /api/brands/:brandId
**Purpose**: Get brand details

---

## Webhook APIs

### POST /api/webhooks/eko
**Purpose**: Eko webhook for transaction status updates
**Note**: Called by Eko API, not by frontend

### POST /api/webhooks/rechargedaddy
**Purpose**: RechargeDaddy webhook for recharge status
**Note**: Called by RechargeDaddy API

### POST /api/sms_recharge/rechdaddyback
**Purpose**: RechargeDaddy callback (alternative endpoint)

---

## Utility APIs

### GET /api/health
**Purpose**: Health check endpoint
**Response**: `{ status: "ok", timestamp: "..." }`

### POST /api/upload
**Purpose**: Generic file upload
**Request**: Multipart form data
**Response**: File path and URL

### POST /api/commerce/create-checkout-session
**Purpose**: Create GoDaddy Commerce checkout session
**Note**: For future e-commerce integration

---

## Authentication Middleware

All protected routes require:
```
Headers: {
  "Authorization": "Bearer <jwt_token>"
}
```

## Error Response Format

```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed error description"
}
```

## Success Response Format

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

---

## Rate Limiting

- **Default**: 100 requests per 15 minutes per IP
- **Auth endpoints**: 5 requests per 15 minutes per IP
- **Webhook endpoints**: No rate limiting

---

## API Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://your-domain.com/api`

---

**Total Endpoints**: 95
**Authentication Required**: 87 endpoints
**Public Endpoints**: 8 endpoints (login, register, health, webhooks)
