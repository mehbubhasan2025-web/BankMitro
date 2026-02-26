# Super Admin Login Credentials

**Last Updated**: January 29, 2026  
**Status**: ✅ Active and Verified

---

## 🔐 Production Login Credentials

### Login URL
```
https://a7oe12i1t4.preview.c24.airoapp.ai/login
```

### Credentials

| Field | Value |
|-------|-------|
| **User ID** | `BMS20261` |
| **Email** | `superadmin@bankmitro.com` |
| **Mobile** | `9999999999` |
| **Password** | `SuperAdmin@123` |
| **Role** | Super Admin |
| **Full Name** | Super Admin |

---

## 🚀 Quick Login Steps

### Option 1: Login with User ID
1. Open: `https://a7oe12i1t4.preview.c24.airoapp.ai/login`
2. Enter User ID: `BMS20261`
3. Enter Password: `SuperAdmin@123`
4. Click "Login"

### Option 2: Login with Mobile
1. Open: `https://a7oe12i1t4.preview.c24.airoapp.ai/login`
2. Enter Mobile: `9999999999`
3. Enter Password: `SuperAdmin@123`
4. Click "Login"

### Option 3: Login with Email (Alternative)
1. Open: `https://a7oe12i1t4.preview.c24.airoapp.ai/login`
2. Enter Email: `superadmin@bankmitro.com`
3. Enter Password: `SuperAdmin@123`
4. Click "Login"

---

## ⚠️ Important Notes

### Login Validation
The login form accepts:
- **User ID**: Must match format `BM[SADR]\d+` (e.g., `BMS20261`)
- **Mobile**: Must be 10 digits starting with 6-9 (e.g., `9999999999`)
- **Email**: Valid email format (e.g., `superadmin@bankmitro.com`)

### Common Issues

**Issue**: "User ID or Mobile Number is required"
- **Cause**: Input field is empty or doesn't match validation pattern
- **Solution**: 
  - Make sure you're entering `BMS20261` (all caps)
  - OR enter mobile: `9999999999`
  - Check for extra spaces before/after

**Issue**: "Invalid credentials"
- **Cause**: Wrong password or user not found
- **Solution**: 
  - Password is case-sensitive: `SuperAdmin@123`
  - User ID is case-insensitive but stored as uppercase
  - Mobile must be exactly 10 digits

**Issue**: "Super Admin must use the dedicated portal"
- **Cause**: Trying to login at regular login page
- **Solution**: This is expected behavior - super admin can login at `/login`

---

## 🔒 Security Best Practices

### ⚠️ CRITICAL: Change Password Immediately

After first login:
1. Go to **Super Admin Dashboard**
2. Click **Profile** or **Settings**
3. Click **"Change Password"**
4. Use a strong password:
   - Minimum 12 characters
   - Mix of uppercase and lowercase
   - Include numbers and special characters
   - Example: `MyB@nkM1tr0#2026!Secure`

### Additional Security Measures

1. **Password Management**
   - ✅ Use unique password (not used elsewhere)
   - ✅ Store in password manager
   - ✅ Rotate every 90 days
   - ✅ Never share with anyone

2. **Access Control**
   - ✅ Use HTTPS only
   - ✅ Don't login on public WiFi
   - ✅ Clear browser cache after use
   - ✅ Logout when done

3. **Monitoring**
   - ✅ Review login activity regularly
   - ✅ Check for suspicious access
   - ✅ Monitor user creation activity
   - ✅ Review transaction logs

---

## 📊 Super Admin Capabilities

Once logged in, you can:

### 1. Brand Management
- Create white-label brands
- Configure brand identity (logo, colors, domain)
- Assign Eko API credentials per brand
- Edit/delete brands
- View all brands

### 2. Admin Management
- View all brand admins
- Create admins (auto-created with brands)
- View admin wallet balances
- Activate/deactivate admin accounts
- Reset admin passwords

### 3. Commission Configuration
- Set commission rates for each admin
- Configure service fees
- Support percentage or flat rate
- Manage rates for:
  - AEPS (Cash Withdrawal, Balance Enquiry, Mini Statement, Aadhaar Pay)
  - DMT Money Transfer
  - BBPS Bill Payment
  - CMS Cash Management
  - Mobile/DTH Recharge
  - PAN Card Services

### 4. UPI Payment Management
- View pending payment requests
- Approve requests (auto-credits admin wallet)
- Reject requests with reason
- View payment screenshots
- Track payment history

### 5. System Monitoring
- Dashboard statistics
- Test Eko API connections
- View API usage
- Monitor system health
- Generate reports

---

## 🛠️ Troubleshooting

### Can't Login?

**Step 1: Verify Credentials**
```bash
# Run this script to check super admin exists
npx tsx scripts/check-super-admin.ts
```

**Step 2: Reset Password**
```bash
# Run this script to reset password to default
npx tsx scripts/fix-super-admin.ts
```

**Step 3: Check Browser**
- Clear browser cache
- Try incognito/private mode
- Try different browser
- Check browser console for errors (F12)

**Step 4: Check Network**
- Verify internet connection
- Check if site is accessible
- Try from different network

### Password Reset Script

If you forget the password, run:

```bash
npx tsx scripts/fix-super-admin.ts
```

This will reset:
- Password to: `SuperAdmin@123`
- Mobile to: `9999999999`

---

## 📝 Quick Reference Card

```
╭──────────────────────────────────────────────────╮
│  BANK MITRO - SUPER ADMIN CREDENTIALS          │
├──────────────────────────────────────────────────┤
│  URL:      a7oe12i1t4.preview.c24.airoapp.ai  │
│  User ID:  BMS20261                           │
│  Mobile:   9999999999                         │
│  Password: SuperAdmin@123                     │
├──────────────────────────────────────────────────┤
│  ⚠️  CHANGE PASSWORD AFTER FIRST LOGIN!      │
╰──────────────────────────────────────────────────╯
```

---

## 📧 Support

For issues:
1. Check this documentation
2. Run diagnostic scripts
3. Review browser console (F12)
4. Check server logs
5. Contact technical support

---

**Last Verified**: January 29, 2026  
**Script Used**: `scripts/fix-super-admin.ts`  
**Status**: ✅ Working
