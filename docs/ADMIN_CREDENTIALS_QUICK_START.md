# Super Admin Login - Quick Start

**Last Updated**: January 29, 2026

---

## 🚀 Quick Login

### Super Admin Portal

```
╭──────────────────────────────────────────────────╮
│  SUPER ADMIN LOGIN                            │
├──────────────────────────────────────────────────┤
│  URL:      /super-admin/login                 │
│  Email:    superadmin@bankmitro.com          │
│  Password: SuperAdmin@123                    │
╰──────────────────────────────────────────────────╯
```

### Regular User Login

```
╭──────────────────────────────────────────────────╮
│  REGULAR USER LOGIN                           │
├──────────────────────────────────────────────────┤
│  URL:      /login                             │
│  User ID:  BMA20261 (or Mobile: 9876543210) │
│  Password: (your password)                   │
╰──────────────────────────────────────────────────╯
```

---

## 🔑 Key Differences

| Feature | Super Admin | Regular Users |
|---------|-------------|---------------|
| **Portal** | `/super-admin/login` | `/login` |
| **Login Method** | Email + Password | User ID or Mobile + Password |
| **Example** | `superadmin@bankmitro.com` | `BMA20261` or `9876543210` |
| **API Endpoint** | `/api/auth/super-admin/login` | `/api/auth/login` |
| **Can Access** | Super Admin Dashboard | Role-specific Dashboard |

---

## ⚠️ Important Notes

1. **Super Admin CANNOT login at `/login`** - Must use `/super-admin/login`
2. **Regular users CANNOT login at `/super-admin/login`** - Must use `/login`
3. **Email-based login is ONLY for Super Admin**
4. **User ID/Mobile login is ONLY for regular users**

---

## 🔧 Troubleshooting

### "User ID or Mobile Number is required"
➡️ You're at the wrong login page!  
✅ Super Admin should go to: `/super-admin/login`

### "Email and password are required"
➡️ You're at the super admin portal but trying to use User ID  
✅ Use email: `superadmin@bankmitro.com`

### "Super Admin must use the dedicated portal"
➡️ You're trying to login as super admin at `/login`  
✅ Go to: `/super-admin/login`

### "Access denied. Super Admin credentials required"
➡️ You're at super admin portal but not a super admin  
✅ Regular users go to: `/login`

---

## 📞 Need Help?

Run these diagnostic scripts:

```bash
# Check if super admin exists
npx tsx scripts/check-super-admin.ts

# Reset super admin credentials
npx tsx scripts/fix-super-admin.ts

# Test login functionality
npx tsx scripts/test-super-admin-login.ts
```

---

**Status**: ✅ Working  
**Last Verified**: January 29, 2026
