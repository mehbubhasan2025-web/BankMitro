# Production API Credentials Setup Guide

**Date**: January 27, 2026  
**Status**: Configuration Required

## Overview

This guide will help you configure all production API credentials for Bank Mitro before deployment.

## Current Secrets Status

### ✅ Already Configured

Based on the secrets list, you have:

1. **EKO_API_BASE_URL** - Eko API endpoint
2. **EKO_DEVELOPER_KEY** - Eko developer key
3. **EKO_INITIATOR_ID** - Eko initiator ID
4. **EKO_SECRET_KEY** - Eko secret key
5. **RECHARGEDADDY_API_KEY** - RechargeDaddy API key
6. **RECHARGEDADDY_BASE_URL** - RechargeDaddy API endpoint
7. **RECHARGEDADDY_MEMBER_ID** - RechargeDaddy member ID

### Current Configuration

```bash
# Eko Production Credentials
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=3d82ff0af56397758217a0a70f470472
EKO_SECRET_KEY=938e7927-6148-4c22-ac44-68af026c6000
EKO_INITIATOR_ID=8617392845

# RechargeDaddy Credentials
RECHARGEDADDY_BASE_URL=(configured)
RECHARGEDADDY_API_KEY=(configured)
RECHARGEDADDY_MEMBER_ID=(configured)
```

## ⚠️ Critical: Verify Production Status

### Eko Credentials

**Current Status**: Production credentials are configured

**What You Need to Verify**:

1. **IP Whitelisting**
   - Your production server IP must be whitelisted by Eko
   - Contact Eko support to whitelist your production IP
   - Without this, API calls will fail with 403 errors

2. **Merchant Onboarding Status**
   - Verify your Eko merchant account is approved
   - Check if you have access to production APIs
   - Confirm your initiator ID is active

3. **API Access**
   - Test API connectivity from production server
   - Verify all endpoints are accessible
   - Check rate limits and quotas

**How to Verify Eko Production**:

```bash
# Test Eko API connectivity
curl -X GET "https://api.eko.in:25002/ekoicici/v1/agent/user_code:8617392845" \
  -H "developer_key: 3d82ff0af56397758217a0a70f470472" \
  -H "secret-key: 938e7927-6148-4c22-ac44-68af026c6000"
```

**Expected Response**:
- Status 200: Credentials are valid
- Status 403: IP not whitelisted
- Status 401: Invalid credentials

### RechargeDaddy Credentials

**Current Status**: Credentials are configured

**What You Need to Verify**:

1. **Production Mode**
   - Confirm you're using production API endpoint (not test)
   - Verify API key is for production environment
   - Check member ID is active

2. **Balance Check**
   - Verify your RechargeDaddy wallet has sufficient balance
   - Check minimum balance requirements
   - Set up auto-reload if available

3. **Callback URL**
   - Configure production callback URL in RechargeDaddy dashboard
   - Format: `https://your-domain.com/api/rechargedaddy/callback`
   - Test callback reception

**How to Verify RechargeDaddy Production**:

```bash
# Test RechargeDaddy API
curl -X POST "YOUR_BASE_URL/api/balance" \
  -H "Content-Type: application/json" \
  -d '{
    "memberid": "YOUR_MEMBER_ID",
    "apikey": "YOUR_API_KEY"
  }'
```

**Expected Response**:
```json
{
  "status": "success",
  "balance": "10000.00"
}
```

## 🔧 Configuration Steps

### Step 1: Verify Current Credentials

Let's verify all your current credentials are production-ready:

**Eko Checklist**:
- [ ] Using production URL (`https://api.eko.in:25002/ekoicici`)
- [ ] Developer key is for production
- [ ] Secret key is for production
- [ ] Initiator ID is approved and active
- [ ] IP whitelisting completed

**RechargeDaddy Checklist**:
- [ ] Using production base URL
- [ ] API key is for production
- [ ] Member ID is active
- [ ] Wallet has sufficient balance
- [ ] Callback URL configured

### Step 2: Update Credentials (If Needed)

If you need to update any credentials, I can help you do that securely.

**For Eko**:
- If you need different production credentials
- If you need to switch from sandbox to production
- If credentials have been rotated

**For RechargeDaddy**:
- If you need to update API key
- If you need to change member ID
- If base URL needs updating

### Step 3: Add Missing Credentials

You may need additional credentials for:

1. **Database** (Production MySQL)
   - `DATABASE_URL` or connection string
   - Host, port, username, password, database name

2. **JWT Secret** (For token signing)
   - `JWT_SECRET` - Strong random string
   - `JWT_EXPIRES_IN` - Token expiration time

3. **Email Service** (For notifications)
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_USER`
   - `SMTP_PASSWORD`

4. **SMS Service** (For OTP)
   - `SMS_API_KEY`
   - `SMS_SENDER_ID`

5. **File Storage** (If using cloud storage)
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `S3_BUCKET_NAME`

## 🚀 Production Deployment Secrets

### Required for Production

```bash
# Eko Production
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=your_production_developer_key
EKO_SECRET_KEY=your_production_secret_key
EKO_INITIATOR_ID=your_production_initiator_id

# RechargeDaddy Production
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=your_production_api_key
RECHARGEDADDY_MEMBER_ID=your_production_member_id

# Database (Production)
DATABASE_HOST=your_production_db_host
DATABASE_PORT=3306
DATABASE_USER=your_db_user
DATABASE_PASSWORD=your_db_password
DATABASE_NAME=bankmitro_production

# JWT
JWT_SECRET=your_strong_random_secret_min_32_chars
JWT_EXPIRES_IN=7d

# Application
NODE_ENV=production
PORT=3000
APP_URL=https://your-domain.com

# Optional: Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# Optional: SMS
SMS_API_KEY=your_sms_api_key
SMS_SENDER_ID=BNKMTR
```

## 📝 Credential Verification Commands

### Test Eko Production API

```bash
# Check agent details
curl -X GET "https://api.eko.in:25002/ekoicici/v1/agent/user_code:YOUR_INITIATOR_ID" \
  -H "developer_key: YOUR_DEVELOPER_KEY" \
  -H "secret-key: YOUR_SECRET_KEY"
```

### Test RechargeDaddy API

```bash
# Check balance
curl -X POST "YOUR_BASE_URL/api/balance" \
  -H "Content-Type: application/json" \
  -d '{
    "memberid": "YOUR_MEMBER_ID",
    "apikey": "YOUR_API_KEY"
  }'
```

### Test Database Connection

```bash
# From your server
mysql -h YOUR_DB_HOST -u YOUR_DB_USER -p YOUR_DB_NAME
```

## 🔐 Security Best Practices

### 1. Never Commit Secrets

- Never commit `.env` files to git
- Use `.gitignore` to exclude sensitive files
- Use environment variables or secret management

### 2. Rotate Credentials Regularly

- Change API keys every 90 days
- Rotate JWT secrets periodically
- Update database passwords regularly

### 3. Use Strong Secrets

- JWT_SECRET: Minimum 32 characters, random
- Database passwords: Strong, unique passwords
- API keys: Never share or expose publicly

### 4. Limit Access

- Use IP whitelisting where possible
- Implement rate limiting
- Monitor API usage for anomalies

## 🧪 Testing Production Credentials

### Pre-Deployment Testing

Before deploying, test all credentials:

1. **Eko API**
   - Test agent details fetch
   - Test bank list fetch
   - Test customer onboarding (sandbox)
   - Verify IP whitelisting

2. **RechargeDaddy API**
   - Test balance check
   - Test operator list fetch
   - Test small recharge (₹10)
   - Verify callback reception

3. **Database**
   - Test connection
   - Run migrations
   - Verify data integrity
   - Test backup/restore

4. **Application**
   - Test login/logout
   - Test user creation
   - Test wallet operations
   - Test all services

## 📋 Deployment Checklist

### Before Deployment

- [ ] All production credentials configured
- [ ] Eko IP whitelisting completed
- [ ] RechargeDaddy callback URL set
- [ ] Database migrated to production
- [ ] JWT secret generated and set
- [ ] All API endpoints tested
- [ ] User ID migration completed
- [ ] Demo credentials updated
- [ ] Error logging configured
- [ ] Monitoring set up

### After Deployment

- [ ] Verify all services are running
- [ ] Test login with demo credentials
- [ ] Test AEPS onboarding flow
- [ ] Test DMT transaction
- [ ] Test recharge service
- [ ] Test BBPS payment
- [ ] Monitor error logs
- [ ] Check API response times
- [ ] Verify database connections
- [ ] Test backup procedures

## 🆘 Troubleshooting

### Issue: Eko API Returns 403

**Cause**: IP not whitelisted

**Solution**:
1. Get your production server IP
2. Contact Eko support
3. Request IP whitelisting
4. Wait for confirmation
5. Test again

### Issue: RechargeDaddy Balance Shows 0

**Cause**: Insufficient wallet balance

**Solution**:
1. Login to RechargeDaddy dashboard
2. Add funds to wallet
3. Verify balance via API
4. Set up auto-reload

### Issue: Database Connection Failed

**Cause**: Invalid credentials or network issue

**Solution**:
1. Verify database credentials
2. Check database server is running
3. Verify network connectivity
4. Check firewall rules
5. Test connection manually

### Issue: JWT Token Invalid

**Cause**: JWT_SECRET mismatch or expired

**Solution**:
1. Verify JWT_SECRET is set correctly
2. Check token expiration time
3. Clear browser cache
4. Re-login to get new token

## 📞 Support Contacts

### Eko Support
- **Email**: support@eko.in
- **Phone**: +91-XXXXXXXXXX
- **Portal**: https://developers.eko.in

### RechargeDaddy Support
- **Email**: support@rechargedaddy.in
- **Phone**: +91-XXXXXXXXXX
- **Portal**: https://rechargedaddy.in

## 🎯 Next Steps

1. **Verify Current Credentials**
   - Test Eko API connectivity
   - Test RechargeDaddy API
   - Check IP whitelisting status

2. **Add Missing Credentials**
   - Database connection string
   - JWT secret
   - Email/SMS credentials (optional)

3. **Run Tests**
   - Test all API integrations
   - Verify user flows
   - Check error handling

4. **Deploy**
   - Deploy to production
   - Monitor logs
   - Test live transactions

## Summary

✅ **Eko Credentials**: Configured (verify IP whitelisting)
✅ **RechargeDaddy Credentials**: Configured (verify balance)
⚠️ **Database Credentials**: May need configuration
⚠️ **JWT Secret**: May need configuration
⚠️ **Email/SMS**: Optional, may need configuration

**Ready to proceed with credential verification and updates!**
