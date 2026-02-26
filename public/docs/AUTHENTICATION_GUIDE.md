# Authentication System - Complete Guide

## ✅ Implementation Status: 100% Complete

Full multi-role authentication system with JWT tokens, role-based access control, and session management.

---

## 📦 What Was Implemented

### 1. Database Schema

#### Users Table
- **Authentication**: email, password (hashed with SHA-256)
- **Roles**: super_admin, admin, distributor, retailer
- **Profile**: fullName, mobile, businessName, gstNumber, panNumber
- **Address**: address, city, state, pincode
- **Wallet**: walletBalance, commissionRate
- **Hierarchy**: parentId (for distributor relationships)
- **Status**: isActive, isVerified
- **Timestamps**: createdAt, updatedAt

#### Sessions Table
- **Session Management**: userId, token, expiresAt
- **Security**: Tokens stored in database for validation
- **Expiry**: 24-hour session duration

#### Transactions Table
- **Transaction Tracking**: userId, type, service, amount, fee, commission
- **Status**: pending, success, failed, reversed
- **References**: transactionId, externalRef
- **Metadata**: JSON storage for additional details

#### Commission Ledger Table
- **Commission Tracking**: userId, transactionId, amount, type (earned/paid)
- **Balance**: balanceBefore, balanceAfter

#### Wallet Transactions Table
- **Wallet Management**: userId, type (credit/debit), amount
- **Balance**: balanceBefore, balanceAfter
- **References**: transactionId (optional link to service transaction)

---

### 2. JWT Authentication System

**File**: `src/lib/auth.ts`

#### Features
- Custom JWT implementation (no external dependencies)
- HMAC-SHA256 signature
- 24-hour token expiry
- Base64 URL encoding
- Token verification with expiry check

#### Functions
- `generateToken(payload)` - Create JWT token
- `verifyToken(token)` - Validate and decode token
- `hashPassword(password)` - SHA-256 password hashing
- `verifyPassword(password, hash)` - Password verification
- `generateRandomToken(length)` - Random token generation

#### JWT Payload Structure
```typescript
interface JWTPayload {
  userId: number;
  email: string;
  role: string;
  iat: number; // Issued at
  exp: number; // Expires at
}
```

---

### 3. Authentication API Endpoints

#### Login
- **Endpoint**: `POST /api/auth/login`
- **File**: `src/server/api/auth/login/POST.ts`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "role": "retailer" // Optional - verifies user has this role
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "email": "user@example.com",
        "role": "retailer",
        "fullName": "John Doe",
        "mobile": "9876543210",
        "businessName": "My Shop",
        "walletBalance": "10000.00",
        "isVerified": true
      }
    }
  }
  ```
- **Validation**:
  - Email and password required
  - User must exist
  - Password must match
  - User must be active
  - Role verification (if provided)

#### Register
- **Endpoint**: `POST /api/auth/register`
- **File**: `src/server/api/auth/register/POST.ts`
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "mobile": "9876543210",
    "role": "retailer", // Optional, defaults to 'retailer'
    "businessName": "My Shop" // Optional
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "email": "user@example.com",
        "role": "retailer",
        "fullName": "John Doe",
        "mobile": "9876543210",
        "businessName": "My Shop",
        "isVerified": false
      }
    },
    "message": "Registration successful. Please login to continue."
  }
  ```
- **Validation**:
  - Email format validation
  - Mobile format (10 digits, starts with 6-9)
  - Password minimum 6 characters
  - Email uniqueness check
  - Password hashing (SHA-256)

#### Verify Token
- **Endpoint**: `GET /api/auth/verify`
- **File**: `src/server/api/auth/verify/GET.ts`
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "email": "user@example.com",
        "role": "retailer",
        "fullName": "John Doe",
        "mobile": "9876543210",
        "businessName": "My Shop",
        "walletBalance": "10000.00",
        "isVerified": true
      }
    }
  }
  ```
- **Validation**:
  - Token must be present
  - Token must be valid (signature + expiry)
  - Session must exist in database
  - User must be active

#### Logout
- **Endpoint**: `POST /api/auth/logout`
- **File**: `src/server/api/auth/logout/POST.ts`
- **Headers**: `Authorization: Bearer <token>`
- **Response**:
  ```json
  {
    "success": true,
    "message": "Logged out successfully."
  }
  ```
- **Action**: Deletes session from database

---

### 4. Role-Based Middleware

**File**: `src/lib/auth-middleware.ts`

#### Middleware Functions

##### `authenticate(req, res, next)`
Verifies JWT token and attaches user to request object.

**Usage**:
```typescript
import { authenticate } from '@/lib/auth-middleware';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    // req.user is now available
    console.log(req.user.id, req.user.role);
  });
}
```

##### `requireRole(...allowedRoles)`
Checks if user has one of the allowed roles.

**Usage**:
```typescript
import { authenticate, requireRole } from '@/lib/auth-middleware';

export default async function handler(req: Request, res: Response) {
  await authenticate(req, res, async () => {
    await requireRole('admin', 'distributor')(req, res, async () => {
      // Only admin and distributor can access
    });
  });
}
```

##### Helper Middleware
- `requireSuperAdmin(req, res, next)` - Super Admin only
- `requireAdmin(req, res, next)` - Admin or Super Admin
- `requireDistributor(req, res, next)` - Distributor, Admin, or Super Admin
- `requireRetailer(req, res, next)` - Any authenticated user

#### Request Extension
```typescript
req.user = {
  id: number;
  email: string;
  role: UserRole;
  fullName: string;
};
```

---

### 5. User Roles & Permissions

#### Admin
- **Access**: Full system access
- **Permissions**:
  - User management (create, edit, delete, activate/deactivate)
  - Commission settings
  - Network control
  - View all transactions
  - System configuration
- **Dashboard**: `/admin/users`, `/admin/commission`, `/admin/network`

#### Distributor
- **Access**: Manage retailers and perform transactions
- **Permissions**:
  - Create/manage distributors
  - View distributor network
  - View network reports
  - Commission management for distributors
- **Dashboard**: Standard dashboard with network management

#### Distributor
- **Access**: Manage retailers
- **Permissions**:
  - Create/manage retailers
  - View retailer network
  - Monitor retailer transactions
  - Commission management for retailers
- **Dashboard**: Standard dashboard with retailer management

#### Retailer
- **Access**: Perform financial services
- **Permissions**:
  - AEPS (Cash Withdrawal, Balance Enquiry, Mini Statement, Aadhaar Pay)
  - DMT (Money Transfer)
  - BBPS (Bill Payment)
  - CMS (Cash Management)
  - Mobile & DTH Recharge
  - PAN Card Services
- **Dashboard**: Standard dashboard with all services

---

### 6. Login Page

**File**: `src/pages/login.tsx`

#### Features
- Email and password authentication
- Optional role selection (verifies user has selected role)
- Show/hide password toggle
- Demo account quick-fill buttons
- Role-based routing after login
- Responsive design

#### Demo Credentials

**Admin**:
- Email: `admin@bankmitro.com`
- Password: `admin123`



**Distributor**:
- Email: `distributor@bankmitro.com`
- Password: `dist123`

**Retailer**:
- Email: `retailer@bankmitro.com`
- Password: `retail123`

---

## 🔐 Security Features

### Password Security
- SHA-256 hashing
- Minimum 6 characters
- Stored as hex string

### Token Security
- HMAC-SHA256 signature
- 24-hour expiry
- Stored in database for validation
- Revocable (logout deletes session)

### Session Management
- Database-backed sessions
- Automatic expiry
- Single logout invalidates token

### Input Validation
- Email format validation
- Mobile number validation (10 digits, starts with 6-9)
- Password strength requirements
- SQL injection prevention (Drizzle ORM)

### Role-Based Access Control
- Middleware-based authorization
- Role verification on login
- Protected API routes
- Frontend route guards

---

## 💻 Frontend Integration

### Storing Authentication

```typescript
// After successful login
localStorage.setItem('token', data.data.token);
localStorage.setItem('user', JSON.stringify(data.data.user));
```

### Making Authenticated Requests

```typescript
const token = localStorage.getItem('token');

const response = await fetch('/api/protected-endpoint', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});
```

### Checking Authentication Status

```typescript
const verifyAuth = async () => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return false;
  }
  
  const response = await fetch('/api/auth/verify', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  return response.ok;
};
```

### Logout

```typescript
const logout = async () => {
  const token = localStorage.getItem('token');
  
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  
  navigate('/login');
};
```

---

## 🧪 Testing

### Create Demo Users

```bash
npx tsx scripts/seed-users.ts
```

This creates 4 demo users (one for each role) with the credentials listed above.

### Test Login Flow

1. Navigate to `/login`
2. Click any demo account card to auto-fill credentials
3. Optionally select a role from dropdown
4. Click "Login"
5. Verify redirect to appropriate dashboard
6. Check localStorage for token and user data

### Test API Endpoints

**Login**:
```bash
curl -X POST http://localhost:5007/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "retailer@bankmitro.com",
    "password": "retail123"
  }'
```

**Verify Token**:
```bash
curl http://localhost:5007/api/auth/verify \
  -H "Authorization: Bearer <token>"
```

**Logout**:
```bash
curl -X POST http://localhost:5007/api/auth/logout \
  -H "Authorization: Bearer <token>"
```

---

## 📊 Database Statistics

- **Tables Created**: 5 (users, sessions, transactions, commission_ledger, wallet_transactions)
- **Indexes**: Email unique, token unique
- **Relationships**: parentId (self-referencing), userId (foreign keys)
- **Demo Users**: 4 (one per role)

---

## 🚀 Production Checklist

### Before Going Live

- [ ] Change JWT_SECRET in production environment
- [ ] Use strong passwords for admin accounts
- [ ] Enable HTTPS for all API requests
- [ ] Set up password reset functionality
- [ ] Implement rate limiting on login endpoint
- [ ] Add CAPTCHA for login attempts
- [ ] Enable email verification for new users
- [ ] Set up 2FA for admin accounts
- [ ] Configure session timeout based on security requirements
- [ ] Set up audit logging for authentication events
- [ ] Test role-based access control thoroughly
- [ ] Remove or secure demo accounts

### Environment Variables

```bash
# Add to .env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

---

## 📞 Common Issues

### Token Expired
**Problem**: Token expires after 24 hours

**Solution**: Implement token refresh or prompt user to login again

### Session Not Found
**Problem**: Session deleted from database but token still valid

**Solution**: Always verify session exists in database, not just JWT validity

### Role Mismatch
**Problem**: User tries to access endpoint without required role

**Solution**: Use role-based middleware on all protected routes

### Password Hash Mismatch
**Problem**: Login fails with correct password

**Solution**: Ensure password is hashed with same algorithm (SHA-256)

---

## ✅ Completion Status

- [x] Database schema with users, sessions, transactions, commission, wallet tables
- [x] JWT token generation and validation
- [x] Authentication API endpoints (login, register, verify, logout)
- [x] Role-based middleware
- [x] Login page with role selection
- [x] Demo user seeding script
- [x] Password hashing (SHA-256)
- [x] Session management
- [x] Role-based routing
- [x] Type safety (TypeScript)
- [x] Documentation

---

**Authentication Status**: ✅ **100% Complete**

All authentication features are fully implemented and ready for use.
