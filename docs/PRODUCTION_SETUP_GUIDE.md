# Bank Mitro - Production Setup Guide

**Date**: January 29, 2026  
**Platform**: Bank Mitro Multi-Tenant Financial Services  
**Status**: ✅ Production Ready

---

## Table of Contents

1. [Super Admin Production Credentials](#1-super-admin-production-credentials)
2. [Multi-Tenant Functionality](#2-multi-tenant-functionality)
3. [White-Label Domain Configuration](#3-white-label-domain-configuration)

---

## 1. Super Admin Production Credentials

### 🔐 Login Information

**Login URL**:
```
https://a7oe12i1t4.preview.c24.airoapp.ai/login
```

**Super Admin Credentials**:

| Field | Value |
|-------|-------|
| **User ID** | `BMS20261` |
| **Email** | `superadmin@bankmitro.com` |
| **Password** | `SuperAdmin@123` |
| **Mobile** | `9999999999` |
| **Role** | Super Admin |
| **Name** | Super Admin |

### 🚀 Quick Login Steps

1. **Open Login Page**
   ```
   https://a7oe12i1t4.preview.c24.airoapp.ai/login
   ```

2. **Enter Credentials**
   - User ID: `BMS20261` OR Mobile: `9999999999`
   - Password: `SuperAdmin@123`

3. **Access Super Admin Dashboard**
   - After login, you'll be redirected to Super Admin Dashboard
   - URL: `/super-admin`

### 🔒 Security Recommendations

**⚠️ CRITICAL: Change Default Password Immediately**

1. **After First Login**:
   - Go to Super Admin → Profile
   - Click "Change Password"
   - Use a strong password with:
     - Minimum 12 characters
     - Uppercase and lowercase letters
     - Numbers and special characters
     - Example: `MyB@nkM1tr0#2026!Secure`

2. **Additional Security Measures**:
   - ✅ Use unique passwords for each admin
   - ✅ Enable 2FA (when implemented)
   - ✅ Regularly rotate passwords (every 90 days)
   - ✅ Monitor login activity
   - ✅ Restrict IP access in production
   - ✅ Use HTTPS only

### 📊 Super Admin Capabilities

**What You Can Do**:

1. **Brand Management**
   - Create white-label brands
   - Configure brand identity (logo, colors, domain)
   - Assign Eko API credentials per brand
   - Edit/delete brands

2. **Admin Management**
   - Create brand admins (auto-created with brands)
   - View admin wallet balances
   - Activate/deactivate admin accounts
   - Reset admin passwords

3. **Commission Configuration**
   - Set commission rates for each admin
   - Configure service fees
   - Support percentage or flat rate
   - Manage rates for all services:
     - AEPS (Cash Withdrawal, Balance Enquiry, Mini Statement, Aadhaar Pay)
     - DMT Money Transfer
     - BBPS Bill Payment
     - CMS Cash Management
     - Mobile/DTH Recharge
     - PAN Card Services

4. **UPI Payment Management**
   - View pending payment requests
   - Approve requests (auto-credits admin wallet)
   - Reject requests with reason
   - View payment screenshots
   - Track payment history

5. **System Monitoring**
   - Dashboard statistics
   - Test Eko API connections
   - View API usage
   - Monitor system health

---

## 2. Multi-Tenant Functionality

### 🏢 What is Multi-Tenancy?

Bank Mitro supports **complete white-label multi-tenancy**, allowing you to create multiple independent brands on the same platform. Each brand operates as a separate entity with:

- ✅ **Unique Brand Identity** (logo, colors, domain)
- ✅ **Isolated User Base** (admins, distributors, retailers)
- ✅ **Separate Wallets** (brand-specific wallet management)
- ✅ **Custom Domains** (e.g., `abcfinance.com`, `xyzbanking.com`)
- ✅ **Independent Eko Credentials** (optional per-brand API keys)
- ✅ **Isolated Transactions** (complete data separation)

### 🎯 How Multi-Tenancy Works

#### **Architecture Overview**

```
Bank Mitro Platform
├── Brand A (ABC Finance)
│   ├── Domain: abcfinance.com
│   ├── Admin: admin@abcfinance.com
│   ├── Distributors (10)
│   ├── Retailers (100)
│   ├── Wallet: ₹50,000
│   └── Transactions: Isolated
│
├── Brand B (XYZ Banking)
│   ├── Domain: xyzbanking.com
│   ├── Admin: admin@xyzbanking.com
│   ├── Distributors (5)
│   ├── Retailers (50)
│   ├── Wallet: ₹30,000
│   └── Transactions: Isolated
│
└── Brand C (PayEasy)
    ├── Domain: payeasy.com
    ├── Admin: admin@payeasy.com
    ├── Distributors (15)
    ├── Retailers (200)
    ├── Wallet: ₹100,000
    └── Transactions: Isolated
```

#### **User Hierarchy**

```
Super Admin (You)
└── Brand Admin (Auto-created with brand)
    └── Distributors (Created by admin)
        └── Retailers (Created by distributors)
```

#### **Data Isolation**

- **Users**: Each user linked to `brandId` in database
- **Transactions**: Filtered by user's brand
- **Wallets**: Separate wallet balance per brand
- **Commissions**: Brand-specific commission slabs
- **Reports**: Brand-isolated analytics

### 📋 Creating a Multi-Tenant Brand

#### **Step 1: Login as Super Admin**

```
URL: https://a7oe12i1t4.preview.c24.airoapp.ai/login
User ID: BMS20261
Password: SuperAdmin@123
```

#### **Step 2: Create Brand**

1. Go to **Super Admin Dashboard**
2. Click **"Brands"** in sidebar
3. Click **"Create Brand"** button
4. Fill in the form:

**Brand Identity Section**:
```
Brand Name: ABC Finance
Business Name: ABC Finance Pvt Ltd
Domain: abcfinance.com (optional, for custom domain)
Logo URL: https://example.com/abc-logo.png
Favicon URL: https://example.com/abc-favicon.ico
Primary Color: #3B82F6 (blue)
Secondary Color: #10B981 (green)
```

**Support Information Section**:
```
Support Email: support@abcfinance.com
Support Phone: +91 9876543210
Business Address: 123 Business Street, Mumbai, Maharashtra, India
```

**Brand Admin (Auto-Create) Section**:
```
Admin Email: admin@abcfinance.com
Admin Password: SecurePass123!
Admin Full Name: Rajesh Kumar
Admin Mobile: 9876543210
```

**Eko API Configuration (Optional)**:
```
Developer Key: [Your Eko Developer Key]
Secret Key: [Your Eko Secret Key]
Initiator ID: 9962981729
User Code: 10171001
```

5. Click **"Create Brand"**

#### **Step 3: Success Response**

You'll see a success dialog with:

```json
{
  "brand": {
    "id": 5,
    "brandName": "ABC Finance",
    "businessName": "ABC Finance Pvt Ltd",
    "domain": "abcfinance.com"
  },
  "admin": {
    "id": 123,
    "userId": "BMA20265",
    "email": "admin@abcfinance.com",
    "fullName": "Rajesh Kumar",
    "mobile": "9876543210"
  },
  "landingPageUrl": "https://platform.com/landing?brand=5"
}
```

**Important Information to Save**:
- ✅ Brand ID: `5`
- ✅ Admin User ID: `BMA20265`
- ✅ Admin Email: `admin@abcfinance.com`
- ✅ Admin Password: `SecurePass123!`
- ✅ Landing Page URL: `https://platform.com/landing?brand=5`

#### **Step 4: Share Credentials with Brand Admin**

Send the following to the brand owner:

```
Dear ABC Finance Team,

Your white-label banking platform is ready!

🔐 Admin Login Credentials:
Login URL: https://a7oe12i1t4.preview.c24.airoapp.ai/login
User ID: BMA20265
Email: admin@abcfinance.com
Password: SecurePass123!

🌐 Your Branded Landing Page:
https://a7oe12i1t4.preview.c24.airoapp.ai/landing?brand=5

📱 Share this landing page with your retailers to onboard them.

Please change your password after first login.

Best regards,
Bank Mitro Team
```

### 🔄 Multi-Tenant Workflows

#### **Workflow 1: Brand Admin Creates Network**

1. **Brand Admin Logs In**
   - User ID: `BMA20265`
   - Password: `SecurePass123!`

2. **Creates Distributors**
   - Go to Admin Dashboard → Users
   - Click "Create Distributor"
   - Distributor gets User ID: `BMD20266`
   - Distributor linked to Brand ID: `5`

3. **Distributor Creates Retailers**
   - Distributor logs in with `BMD20266`
   - Creates retailers under their network
   - Retailers get User IDs: `BMR20267`, `BMR20268`, etc.
   - All linked to Brand ID: `5`

4. **Retailers Perform Transactions**
   - Retailers use AEPS, DMT, BBPS services
   - Transactions recorded with Brand ID: `5`
   - Commissions calculated per brand's slab

#### **Workflow 2: Multiple Brands Operating Simultaneously**

**Brand A (ABC Finance)**:
- Domain: `abcfinance.com`
- Admin: `BMA20265`
- 10 Distributors, 100 Retailers
- Total Transactions: ₹10,00,000
- Wallet Balance: ₹50,000

**Brand B (XYZ Banking)**:
- Domain: `xyzbanking.com`
- Admin: `BMA20270`
- 5 Distributors, 50 Retailers
- Total Transactions: ₹5,00,000
- Wallet Balance: ₹30,000

**Data Isolation**:
- ABC Finance admin CANNOT see XYZ Banking users
- XYZ Banking transactions NOT visible to ABC Finance
- Separate wallet balances
- Independent commission structures

### 📊 Multi-Tenant Benefits

**For Super Admin (You)**:
- ✅ Manage multiple brands from single dashboard
- ✅ Earn commission from all brands
- ✅ Centralized monitoring and control
- ✅ Scale to unlimited brands

**For Brand Admins**:
- ✅ Complete white-label branding
- ✅ Custom domain support
- ✅ Independent user management
- ✅ Isolated financial operations
- ✅ Own commission structure

**For End Users (Retailers)**:
- ✅ Branded experience (logo, colors, domain)
- ✅ Trust in familiar brand
- ✅ Seamless service delivery
- ✅ Brand-specific support

---

## 3. White-Label Domain Configuration

### 🌐 Overview

Each brand can have its own custom domain (e.g., `abcfinance.com`) that displays:
- ✅ Brand-specific landing page
- ✅ Brand logo and colors
- ✅ Brand contact information
- ✅ Custom login experience

### 📋 Domain Configuration Values

#### **Required DNS Records**

**Option 1: A Record (Recommended)**
```
Type: A
Name: @ (or leave blank for root domain)
Value: [Your Server IP Address]
TTL: 3600 (1 hour)
```

**Option 2: CNAME Record (For Subdomains)**
```
Type: CNAME
Name: www (or any subdomain)
Value: a7oe12i1t4.preview.c24.airoapp.ai
TTL: 3600 (1 hour)
```

#### **Example Configurations**

**For Root Domain (abcfinance.com)**:
```
Type: A
Host: @
Value: 50.63.132.44
TTL: 3600
```

**For Subdomain (app.abcfinance.com)**:
```
Type: CNAME
Host: app
Value: a7oe12i1t4.preview.c24.airoapp.ai
TTL: 3600
```

**For WWW (www.abcfinance.com)**:
```
Type: CNAME
Host: www
Value: a7oe12i1t4.preview.c24.airoapp.ai
TTL: 3600
```

### 🔧 Step-by-Step Domain Setup

#### **Step 1: Create Brand with Domain**

1. Login as Super Admin
2. Go to Brands → Create Brand
3. Fill in brand details
4. **Important**: Set the **Domain** field:
   ```
   Domain: abcfinance.com
   ```
   (Do NOT include `http://` or `https://`)

5. Complete brand creation

#### **Step 2: Configure DNS at Domain Registrar**

**Popular Registrars**:

**GoDaddy**:
1. Login to GoDaddy account
2. Go to "My Products" → "Domains"
3. Click "DNS" next to your domain
4. Click "Add" to add new record
5. Select record type (A or CNAME)
6. Enter values from table above
7. Click "Save"

**Namecheap**:
1. Login to Namecheap account
2. Go to "Domain List"
3. Click "Manage" next to your domain
4. Go to "Advanced DNS" tab
5. Click "Add New Record"
6. Enter record details
7. Click "Save All Changes"

**Cloudflare**:
1. Login to Cloudflare account
2. Select your domain
3. Go to "DNS" tab
4. Click "Add record"
5. Enter record details
6. Set Proxy status (Orange = Proxied, Gray = DNS Only)
7. Click "Save"

**Google Domains**:
1. Login to Google Domains
2. Select your domain
3. Go to "DNS" section
4. Scroll to "Custom resource records"
5. Add record with details
6. Click "Add"

#### **Step 3: Wait for DNS Propagation**

**Propagation Time**: 5 minutes to 48 hours (typically 30 minutes)

**Check Propagation Status**:

1. **Using Online Tools**:
   - https://www.whatsmydns.net/
   - Enter your domain: `abcfinance.com`
   - Select record type: `A` or `CNAME`
   - Check if records are visible globally

2. **Using Command Line**:
   ```bash
   # Check A record
   nslookup abcfinance.com
   
   # Check CNAME record
   nslookup www.abcfinance.com
   
   # Detailed DNS query
   dig abcfinance.com
   ```

#### **Step 4: Test Domain Access**

1. **Open Browser**
   ```
   https://abcfinance.com/landing
   ```

2. **Verify Branding**:
   - ✅ Brand logo appears in header
   - ✅ Brand name in hero section
   - ✅ Brand colors applied
   - ✅ Brand contact info in footer
   - ✅ "Welcome to ABC Finance" message

3. **Test Login**:
   ```
   https://abcfinance.com/login
   ```
   - Admin can login with brand credentials
   - Dashboard shows brand branding

#### **Step 5: Configure SSL Certificate (HTTPS)**

**Option 1: Let's Encrypt (Free)**
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot --nginx -d abcfinance.com -d www.abcfinance.com

# Auto-renewal
sudo certbot renew --dry-run
```

**Option 2: Cloudflare (Free)**
1. Add domain to Cloudflare
2. Update nameservers at registrar
3. Enable "Full (Strict)" SSL mode
4. Certificate auto-provisioned

**Option 3: Commercial SSL**
- Purchase from registrar or SSL provider
- Generate CSR on server
- Install certificate files
- Configure web server

### 🎨 Brand-Specific Customization

#### **What Gets Customized**

**Landing Page**:
- Hero section: "Welcome to [Brand Name]"
- Description: "[Business Name] offers complete suite..."
- Logo: Brand logo in header and footer
- Colors: Primary and secondary colors applied
- Contact: Brand email, phone, address

**Login Page**:
- Logo: Brand logo displayed
- Colors: Brand colors applied to buttons and accents
- Footer: Brand name in copyright

**Dashboard**:
- Sidebar: Brand logo at top
- Colors: Brand colors in sidebar gradient
- Header: Brand name displayed

**Receipts & Documents**:
- Header: Brand logo and name
- Footer: Brand contact information
- Colors: Brand colors in design

#### **Configuration Fields**

**Required for Basic Branding**:
```
Brand Name: ABC Finance
Business Name: ABC Finance Pvt Ltd
```

**Optional for Enhanced Branding**:
```
Domain: abcfinance.com
Logo URL: https://cdn.example.com/abc-logo.png
Favicon URL: https://cdn.example.com/abc-favicon.ico
Primary Color: #3B82F6 (hex code)
Secondary Color: #10B981 (hex code)
Support Email: support@abcfinance.com
Support Phone: +91 9876543210
Address: 123 Business Street, Mumbai, India
```

### 🔍 Troubleshooting Domain Issues

#### **Issue 1: Domain Not Resolving**

**Symptoms**: "Site can't be reached" error

**Solutions**:
1. ✅ Verify DNS records are correct
2. ✅ Wait for DNS propagation (up to 48 hours)
3. ✅ Check nameservers are pointing to correct provider
4. ✅ Clear browser DNS cache: `chrome://net-internals/#dns`
5. ✅ Try different browser or incognito mode
6. ✅ Check domain hasn't expired

#### **Issue 2: Shows Default Branding**

**Symptoms**: Domain loads but shows "Bank Mitro" instead of brand

**Solutions**:
1. ✅ Verify domain is set in brand configuration
2. ✅ Check domain spelling matches exactly (no www if not configured)
3. ✅ Clear browser cache and reload
4. ✅ Check API endpoint: `GET /api/brands/by-domain?domain=abcfinance.com`
5. ✅ Verify brand is active in database

#### **Issue 3: SSL Certificate Error**

**Symptoms**: "Your connection is not private" warning

**Solutions**:
1. ✅ Install SSL certificate for domain
2. ✅ Verify certificate covers domain (and www subdomain)
3. ✅ Check certificate hasn't expired
4. ✅ Use Cloudflare for automatic SSL
5. ✅ Force HTTPS redirect in web server config

#### **Issue 4: Mixed Content Warnings**

**Symptoms**: Some resources load over HTTP instead of HTTPS

**Solutions**:
1. ✅ Update logo URL to use HTTPS
2. ✅ Update favicon URL to use HTTPS
3. ✅ Check all external resources use HTTPS
4. ✅ Enable "Content Security Policy" headers

### 📊 Domain Management Best Practices

**For Super Admin**:
1. ✅ Document all domain configurations
2. ✅ Keep DNS records backed up
3. ✅ Monitor SSL certificate expiry dates
4. ✅ Test domains regularly
5. ✅ Maintain list of all brand domains

**For Brand Admins**:
1. ✅ Use professional domain name
2. ✅ Keep domain registration current
3. ✅ Enable auto-renewal at registrar
4. ✅ Use HTTPS only
5. ✅ Monitor domain performance

**Security Considerations**:
1. ✅ Enable DNSSEC at registrar
2. ✅ Use strong registrar account password
3. ✅ Enable 2FA at domain registrar
4. ✅ Lock domain to prevent unauthorized transfers
5. ✅ Monitor DNS changes
6. ✅ Use Cloudflare for DDoS protection

---

## 🚀 Quick Reference

### Super Admin Login
```
URL: https://a7oe12i1t4.preview.c24.airoapp.ai/login
User ID: BMS20261
Password: SuperAdmin@123
```

### Create Brand
```
Super Admin → Brands → Create Brand
- Fill brand details
- Set domain (e.g., abcfinance.com)
- Create admin credentials
- Save and get Brand ID
```

### Configure DNS
```
Type: A
Host: @
Value: [Server IP]
TTL: 3600
```

### Test Domain
```
https://abcfinance.com/landing
https://abcfinance.com/login
```

### Share with Brand Admin
```
User ID: BMA20265
Email: admin@abcfinance.com
Password: [Set during creation]
Login: https://abcfinance.com/login
```

---

## 📞 Support

For technical assistance:

1. **Check Documentation**:
   - `docs/SUPER_ADMIN_GUIDE.md`
   - `docs/BRAND_SYSTEM_COMPLETE.md`
   - `docs/BRAND_LANDING_PAGE_GUIDE.md`

2. **Review Logs**:
   - Browser console (F12)
   - Server logs
   - Database queries

3. **Test APIs**:
   - `GET /api/brands/:brandId`
   - `GET /api/brands/by-domain?domain=example.com`
   - `POST /api/super-admin/brands`

---

## ✅ Production Checklist

Before going live:

- [ ] Change super admin password
- [ ] Create first brand
- [ ] Configure DNS for brand domain
- [ ] Install SSL certificate
- [ ] Test brand landing page
- [ ] Test admin login
- [ ] Configure commission slabs
- [ ] Set up Eko API credentials
- [ ] Test AEPS/DMT/BBPS services
- [ ] Configure backup system
- [ ] Set up monitoring and alerts
- [ ] Review security settings
- [ ] Enable firewall rules
- [ ] Configure rate limiting
- [ ] Test wallet operations
- [ ] Verify transaction receipts

---

**Last Updated**: January 29, 2026  
**Version**: 1.0  
**Status**: ✅ Production Ready
