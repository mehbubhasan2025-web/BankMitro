# JWT Configuration Guide for Bank Mitro

**Date**: January 27, 2026  
**Platform**: Financial Services Platform

## 🔐 Generated JWT Secret

```bash
JWT_SECRET=ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=
```

**Properties**:
- **Length**: 44 characters (base64 encoded)
- **Entropy**: 256 bits (32 bytes)
- **Strength**: Cryptographically secure
- **Generated**: Using Node.js crypto.randomBytes()

---

## ⏰ JWT Expiration Time Recommendations

### For Financial Services Platform (Bank Mitro)

#### 🎯 Recommended Configuration

```bash
JWT_EXPIRES_IN=24h
```

**Why 24 hours is best for Bank Mitro:**

1. **Security First** ✅
   - Financial transactions require higher security
   - Shorter expiration = reduced risk if token is compromised
   - Forces re-authentication daily

2. **User Experience** ✅
   - Users typically work within business hours
   - 24h allows full day of work without interruption
   - Balances security with convenience

3. **Compliance** ✅
   - Meets financial industry security standards
   - Reduces liability in case of token theft
   - Aligns with banking security practices

4. **Session Management** ✅
   - Natural break point (daily login)
   - Easier to track daily active users
   - Prevents stale sessions

---

## 📊 Comparison of Expiration Times

### Option 1: 1 Hour (1h) - VERY SECURE

```bash
JWT_EXPIRES_IN=1h
```

**Pros**:
- ✅ Maximum security
- ✅ Minimal risk window
- ✅ Best for high-value transactions

**Cons**:
- ❌ Users must re-login frequently
- ❌ Poor user experience
- ❌ May frustrate users during long tasks

**Use Case**: Banking apps with very high security requirements

---

### Option 2: 24 Hours (24h) - RECOMMENDED ⭐

```bash
JWT_EXPIRES_IN=24h
```

**Pros**:
- ✅ Good security balance
- ✅ Excellent user experience
- ✅ One login per day
- ✅ Suitable for business hours
- ✅ Industry standard for financial apps

**Cons**:
- ⚠️ 24-hour risk window if token stolen
- ⚠️ Requires logout on shared devices

**Use Case**: **Bank Mitro** - Perfect for retailers/distributors working daily

---

### Option 3: 7 Days (7d) - CONVENIENT

```bash
JWT_EXPIRES_IN=7d
```

**Pros**:
- ✅ Very convenient
- ✅ Login once per week
- ✅ Good for personal apps

**Cons**:
- ❌ Higher security risk
- ❌ Long exposure window
- ❌ Not recommended for financial apps
- ❌ Compliance issues

**Use Case**: Non-financial apps, personal productivity tools

---

### Option 4: 30 Days (30d) - NOT RECOMMENDED

```bash
JWT_EXPIRES_IN=30d
```

**Pros**:
- ✅ Maximum convenience

**Cons**:
- ❌ Major security risk
- ❌ 30-day exposure window
- ❌ Violates financial security standards
- ❌ Compliance violations
- ❌ Difficult to revoke access

**Use Case**: ❌ **Never use for financial platforms**

---

## 🎯 Final Recommendation for Bank Mitro

### Primary Configuration (Recommended)

```bash
JWT_SECRET=ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=
JWT_EXPIRES_IN=24h
```

### Alternative Configuration (Higher Security)

If you want even more security:

```bash
JWT_SECRET=ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=
JWT_EXPIRES_IN=12h
```

**12 hours** is a good middle ground:
- Login in morning, valid until evening
- Two logins per day (morning/afternoon)
- Higher security than 24h
- Still reasonable UX

---

## 🔄 Refresh Token Strategy (Advanced)

For even better security + UX, consider implementing refresh tokens:

### Two-Token System

```bash
# Short-lived access token
JWT_EXPIRES_IN=15m

# Long-lived refresh token
REFRESH_TOKEN_EXPIRES_IN=7d
```

**How it works**:
1. User logs in → Gets access token (15min) + refresh token (7d)
2. Access token expires after 15 minutes
3. App automatically uses refresh token to get new access token
4. User stays logged in for 7 days without re-entering password
5. If refresh token is stolen, max exposure is 7 days
6. If access token is stolen, max exposure is 15 minutes

**Benefits**:
- ✅ Best security (short access token)
- ✅ Best UX (long refresh token)
- ✅ Industry best practice

**Complexity**:
- ⚠️ Requires additional implementation
- ⚠️ Need refresh token endpoint
- ⚠️ Need refresh token storage

---

## 📋 Implementation Checklist

### Step 1: Add Secrets

```bash
JWT_SECRET=ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=
JWT_EXPIRES_IN=24h
```

### Step 2: Update Auth Code

Verify your auth code uses these secrets:

```typescript
// src/server/api/auth/login/POST.ts
import jwt from 'jsonwebtoken';
import { getSecret } from '#airo/secrets';

const token = jwt.sign(
  { userId: user.id, role: user.role },
  getSecret('JWT_SECRET'),
  { expiresIn: getSecret('JWT_EXPIRES_IN') || '24h' }
);
```

### Step 3: Add Token Verification

```typescript
// src/server/middleware/auth.ts
import jwt from 'jsonwebtoken';
import { getSecret } from '#airo/secrets';

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, getSecret('JWT_SECRET'));
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expired, please login again');
    }
    throw new Error('Invalid token');
  }
}
```

### Step 4: Handle Expiration on Frontend

```typescript
// src/lib/api-client.ts
export async function apiCall(endpoint: string, options?: RequestInit) {
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
      ...options?.headers,
    },
  });

  if (response.status === 401) {
    // Token expired
    localStorage.removeItem('token');
    window.location.href = '/login';
    throw new Error('Session expired, please login again');
  }

  return response.json();
}
```

---

## 🔒 Security Best Practices

### 1. Never Expose JWT_SECRET

```bash
# ❌ WRONG - Never do this
const token = jwt.sign(data, 'my-secret-key');

# ✅ CORRECT - Always use environment variable
const token = jwt.sign(data, getSecret('JWT_SECRET'));
```

### 2. Store Tokens Securely

```typescript
// ✅ CORRECT - Use httpOnly cookies (best)
res.cookie('token', token, {
  httpOnly: true,
  secure: true, // HTTPS only
  sameSite: 'strict',
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
});

// ⚠️ ACCEPTABLE - Use localStorage (less secure)
localStorage.setItem('token', token);

// ❌ WRONG - Never use regular cookies
document.cookie = `token=${token}`;
```

### 3. Implement Logout

```typescript
// Clear token on logout
export function logout() {
  localStorage.removeItem('token');
  // If using cookies:
  // res.clearCookie('token');
  window.location.href = '/login';
}
```

### 4. Add Token Blacklist (Optional)

For immediate token revocation:

```typescript
// Store revoked tokens in database
const revokedTokens = new Set();

export function revokeToken(token: string) {
  revokedTokens.add(token);
  // Also store in database for persistence
}

export function isTokenRevoked(token: string) {
  return revokedTokens.has(token);
}
```

---

## 📊 Token Payload Recommendations

### Minimal Payload (Recommended)

```typescript
const payload = {
  userId: user.id,
  role: user.role,
  iat: Date.now(), // Issued at
  exp: Date.now() + (24 * 60 * 60 * 1000) // Expires in 24h
};
```

### Extended Payload (If Needed)

```typescript
const payload = {
  userId: user.id,
  role: user.role,
  brandId: user.brandId,
  email: user.email,
  mobile: user.mobile,
  iat: Date.now(),
  exp: Date.now() + (24 * 60 * 60 * 1000)
};
```

**Note**: Keep payload small - JWT is sent with every request

---

## 🧪 Testing JWT Configuration

### Test 1: Generate Token

```bash
node -e "
const jwt = require('jsonwebtoken');
const token = jwt.sign(
  { userId: 1, role: 'admin' },
  'ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=',
  { expiresIn: '24h' }
);
console.log('Token:', token);
"
```

### Test 2: Verify Token

```bash
node -e "
const jwt = require('jsonwebtoken');
const token = 'YOUR_TOKEN_HERE';
try {
  const decoded = jwt.verify(token, 'ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=');
  console.log('Valid token:', decoded);
} catch (error) {
  console.log('Invalid token:', error.message);
}
"
```

### Test 3: Check Expiration

```bash
node -e "
const jwt = require('jsonwebtoken');
const token = 'YOUR_TOKEN_HERE';
const decoded = jwt.decode(token);
console.log('Expires at:', new Date(decoded.exp * 1000));
console.log('Time remaining:', Math.floor((decoded.exp * 1000 - Date.now()) / 1000 / 60), 'minutes');
"
```

---

## 🎯 Summary

### For Bank Mitro Production

```bash
# RECOMMENDED CONFIGURATION
JWT_SECRET=ffuplugzgoJFy3ZvIrEjcHaz2LOy1xi8dbyvnBDdstk=
JWT_EXPIRES_IN=24h
```

### Why This Configuration?

1. **Security**: 24h is short enough to minimize risk
2. **UX**: Long enough for full workday without re-login
3. **Industry Standard**: Used by most financial apps
4. **Compliance**: Meets security requirements
5. **Balance**: Perfect balance of security and convenience

### Alternative Options

- **Higher Security**: Use `12h` (two logins per day)
- **Maximum Security**: Use `1h` (hourly re-login)
- **Future Enhancement**: Implement refresh token system

---

## 📞 Next Steps

1. ✅ Copy the JWT_SECRET above
2. ✅ Use JWT_EXPIRES_IN=24h
3. ✅ Add both to secrets form
4. ✅ Test login/logout flow
5. ✅ Monitor token expiration in production

**Your JWT configuration is ready for production! 🚀**
