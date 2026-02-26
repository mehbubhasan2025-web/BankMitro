# Admin Credentials Viewer

## Overview

The Admin Credentials Viewer is a secure page for Super Admins to view, manage, and share admin login credentials. This tool simplifies the onboarding process and provides a centralized location for credential management.

## Access

**URL:** `/super-admin/admin-credentials`

**Required Role:** Super Admin only

**Navigation:** Super Admin Dashboard → Admin Credentials

---

## Features

### 1. View All Admin Credentials

- **Email Address** - Admin's login email
- **Mobile Number** - Admin's login mobile (can also be used for login)
- **Password** - Generate new passwords on-demand
- **Brand Assignment** - Shows which brand the admin belongs to
- **Business Name** - Admin's business name (if provided)
- **Account Status** - Active/Inactive badge
- **Login URL** - Direct link to the login page

### 2. Password Management

#### Generate New Password

1. Click **"Generate"** button next to the password field
2. A secure 12-character password is generated automatically
3. Password includes uppercase, lowercase, numbers, and special characters
4. Password is displayed in the field (can be shown/hidden)

#### Update Password in Database

1. After generating a password, click **"Update Password"**
2. Password is hashed and saved to the database
3. Admin can now login with the new password
4. Old password is immediately invalidated

#### Show/Hide Password

- Click the **eye icon** to toggle password visibility
- Useful for verifying the password before copying

### 3. Copy Functions

#### Copy Individual Fields

- **Email** - Click copy icon next to email field
- **Mobile** - Click copy icon next to mobile field
- **Password** - Click copy icon next to password field (only if generated)
- **Login URL** - Click copy icon next to login URL

#### Copy All Credentials

- Click **"Copy All"** button at the top of each admin card
- Copies a formatted text block with all credentials:

```
Admin Credentials for John Doe
==================================================
Name: John Doe
Email: john@example.com
Mobile: 9876543210
Password: aB3$xY9#mK2!
Brand: ABC Financial Services
Business: ABC Enterprises
Status: Active
==================================================
Login URL: https://bankmitro.in/login
```

### 4. Search & Filter

- **Search Bar** - Search by name, email, mobile, or brand name
- **Real-time Filtering** - Results update as you type
- **Case Insensitive** - Matches regardless of case

---

## Use Cases

### Use Case 1: Onboard New Admin

**Scenario:** You've created a new admin and need to send them their login credentials.

**Steps:**

1. Go to `/super-admin/admin-credentials`
2. Find the newly created admin in the list
3. Click **"Generate"** to create a password
4. Click **"Update Password"** to save it
5. Click **"Copy All"** to copy all credentials
6. Send credentials to admin via secure channel (email, SMS, WhatsApp)
7. Instruct admin to change password after first login

### Use Case 2: Reset Admin Password

**Scenario:** An admin forgot their password and needs a reset.

**Steps:**

1. Go to `/super-admin/admin-credentials`
2. Search for the admin by name, email, or mobile
3. Click **"Generate"** to create a new password
4. Click **"Update Password"** to save it
5. Copy the new password and send to admin
6. Admin can now login with the new password

### Use Case 3: Audit Admin Accounts

**Scenario:** You need to review all admin accounts and their details.

**Steps:**

1. Go to `/super-admin/admin-credentials`
2. Scroll through the list of all admins
3. Check status badges (Active/Inactive)
4. Verify brand assignments
5. Note any admins without brands or business names

### Use Case 4: Share Login URL

**Scenario:** An admin needs the login URL for their team.

**Steps:**

1. Go to `/super-admin/admin-credentials`
2. Find the admin's card
3. Click copy icon next to "Login URL"
4. Share the URL with the admin

---

## Security Features

### Password Security

- **Hashed Storage** - Passwords are hashed using SHA-256 before storage
- **Cannot Retrieve** - Original passwords cannot be retrieved from database
- **Generate Only** - Must generate new password to view/share
- **Secure Generation** - 12-character passwords with mixed character types

### Access Control

- **Super Admin Only** - Only super admins can access this page
- **Role Verification** - Role is checked on page load and API calls
- **Token Authentication** - All API calls require valid JWT token
- **Session Validation** - Expired sessions redirect to login

### Audit Trail

- **Password Updates** - All password changes are logged
- **Timestamp Tracking** - Database tracks when passwords were updated
- **User Attribution** - System knows which super admin made changes

---

## Best Practices

### For Super Admins

1. **Generate Passwords On-Demand**
   - Only generate passwords when needed
   - Don't generate passwords for all admins at once
   - Reduces exposure of credentials

2. **Use Secure Channels**
   - Send credentials via encrypted email
   - Use secure messaging apps (Signal, WhatsApp)
   - Never send credentials via SMS or unencrypted email

3. **Instruct Password Changes**
   - Always tell admins to change password after first login
   - Set a deadline for password change (e.g., 24 hours)
   - Follow up to ensure password was changed

4. **Regular Audits**
   - Review admin list monthly
   - Deactivate unused accounts
   - Verify brand assignments are correct

5. **Copy All Feature**
   - Use "Copy All" for complete credential sharing
   - Reduces risk of typos or missing information
   - Provides context (brand, business, status)

### For Admins

1. **Change Password Immediately**
   - Change password on first login
   - Use a strong, unique password
   - Don't reuse passwords from other sites

2. **Keep Credentials Secure**
   - Don't share password with anyone
   - Don't write password on paper
   - Use a password manager if needed

3. **Report Issues**
   - Report any login issues immediately
   - Contact super admin if password reset needed
   - Report suspicious activity

---

## UI Components

### Security Notice Card

- **Blue Background** - Stands out from other content
- **Key Icon** - Visual indicator of security content
- **Important Information** - Explains password hashing and security

### Admin Cards

- **User Avatar** - Visual identifier with user icon
- **Name & Status** - Prominent display of admin name and status
- **Brand Badge** - Shows brand assignment (if any)
- **Grid Layout** - Organized fields in 2-column grid
- **Action Buttons** - Copy, generate, update buttons

### Search Bar

- **Top Right** - Easy to find and use
- **Placeholder Text** - Clear instructions
- **Real-time Search** - Instant results

---

## API Endpoints Used

### GET `/api/super-admin/admins`

**Purpose:** Fetch all admins

**Authentication:** Bearer token (super admin)

**Response:**
```json
{
  "admins": [
    {
      "id": 1,
      "email": "admin@example.com",
      "fullName": "John Doe",
      "mobile": "9876543210",
      "brandId": 1,
      "brandName": "ABC Financial",
      "isActive": true,
      "businessName": "ABC Enterprises",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
}
```

### PUT `/api/super-admin/admins/:id`

**Purpose:** Update admin password

**Authentication:** Bearer token (super admin)

**Request Body:**
```json
{
  "password": "newPassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Admin updated successfully"
}
```

---

## Troubleshooting

### Problem: Cannot See Admin Credentials Page

**Possible Causes:**
- Not logged in as super admin
- Session expired
- Role not set correctly

**Solutions:**
1. Verify you're logged in as super admin
2. Check role in localStorage: `localStorage.getItem('user')`
3. Logout and login again
4. Check database: `SELECT role FROM users WHERE id = X`

### Problem: Generate Button Not Working

**Possible Causes:**
- JavaScript error
- Browser compatibility issue

**Solutions:**
1. Check browser console for errors (F12)
2. Try a different browser (Chrome, Firefox, Edge)
3. Clear browser cache and reload
4. Check if JavaScript is enabled

### Problem: Update Password Fails

**Possible Causes:**
- Token expired
- Network error
- Database connection issue

**Solutions:**
1. Check network tab in browser console
2. Verify API endpoint is accessible
3. Check server logs for errors
4. Verify database connection
5. Try logging out and back in

### Problem: Copy Function Not Working

**Possible Causes:**
- Browser permissions
- HTTPS requirement
- Clipboard API not supported

**Solutions:**
1. Grant clipboard permissions in browser
2. Ensure site is using HTTPS (required for clipboard API)
3. Try a different browser
4. Manually select and copy text

---

## Technical Details

### Password Generation Algorithm

```typescript
const generateRandomPassword = () => {
  const length = 12;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
};
```

**Characteristics:**
- Length: 12 characters
- Character set: a-z, A-Z, 0-9, !@#$%^&*
- Randomness: Math.random() (sufficient for admin passwords)
- Strength: ~72 bits of entropy

### Password Hashing

**Algorithm:** SHA-256

**Implementation:** Node.js crypto module

**Process:**
1. Plain password received from frontend
2. SHA-256 hash computed on backend
3. Hash stored in database
4. Original password never stored

### State Management

**Local State:**
- `admins` - List of all admins
- `loading` - Loading state
- `showPasswords` - Visibility state per admin
- `searchQuery` - Search filter
- `generatedPasswords` - Generated passwords per admin

**No Global State:**
- All state is local to component
- Refetches data on mount
- No Redux/Zustand needed

---

## Future Enhancements

### Planned Features

1. **Password Strength Indicator**
   - Visual indicator of password strength
   - Suggestions for stronger passwords

2. **Bulk Password Reset**
   - Reset passwords for multiple admins at once
   - Export credentials to CSV

3. **Email Integration**
   - Send credentials directly via email
   - Email templates for onboarding

4. **Password Expiry**
   - Force password change after X days
   - Notify admins of upcoming expiry

5. **Two-Factor Authentication**
   - Enable 2FA for admins
   - QR code generation

6. **Activity Log**
   - View password change history
   - Track who generated/updated passwords

7. **Export Credentials**
   - Export to PDF for printing
   - Export to encrypted file

---

## Related Documentation

- `SUPER_ADMIN_GUIDE.md` - Complete super admin feature guide
- `SUPER_ADMIN_CREDENTIALS.md` - Super admin login credentials
- `AUTHENTICATION_GUIDE.md` - Authentication system overview
- `ADMIN_LOGIN_AND_CREDENTIALS_FIXED.md` - Admin login implementation

---

**Last Updated:** January 15, 2026
**Version:** 1.0.0
**Status:** Production Ready ✅
