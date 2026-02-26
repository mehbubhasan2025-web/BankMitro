# Super Admin Login Credentials

## 🔐 Login Information

### **Login URL**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/login
```

### **Super Admin Credentials**

| Field | Value |
|-------|-------|
| **Email** | `superadmin@bankmitro.com` |
| **Password** | `SuperAdmin@123` |
| **Role** | Super Admin |
| **Name** | Super Admin |
| **Phone** | 9999999999 |

---

## 🚀 Quick Start Guide

### **Step 1: Login**
1. Open the login URL in your browser
2. Enter email: `superadmin@bankmitro.com`
3. Enter password: `SuperAdmin@123`
4. Click "Login"

### **Step 2: Access Super Admin Dashboard**
After successful login, you'll be redirected to:
```
https://a7oe12i1t4.preview.c24.airoapp.ai/super-admin
```

### **Step 3: Explore Features**
You now have access to:
- ✅ **Dashboard** - Overview statistics
- ✅ **Admin Management** - Create/manage white-label admins
- ✅ **Brand Management** - Create/manage brands
- ✅ **Commission Config** - Set commission rates
- ✅ **UPI Payments** - Approve/reject wallet loading requests
- ✅ **Eko API Config** - Manage Eko credentials

---

## 🔧 Creating Additional Super Admins

If you need to create more super admin accounts:

### **Method 1: Using npm script (Recommended)**
```bash
npm run create-super-admin
```

This will:
- Check if super admin already exists
- Create a new super admin if none exists
- Display the credentials

### **Method 2: Manual Database Entry**
1. Hash your password using SHA-256
2. Insert into `users` table with `role = 'super_admin'`
3. Set `isActive = true` and `isVerified = true`

### **Method 3: Modify the Script**
Edit `scripts/create-super-admin.ts` to create a different super admin:
```typescript
const email = 'your-email@example.com';
const password = 'YourSecurePassword123';
const fullName = 'Your Name';
const phone = '1234567890';
```

Then run:
```bash
npx tsx scripts/create-super-admin.ts
```

---

## ⚠️ Security Best Practices

### **IMPORTANT: Change Default Password**
The default password `SuperAdmin@123` should be changed immediately after first login.

**To change password:**
1. Login to super admin dashboard
2. Go to Profile/Settings (when implemented)
3. Update password to a strong, unique password

### **Password Requirements**
- Minimum 8 characters
- Include uppercase and lowercase letters
- Include numbers
- Include special characters
- Don't use common words or patterns

### **Recommended Password Format**
```
Example: MyB@nkM1tr0#2026!
```

### **Additional Security Measures**
1. **Enable 2FA** (when implemented)
2. **Use unique passwords** for each admin account
3. **Regularly rotate passwords** (every 90 days)
4. **Monitor login activity** through audit logs
5. **Restrict IP access** in production (firewall rules)
6. **Use HTTPS only** in production

---

## 🎯 Super Admin Capabilities

### **What Super Admin Can Do:**

#### **1. Admin Management**
- Create white-label admins
- Assign brands to admins
- View admin wallet balances
- Activate/deactivate admin accounts
- Delete admin accounts

#### **2. Brand Management**
- Create new brands
- Configure brand identity (logo, colors, domain)
- Set support contact information
- Assign Eko API credentials per brand
- Edit/delete brands

#### **3. Commission Configuration**
- Set commission rates for each admin
- Configure service fees
- Support percentage or flat rate
- Manage rates for 10+ service types:
  - AEPS Cash Withdrawal
  - AEPS Balance Enquiry
  - AEPS Mini Statement
  - AEPS Aadhaar Pay
  - DMT Money Transfer
  - BBPS Bill Payment
  - CMS Cash Management
  - Mobile Recharge
  - DTH Recharge
  - PAN Card Services

#### **4. UPI Payment Management**
- View pending payment requests
- Approve requests (auto-credits admin wallet)
- Reject requests with reason
- View payment screenshots
- Track payment history

#### **5. Eko API Configuration**
- Test Eko API connections
- View API usage statistics
- Manage API credentials
- Monitor API health

### **What Super Admin CANNOT Do:**
- Perform AEPS/DMT/BBPS transactions (admin/retailer function)
- Access individual admin's transaction data (privacy)
- Modify completed transactions
- Delete transaction history

---

## 📊 Dashboard Overview

After login, you'll see:

### **Statistics Cards**
- Total Admins
- Total Brands
- Pending UPI Requests
- Total Commission Earned
- Active Users
- Total Transactions

### **Quick Actions**
- Create New Admin
- Create New Brand
- View Pending UPI Requests
- Configure Commissions

### **Navigation Menu**
- 🏠 Dashboard
- 👥 Admins
- 🏢 Brands
- 💰 Commission
- 💳 UPI Payments
- ⚙️ Eko Config

---

## 🔄 Typical Workflows

### **Workflow 1: Onboard New White-Label Admin**

1. **Create Brand**
   - Go to "Brands" page
   - Click "Create Brand"
   - Enter brand details (name, domain, logo, colors)
   - Add Eko API credentials
   - Save brand

2. **Create Admin**
   - Go to "Admins" page
   - Click "Create Admin"
   - Enter admin details (name, email, phone)
   - Assign the brand created in step 1
   - Set initial wallet balance (optional)
   - Save admin

3. **Configure Commission**
   - Go to "Commission" page
   - Click "Add Commission Config"
   - Select the admin
   - Choose service type
   - Set commission rate (percentage or flat)
   - Set service fee (what admin charges downline)
   - Save configuration

4. **Notify Admin**
   - Send login credentials to admin
   - Provide brand-specific login URL
   - Share commission structure

### **Workflow 2: Approve Wallet Loading**

1. **Receive Request**
   - Admin submits UPI payment request
   - Request appears in "UPI Payments" page

2. **Review Request**
   - Go to "UPI Payments" page
   - Click "Pending" tab
   - View request details:
     - Admin name and email
     - Amount requested
     - UPI Transaction ID
     - Payment screenshot

3. **Verify Payment**
   - Click "View Screenshot"
   - Verify UPI transaction ID matches
   - Verify amount matches
   - Check payment timestamp

4. **Approve or Reject**
   - **If Valid:** Click "Approve & Credit Wallet"
     - Admin wallet credited automatically
     - Transaction recorded
     - Status updated to "Approved"
   - **If Invalid:** Click "Reject"
     - Enter rejection reason
     - Admin notified
     - Status updated to "Rejected"

### **Workflow 3: Monitor System Health**

1. **Check Dashboard Stats**
   - View total admins, brands, users
   - Monitor pending UPI requests
   - Track commission earnings

2. **Test Eko API**
   - Go to "Eko Config" page
   - Click "Test Connection"
   - View API response
   - Check usage statistics

3. **Review Commission Config**
   - Go to "Commission" page
   - Verify all admins have commission rates
   - Check for duplicate configurations
   - Update rates as needed

---

## 🆘 Troubleshooting

### **Cannot Login**

**Problem:** "Invalid credentials" error

**Solutions:**
1. Verify email is exactly: `superadmin@bankmitro.com`
2. Verify password is exactly: `SuperAdmin@123`
3. Check for extra spaces before/after credentials
4. Try clearing browser cache and cookies
5. Try a different browser
6. Check if super admin exists in database:
   ```bash
   npm run create-super-admin
   ```

### **Redirected to Wrong Page**

**Problem:** After login, not seeing super admin dashboard

**Solutions:**
1. Check user role in database (should be `super_admin`)
2. Clear browser cache and cookies
3. Logout and login again
4. Check browser console for errors

### **UPI Approval Not Working**

**Problem:** Clicking "Approve" doesn't credit wallet

**Solutions:**
1. Check browser console for errors
2. Verify admin exists in database
3. Check admin wallet balance before/after
4. Review transaction logs
5. Check API endpoint logs

### **Brand Creation Fails**

**Problem:** Cannot create new brand

**Solutions:**
1. Verify all required fields are filled
2. Check domain format (no http/https)
3. Verify Eko credentials are valid
4. Check for duplicate brand names
5. Review browser console errors

---

## 📞 Support

For technical support or issues:

1. **Check Documentation**
   - `docs/SUPER_ADMIN_GUIDE.md` - Complete feature guide
   - `docs/SUPER_ADMIN_IMPLEMENTATION_STATUS.md` - Implementation details
   - `docs/QUICK_START.md` - General platform guide

2. **Review Logs**
   - Browser console (F12)
   - Server logs (`logs/` directory)
   - Database query logs

3. **Database Access**
   - Use database client to verify data
   - Check user roles and permissions
   - Review transaction records

---

## 📝 Notes

- **Default Password:** `SuperAdmin@123` should be changed immediately
- **Password Hashing:** Uses SHA-256 (crypto module)
- **Session Duration:** 24 hours (JWT expiry)
- **Role Hierarchy:** Super Admin > Admin > Distributor > Retailer
- **Database Table:** `users` with `role = 'super_admin'`

---

## 🔒 Production Deployment

Before deploying to production:

1. ✅ Change default super admin password
2. ✅ Use strong, unique passwords
3. ✅ Enable HTTPS (SSL certificate)
4. ✅ Configure firewall rules
5. ✅ Set up database backups
6. ✅ Enable audit logging
7. ✅ Configure rate limiting
8. ✅ Set up monitoring and alerts
9. ✅ Review security checklist in `docs/PRE_LAUNCH_CHECKLIST.md`

---

**Last Updated:** January 4, 2026
**Version:** 1.0.0
**Status:** Production Ready ✅
