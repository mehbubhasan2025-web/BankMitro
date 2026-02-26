# Brand Landing Page System - Complete Guide

## Overview

The Bank Mitro platform now supports **white-label branding** with automatic brand-specific landing pages. Each brand gets:

✅ **Unique Brand ID** - Displayed immediately after creation
✅ **Auto-Created Admin Account** - Ready to use with custom credentials
✅ **Custom Landing Page** - Branded with logo, colors, and business info
✅ **Domain Support** - Works with custom domains (when DNS configured)

---

## Creating a New Brand

### Step 1: Access Super Admin Dashboard

1. Login as Super Admin
2. Navigate to **Brands** section
3. Click **Create Brand** button

### Step 2: Fill Brand Information

**Required Fields:**
- Brand Name (e.g., "PayEasy")
- Business Name (e.g., "PayEasy Financial Services Pvt Ltd")

**Optional Fields:**
- Domain (e.g., "payeasy.com")
- Logo URL
- Favicon URL
- Primary Color (hex code)
- Secondary Color (hex code)
- Support Email
- Support Phone
- Business Address

### Step 3: Create Brand Admin (Auto-Creation)

**Required Admin Fields:**
- Admin Email (e.g., "admin@payeasy.com")
- Admin Password (minimum 8 characters)
- Admin Full Name (e.g., "Rajesh Kumar")
- Admin Mobile (e.g., "9876543210")

**Note:** These fields only appear when creating a NEW brand (not when editing).

### Step 4: Configure Eko API (Optional)

If this brand needs separate Eko credentials:
- Developer Key
- Secret Key
- Initiator ID
- User Code

### Step 5: Submit and Get Details

After clicking **Create Brand**, you'll see a success dialog with:

#### Brand Information
- **Brand ID** (e.g., `123`) - Use this for the landing page URL
- Brand Name
- Business Name
- Domain (if configured)

#### Brand Admin Information
- Admin ID
- Full Name
- Email
- Mobile
- Login Credentials

#### Landing Page URL
```
https://your-platform.com/landing?brand=123
```

---

## Accessing Brand Landing Pages

### Method 1: Query Parameter (Immediate)

After creating a brand, the landing page is immediately available:

```
https://a7oe12i1t4.preview.c24.airoapp.ai/landing?brand=123
```

**Features:**
- ✅ Works immediately after brand creation
- ✅ No DNS configuration needed
- ✅ Perfect for testing and sharing
- ✅ Can be used by multiple brands on same platform

### Method 2: Custom Domain (After DNS Setup)

Once DNS is configured to point the custom domain to the platform:

```
https://payeasy.com/landing
```

**Requirements:**
- Domain must be configured in brand settings
- DNS A/CNAME records must point to platform
- SSL certificate must be configured

---

## Brand Landing Page Features

### Dynamic Content

The landing page automatically displays:

1. **Brand Logo** - From `logoUrl` field (falls back to default)
2. **Brand Name** - In header, hero, and footer
3. **Business Name** - In hero description and footer
4. **Support Email** - In contact section
5. **Business Address** - In contact section
6. **Brand Colors** - Primary and secondary colors applied to theme

### Sections Included

1. **Navigation Bar**
   - Brand logo and name
   - Service links
   - Login button

2. **Hero Section**
   - Welcome message with brand name
   - Business description
   - Call-to-action buttons

3. **Services Section**
   - AEPS, DMT, BBPS, Recharge, CMS, PAN Card

4. **Features Section**
   - Security, Speed, Network, Commissions, Wallet, Support

5. **Statistics Section**
   - Active retailers, transactions, uptime, support

6. **Testimonials Section**
   - Customer reviews

7. **Contact Section**
   - Phone, email, address (branded)

8. **Footer**
   - Brand logo and name
   - Service links
   - Company links
   - Copyright with brand name

---

## Brand Admin Management

### Viewing Brand Admins

1. Go to **Super Admin Dashboard**
2. Navigate to **Admin Management**
3. All brand admins are listed with their brand information

### Admin Details Shown

- Admin ID
- Email
- Full Name
- Mobile
- Brand Name (associated brand)
- Wallet Balance
- Status (Active/Inactive)
- Created Date

### Admin Capabilities

Brand admins can:
- ✅ Manage distributors and retailers under their brand
- ✅ Configure commission slabs for their network
- ✅ View transactions and reports
- ✅ Manage wallet operations
- ✅ Access all services (AEPS, DMT, BBPS, etc.)

---

## Technical Implementation

### Brand Detection Flow

```typescript
// 1. Check for brand query parameter
const brandId = searchParams.get('brand');

if (brandId) {
  // Load brand by ID
  const response = await fetch(`/api/brands/${brandId}`);
  const brand = await response.json();
} else {
  // Load brand by domain (for custom domains)
  const brand = await getCurrentBrand();
}

// 2. Apply brand theme
if (brand) {
  applyBrandTheme(brand);
}
```

### API Endpoints

#### Get Brand by ID
```
GET /api/brands/:brandId
```

Response:
```json
{
  "success": true,
  "brand": {
    "id": 123,
    "brandName": "PayEasy",
    "businessName": "PayEasy Financial Services",
    "domain": "payeasy.com",
    "logoUrl": "https://...",
    "primaryColor": "#3B82F6",
    "secondaryColor": "#10B981",
    "supportEmail": "support@payeasy.com",
    "supportPhone": "+91-9876543210",
    "address": "Mumbai, Maharashtra"
  }
}
```

#### Get Brand by Domain
```
GET /api/brands/by-domain?domain=payeasy.com
```

#### Create Brand with Admin
```
POST /api/super-admin/brands
```

Request:
```json
{
  "brandName": "PayEasy",
  "businessName": "PayEasy Financial Services",
  "domain": "payeasy.com",
  "logoUrl": "https://...",
  "primaryColor": "#3B82F6",
  "secondaryColor": "#10B981",
  "supportEmail": "support@payeasy.com",
  "supportPhone": "+91-9876543210",
  "address": "Mumbai, Maharashtra",
  "adminEmail": "admin@payeasy.com",
  "adminPassword": "SecurePass123",
  "adminFullName": "Rajesh Kumar",
  "adminMobile": "9876543210"
}
```

Response:
```json
{
  "success": true,
  "message": "Brand and admin created successfully",
  "brand": {
    "id": 123,
    "brandName": "PayEasy",
    ...
  },
  "admin": {
    "id": 456,
    "email": "admin@payeasy.com",
    "fullName": "Rajesh Kumar",
    "mobile": "9876543210"
  }
}
```

---

## Workflow Example

### Scenario: Creating "PayEasy" Brand

1. **Super Admin creates brand:**
   - Brand Name: "PayEasy"
   - Business Name: "PayEasy Financial Services Pvt Ltd"
   - Domain: "payeasy.com"
   - Admin Email: "admin@payeasy.com"
   - Admin Password: "SecurePass123"
   - Admin Name: "Rajesh Kumar"
   - Admin Mobile: "9876543210"

2. **System creates:**
   - Brand record with ID: `123`
   - Admin user with ID: `456`
   - Links admin to brand

3. **Success dialog shows:**
   - Brand ID: `123`
   - Admin credentials
   - Landing page URL: `https://platform.com/landing?brand=123`

4. **Super Admin shares:**
   - Landing page URL with potential retailers
   - Admin credentials with brand owner

5. **Brand Admin logs in:**
   - Email: `admin@payeasy.com`
   - Password: `SecurePass123`
   - Sees PayEasy-branded dashboard

6. **Brand Admin creates network:**
   - Adds distributors
   - Distributors add retailers
   - All under PayEasy brand

7. **Retailers visit landing page:**
   - See PayEasy branding
   - Register under PayEasy
   - Start earning commissions

---

## Best Practices

### For Super Admins

1. **Always fill admin fields** when creating a brand
2. **Copy and save** brand ID and admin credentials immediately
3. **Test landing page** before sharing with brand owner
4. **Configure commission slabs** for the brand
5. **Set up Eko credentials** if brand needs separate API access

### For Brand Admins

1. **Change password** after first login
2. **Update profile** with correct information
3. **Configure commission slabs** for your network
4. **Share landing page URL** with potential retailers
5. **Monitor transactions** regularly

### For Custom Domains

1. **Configure DNS records:**
   ```
   Type: A or CNAME
   Host: @ or www
   Value: [Platform IP or domain]
   ```

2. **Wait for DNS propagation** (up to 48 hours)

3. **Configure SSL certificate** for HTTPS

4. **Test domain access** before going live

---

## Troubleshooting

### Brand ID not showing after creation

**Solution:** Check browser console for errors. The success dialog should appear automatically.

### Admin not appearing in Admin Management

**Solution:** 
1. Refresh the Admin Management page
2. Check if admin email already existed (duplicate error)
3. Verify admin was created in success dialog

### Landing page shows default branding

**Solution:**
1. Verify brand ID in URL: `/landing?brand=123`
2. Check brand exists: `GET /api/brands/123`
3. Clear browser cache

### Custom domain not working

**Solution:**
1. Verify DNS records are configured correctly
2. Wait for DNS propagation (up to 48 hours)
3. Check domain is set in brand configuration
4. Verify SSL certificate is configured

### Brand colors not applying

**Solution:**
1. Verify colors are valid hex codes (e.g., `#3B82F6`)
2. Check browser console for CSS errors
3. Clear browser cache and reload

---

## Future Enhancements

- [ ] Custom landing page templates per brand
- [ ] Brand-specific email templates
- [ ] Multi-language support per brand
- [ ] Brand analytics dashboard
- [ ] White-label mobile apps per brand
- [ ] Custom service configurations per brand

---

## Support

For issues or questions:
- Check this documentation first
- Review browser console for errors
- Contact platform support with brand ID and error details

---

**Last Updated:** January 10, 2026
**Version:** 1.0
