# Brand Admin Management Guide

**Date**: January 10, 2026  
**Platform**: Bank Mitro  
**Version**: 2.0

---

## Overview

This guide explains how to create white-label brands, set up brand admins, retrieve login credentials, and configure custom domains for the Bank Mitro platform.

---

## Table of Contents

1. [Creating a Brand](#creating-a-brand)
2. [Creating a Brand Admin](#creating-a-brand-admin)
3. [Retrieving Admin Credentials](#retrieving-admin-credentials)
4. [Admin Login Process](#admin-login-process)
5. [Custom Domain Configuration](#custom-domain-configuration)
6. [Brand Management](#brand-management)

---

## Creating a Brand

### Step 1: Login as Super Admin

1. Navigate to: `https://your-domain.com/super-admin/login`
2. Login with super admin credentials
3. You'll be redirected to the super admin dashboard

### Step 2: Create New Brand

1. Click **"Brands"** in the sidebar
2. Click **"Create Brand"** button
3. Fill in the brand details:

**Brand Identity**:
- **Brand Name**: Display name (e.g., "ABC Finance")
- **Business Name**: Legal business name
- **Domain**: Custom domain (optional, e.g., "abcfinance.com")

**Branding Assets**:
- **Logo URL**: Brand logo image URL
- **Favicon URL**: Browser favicon URL
- **Primary Color**: Main brand color (hex code, e.g., #3B82F6)
- **Secondary Color**: Accent color (hex code, e.g., #10B981)

**Contact Information**:
- **Support Email**: Customer support email
- **Support Phone**: Customer support phone
- **Address**: Business address

**Eko API Configuration** (Optional):
- **Developer Key**: Eko API developer key
- **Secret Key**: Eko API secret key
- **Initiator ID**: Eko initiator ID
- **User Code**: Eko user code

4. Click **"Create Brand"**
5. **Note the Brand ID** from the brands list (you'll need this for creating admins)

### Brand ID Location

After creating a brand, you can find the Brand ID in:
- The brands table (first column)
- The brand details view
- The API response when creating the brand

**Example**: If you see "ID: 5" in the table, the Brand ID is `5`

---

## Creating a Brand Admin

### Step 1: Navigate to Admins Page

1. From super admin dashboard, click **"Admins"** in sidebar
2. Click **"Create Admin"** button

### Step 2: Fill Admin Details

**Required Fields**:
- **Email**: Admin's email address (used for login)
- **Password**: Admin's password (must be strong)
- **Full Name**: Admin's full name
- **Mobile**: Admin's mobile number

**Brand Association**:
- **Select Brand**: Choose the brand from dropdown (shows all active brands)
- If no brand selected, admin will have access to all brands

**Optional Business Details**:
- **Business Name**: Admin's business name
- **GST Number**: GST registration number
- **PAN Number**: PAN card number
- **Address**: Business address
- **City**: City
- **State**: State
- **Pincode**: Postal code

### Step 3: Create Admin

1. Click **"Create Admin"**
2. **IMPORTANT**: Copy the admin credentials immediately:
   - **Email**: The email you entered
   - **Password**: The password you entered
   - **Brand ID**: The selected brand ID

3. Share these credentials securely with the admin

### Example Admin Creation

```json
{
  "email": "admin@abcfinance.com",
  "password": "SecurePass123!",
  "fullName": "John Doe",
  "mobile": "9876543210",
  "brandId": 5,
  "businessName": "ABC Finance Pvt Ltd",
  "gstNumber": "27AABCU9603R1ZM",
  "panNumber": "AABCU9603R"
}
```

**Credentials to Share**:
- Email: `admin@abcfinance.com`
- Password: `SecurePass123!`
- Login URL: `https://your-domain.com/login`

---

## Retrieving Admin Credentials

### For Existing Admins

**Email**: Visible in the admins table

**Password**: 
- Passwords are hashed and **cannot be retrieved**
- If admin forgets password, you must **reset it**

### Resetting Admin Password

#### Method 1: Via Super Admin Dashboard

1. Go to **Admins** page
2. Click **Edit** button next to the admin
3. Enter a new password
4. Click **Update Admin**
5. Share the new password with the admin

#### Method 2: Via Database (Advanced)

```sql
-- Find admin by email
SELECT id, email, fullName, brandId FROM users WHERE email = 'admin@abcfinance.com' AND role = 'admin';

-- Note: Password reset requires hashing, use dashboard method instead
```

### Viewing Admin Details

```sql
-- Get all admins with brand info
SELECT 
  u.id,
  u.email,
  u.fullName,
  u.mobile,
  u.brandId,
  b.brandName,
  b.domain,
  u.walletBalance,
  u.isActive,
  u.createdAt
FROM users u
LEFT JOIN brands b ON u.brandId = b.id
WHERE u.role = 'admin'
ORDER BY u.createdAt DESC;
```

---

## Admin Login Process

### Login URL

**Main Platform**: `https://your-domain.com/login`  
**Custom Domain** (if configured): `https://custom-domain.com/login`

### Login Steps

1. Navigate to login page
2. Enter **email** and **password**
3. Click **"Login"**
4. Admin is redirected to their dashboard

### What Happens After Login

1. **Authentication**: System verifies email and password
2. **Role Check**: Confirms user has 'admin' role
3. **Brand Association**: Loads brand-specific configuration
4. **Dashboard**: Redirects to admin dashboard
5. **Token**: JWT token stored in localStorage

### Admin Dashboard Access

**URL**: `https://your-domain.com/dashboard` (after login)

**Features Available**:
- User Management (create retailers, distributors)
- Commission Management
- Network View (hierarchy)
- Transaction Monitoring
- Wallet Management
- Reports & Analytics

### Brand-Specific Features

If admin is associated with a brand:
- Brand logo and colors applied
- Brand-specific Eko credentials used
- Custom domain support (if configured)
- Isolated user network

---

## Custom Domain Configuration

### Overview

Each brand can have a custom domain (e.g., `abcfinance.com`) instead of using the main platform domain.

### Step 1: Configure Domain in Brand Settings

1. Login as super admin
2. Go to **Brands** page
3. Click **Edit** on the brand
4. Enter **Domain**: `abcfinance.com` (without https://)
5. Click **Update Brand**

### Step 2: DNS Configuration

**A Record Method**:
```
Type: A
Name: @
Value: 50.63.132.44
TTL: 3600
```

**CNAME Method** (for subdomain):
```
Type: CNAME
Name: app
Value: your-main-domain.com
TTL: 3600
```

### Step 3: SSL Certificate

**Option 1: Let's Encrypt (Recommended)**
- Automatic SSL certificate generation
- Free and auto-renewing
- Requires server configuration

**Option 2: Custom SSL**
- Upload your own SSL certificate
- Requires certificate files (.crt, .key)

### Step 4: Server Configuration

**Nginx Configuration** (example):

```nginx
server {
    listen 80;
    listen 443 ssl;
    server_name abcfinance.com www.abcfinance.com;

    ssl_certificate /etc/ssl/certs/abcfinance.crt;
    ssl_certificate_key /etc/ssl/private/abcfinance.key;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 5: Test Custom Domain

1. Wait for DNS propagation (5-30 minutes)
2. Visit `https://abcfinance.com`
3. Verify brand logo and colors load
4. Test admin login
5. Verify all features work

### Domain-Based Brand Detection

The platform automatically detects the brand based on the domain:

```javascript
// Frontend: src/lib/brand-utils.ts
export async function getBrandByDomain(domain: string) {
  const response = await fetch(`/api/brands/by-domain?domain=${domain}`);
  return response.json();
}

// Usage
const currentDomain = window.location.hostname;
const brand = await getBrandByDomain(currentDomain);
// Apply brand colors, logo, etc.
```

### Multi-Domain Support

The platform supports multiple brands with different domains:

| Brand | Domain | Admin Email |
|-------|--------|-------------|
| ABC Finance | abcfinance.com | admin@abcfinance.com |
| XYZ Banking | xyzbanking.com | admin@xyzbanking.com |
| Main Platform | your-domain.com | superadmin@platform.com |

---

## Brand Management

### Viewing All Brands

**Super Admin Dashboard** → **Brands**

Shows:
- Brand ID
- Brand Name
- Business Name
- Domain
- Status (Active/Inactive)
- Created Date

### Editing a Brand

1. Click **Edit** button next to brand
2. Modify any field
3. Click **Update Brand**
4. Changes apply immediately

### Deactivating a Brand

1. Click **Edit** button
2. Toggle **Active** status to OFF
3. Click **Update Brand**

**Effect**:
- Brand admins cannot login
- Custom domain stops working
- Users under this brand cannot transact
- Data is preserved (not deleted)

### Deleting a Brand

1. Click **Delete** button next to brand
2. Confirm deletion

**Warning**: This will:
- Delete the brand record
- Orphan all admins (brandId set to NULL)
- Remove custom domain association
- **Cannot be undone**

**Recommendation**: Deactivate instead of deleting

---

## Common Scenarios

### Scenario 1: Create Brand + Admin

**Steps**:
1. Create brand "ABC Finance" (Brand ID: 5)
2. Create admin with email `admin@abcfinance.com`, password `SecurePass123!`, brandId: 5
3. Share credentials with admin
4. Admin logs in at `https://your-domain.com/login`

### Scenario 2: Custom Domain Setup

**Steps**:
1. Brand "ABC Finance" already exists (ID: 5)
2. Edit brand, set domain: `abcfinance.com`
3. Configure DNS A record: `abcfinance.com` → `50.63.132.44`
4. Wait for DNS propagation
5. Admin logs in at `https://abcfinance.com/login`

### Scenario 3: Reset Admin Password

**Steps**:
1. Admin forgot password
2. Super admin goes to **Admins** page
3. Click **Edit** next to admin
4. Enter new password: `NewSecurePass456!`
5. Click **Update Admin**
6. Share new password with admin

### Scenario 4: Multiple Admins per Brand

**Steps**:
1. Brand "ABC Finance" exists (ID: 5)
2. Create Admin 1: `admin1@abcfinance.com`, brandId: 5
3. Create Admin 2: `admin2@abcfinance.com`, brandId: 5
4. Both admins can login and manage the same brand
5. They share the same user network and wallet

---

## Security Best Practices

### Password Requirements

- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character

**Example**: `SecurePass123!`

### Credential Sharing

**DO**:
- Share credentials via secure channels (encrypted email, password manager)
- Ask admin to change password after first login
- Use strong, unique passwords for each admin

**DON'T**:
- Share credentials via SMS or WhatsApp
- Reuse passwords across admins
- Store passwords in plain text

### Access Control

- Each admin should have their own account
- Don't share admin accounts
- Deactivate admins when they leave
- Regularly audit admin access

---

## Troubleshooting

### Issue: Admin Cannot Login

**Possible Causes**:
1. Incorrect email or password
2. Admin account is inactive
3. Brand is inactive
4. Token expired

**Solution**:
1. Verify email in admins table
2. Check `isActive` status
3. Check brand `isActive` status
4. Reset password if needed

### Issue: Custom Domain Not Working

**Possible Causes**:
1. DNS not configured
2. DNS not propagated yet
3. SSL certificate missing
4. Server not configured

**Solution**:
1. Check DNS records with `nslookup abcfinance.com`
2. Wait 30 minutes for propagation
3. Verify SSL certificate installed
4. Check Nginx/Apache configuration

### Issue: Brand Logo Not Showing

**Possible Causes**:
1. Logo URL is incorrect
2. Image not accessible
3. CORS issue

**Solution**:
1. Verify logo URL in browser
2. Check image is publicly accessible
3. Use HTTPS URLs
4. Host images on same domain or configure CORS

### Issue: Cannot Find Brand ID

**Solution**:

```sql
-- List all brands with IDs
SELECT id, brandName, businessName, domain, isActive 
FROM brands 
ORDER BY id DESC;
```

Or check the **Brands** page in super admin dashboard (ID is in first column).

---

## API Reference

### Create Admin

**Endpoint**: `POST /api/super-admin/admins`  
**Auth**: Super Admin JWT token

**Request Body**:
```json
{
  "email": "admin@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe",
  "mobile": "9876543210",
  "brandId": 5,
  "businessName": "ABC Finance",
  "gstNumber": "27AABCU9603R1ZM",
  "panNumber": "AABCU9603R"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Admin created successfully",
  "admin": {
    "id": 123,
    "email": "admin@example.com",
    "fullName": "John Doe",
    "mobile": "9876543210",
    "brandId": 5
  }
}
```

### Get Brand by Domain

**Endpoint**: `GET /api/brands/by-domain?domain=abcfinance.com`  
**Auth**: None (public)

**Response**:
```json
{
  "success": true,
  "brand": {
    "id": 5,
    "brandName": "ABC Finance",
    "businessName": "ABC Finance Pvt Ltd",
    "domain": "abcfinance.com",
    "logoUrl": "https://example.com/logo.png",
    "primaryColor": "#3B82F6",
    "secondaryColor": "#10B981"
  }
}
```

---

## Quick Reference

### URLs

| Page | URL |
|------|-----|
| Super Admin Login | `/super-admin/login` |
| Super Admin Dashboard | `/super-admin` |
| Brands Management | `/super-admin/brands` |
| Admins Management | `/super-admin/admins` |
| Admin Login | `/login` |
| Admin Dashboard | `/dashboard` |

### Default Credentials

**Super Admin**:
- Email: `superadmin@bankmitro.com`
- Password: `SuperAdmin@2026`
- Access: Full platform control

**Brand Admin** (created by super admin):
- Email: Set during creation
- Password: Set during creation
- Access: Brand-specific management

### Database Tables

| Table | Purpose |
|-------|----------|
| `brands` | Store brand configurations |
| `users` | Store all users (including admins) |
| `sessions` | Store JWT tokens |

### Key Fields

**users table**:
- `role`: 'super_admin', 'admin', 'distributor', 'retailer'
- `brandId`: Links admin to brand (NULL for super admin)
- `email`: Login username
- `password`: Hashed password

**brands table**:
- `id`: Brand ID (used in users.brandId)
- `domain`: Custom domain
- `isActive`: Enable/disable brand

---

## Support

For issues or questions:
1. Check this documentation first
2. Review troubleshooting section
3. Check database records
4. Contact platform support

---

**Last Updated**: January 10, 2026  
**Version**: 2.0  
**Status**: Production Ready ✅
