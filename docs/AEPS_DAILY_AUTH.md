# AEPS Daily Authentication Implementation

## Overview

AEPS (Aadhaar Enabled Payment System) requires daily biometric authentication for security compliance. This document explains the implementation of the daily authentication system in Bank Mitro.

## Why Daily Authentication?

Eko's AEPS API requires retailers to authenticate once per day using biometric verification before performing any AEPS transactions. This is a regulatory requirement for AEPS services in India.

## Implementation Components

### 1. Database Schema

**New fields added to `users` table:**

```typescript
aepsActivated: boolean // Whether AEPS service is activated for user
aepsLastAuthDate: varchar(10) // Last authentication date (YYYY-MM-DD format)
ekoUserCode: varchar(100) // Eko API user code
```

**Migration:** `drizzle/0002_spicy_callisto.sql`

### 2. Backend API Endpoints

#### GET /api/aeps/daily-auth

**Purpose:** Check if user needs daily authentication

**Query Parameters:**
- `userId` (required): User ID

**Response:**
```json
{
  "success": true,
  "data": {
    "authenticated": false,
    "needsOnboarding": false,
    "lastAuthDate": "2025-01-01",
    "message": "Daily authentication required"
  }
}
```

#### POST /api/aeps/daily-auth

**Purpose:** Perform daily authentication

**Request Body:**
```json
{
  "userId": 1,
  "biometricData": "base64_encoded_biometric_data",
  "biometricType": "FMR",
  "latitude": "0.0",
  "longitude": "0.0"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Daily authentication successful",
  "data": {
    "authenticated": true,
    "validUntil": "2025-01-02",
    "timestamp": "2025-01-02T03:50:26.607Z"
  }
}
```

### 3. Eko API Integration

**New method added to `src/lib/eko-api-client.ts`:**

```typescript
AepsService.dailyAuth(request: AepsDailyAuthRequest)
```

**Endpoint:** `POST /aeps/2fa`

**Request:**
```typescript
{
  initiator_id: string,
  user_code: string,
  biometric_data: string,
  biometric_type: 'FMR' | 'FIR',
  latitude?: string,
  longitude?: string
}
```

### 4. Frontend Component

**Component:** `src/components/AepsDailyAuth.tsx`

**Features:**
- Automatically checks authentication status on mount
- Shows dialog if authentication is required
- Handles onboarding check
- Mock biometric data for testing (production will use RD device)
- Skip option for testing

**Usage:**
```tsx
import AepsDailyAuth from '@/components/AepsDailyAuth';

function AepsPage() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <>
      <AepsDailyAuth
        userId={user.id}
        onAuthSuccess={() => setIsAuthenticated(true)}
        onAuthSkip={() => console.log('Skipped')}
      />
      {isAuthenticated && (
        <div>AEPS transactions enabled</div>
      )}
    </>
  );
}
```

## Authentication Flow

### First Time User

1. User logs in
2. Navigates to AEPS page
3. Daily auth component checks status
4. If AEPS not activated → Shows "Service Not Activated" message
5. User completes onboarding first
6. Then performs daily authentication

### Returning User (Same Day)

1. User logs in
2. Navigates to AEPS page
3. Daily auth component checks status
4. If authenticated today → Automatically proceeds
5. No dialog shown

### Returning User (New Day)

1. User logs in
2. Navigates to AEPS page
3. Daily auth component checks status
4. If NOT authenticated today → Shows authentication dialog
5. User clicks "Authenticate Now"
6. Biometric captured (mock for testing, RD device in production)
7. Authentication successful
8. Can perform AEPS transactions

## Testing

### Mock Authentication (Current Implementation)

For testing purposes, the system uses mock biometric data:

```typescript
const mockBiometricData = 'MOCK_BIOMETRIC_DATA_' + Date.now();
```

This allows testing the authentication flow without an RD device.

### Production Implementation

In production, replace mock data with actual RD device capture:

1. Integrate RD device service
2. Capture biometric using `rdDeviceService.captureBiometric()`
3. Pass captured PID block to authentication API

## Security Considerations

1. **Daily Expiry:** Authentication expires at midnight (00:00 IST)
2. **Biometric Required:** Cannot bypass biometric verification
3. **Service Activation:** Must complete onboarding before authentication
4. **Token Storage:** Authentication status stored in database, not client-side

## Database Queries

### Check Authentication Status

```sql
SELECT 
  aeps_activated,
  aeps_last_auth_date,
  CASE 
    WHEN aeps_last_auth_date = CURDATE() THEN 'authenticated'
    ELSE 'needs_auth'
  END as status
FROM users
WHERE id = ?;
```

### Update Authentication

```sql
UPDATE users
SET 
  aeps_last_auth_date = CURDATE(),
  updated_at = NOW()
WHERE id = ?;
```

## Error Handling

### Common Errors

1. **Service Not Activated**
   - Error: "AEPS service not activated"
   - Solution: Complete onboarding first

2. **Biometric Capture Failed**
   - Error: "Failed to capture biometric"
   - Solution: Retry capture, check RD device

3. **Authentication Failed**
   - Error: "Daily authentication failed"
   - Solution: Retry with fresh biometric capture

4. **Network Error**
   - Error: "Failed to authenticate"
   - Solution: Check internet connection, retry

## Integration with AEPS Transactions

### Before Transaction

```typescript
// Check authentication before allowing transaction
const checkAuth = async () => {
  const response = await fetch(`/api/aeps/daily-auth?userId=${userId}`);
  const result = await response.json();
  
  if (!result.data.authenticated) {
    // Show authentication dialog
    return false;
  }
  
  return true;
};

// In transaction handler
const handleCashWithdrawal = async () => {
  const isAuth = await checkAuth();
  if (!isAuth) {
    toast.error('Please complete daily authentication first');
    return;
  }
  
  // Proceed with transaction
};
```

## Future Enhancements

1. **RD Device Integration**
   - Replace mock biometric with actual device capture
   - Support multiple device types

2. **Geolocation**
   - Capture actual GPS coordinates
   - Validate location for compliance

3. **Authentication History**
   - Log all authentication attempts
   - Track authentication patterns

4. **Biometric Quality Check**
   - Validate biometric quality score
   - Reject poor quality captures

5. **Multi-Factor Authentication**
   - Add OTP verification
   - PIN-based secondary authentication

## Troubleshooting

### Authentication Not Working

1. Check database migration applied
2. Verify Eko API credentials in .env
3. Check user has AEPS activated
4. Verify date format (YYYY-MM-DD)

### Dialog Not Showing

1. Check userId is passed correctly
2. Verify API endpoint is accessible
3. Check browser console for errors
4. Ensure component is mounted

### Authentication Expires Immediately

1. Check server timezone settings
2. Verify date comparison logic
3. Ensure database stores correct date format

## API Response Codes

- **200**: Success
- **400**: Bad request (missing parameters)
- **403**: Forbidden (service not activated)
- **404**: User not found
- **500**: Server error

## Conclusion

The daily authentication system ensures compliance with AEPS regulations while providing a smooth user experience. The mock implementation allows testing without hardware, and the system is designed for easy integration with production RD devices.
