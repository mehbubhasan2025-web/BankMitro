# Bank Mitro - Environment Variables Export

## Complete .env Configuration Template

Copy this template to create your `.env` file.

---

## Database Configuration

```bash
# MySQL Database Connection
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=bankmitro_user
DATABASE_PASSWORD=your_strong_password_here
DATABASE_NAME=bank_mitro

# Database URL (alternative format for Drizzle)
DATABASE_URL=mysql://bankmitro_user:your_password@localhost:3306/bank_mitro
```

---

## JWT Authentication

```bash
# JWT Secret Key (generate a random 64-character string)
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long_random_string

# JWT Expiration (optional, default: 7d)
JWT_EXPIRES_IN=7d
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Eko API Configuration (Production)

```bash
# Eko Production API
EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=your_eko_developer_key_here
EKO_SECRET_KEY=your_eko_secret_key_here
EKO_INITIATOR_ID=your_eko_initiator_id_here

# Optional: Eko Sandbox (for testing)
# EKO_API_BASE_URL=https://staging.eko.in
# EKO_DEVELOPER_KEY=sandbox_developer_key
# EKO_SECRET_KEY=sandbox_secret_key
# EKO_INITIATOR_ID=sandbox_initiator_id
```

**How to Get Eko Credentials:**
1. Visit: https://developers.eko.in
2. Sign up for merchant account
3. Complete KYC verification
4. Get API credentials from dashboard
5. Contact support@eko.in for IP whitelisting

---

## RechargeDaddy API Configuration

```bash
# RechargeDaddy API
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.com
RECHARGEDADDY_API_KEY=your_rechargedaddy_api_key_here
RECHARGEDADDY_MEMBER_ID=your_rechargedaddy_member_id_here
```

**How to Get RechargeDaddy Credentials:**
1. Visit: https://www.rechargedaddy.com
2. Sign up for API account
3. Complete verification
4. Get API key and Member ID from dashboard

---

## Server Configuration

```bash
# Server Port
PORT=3000

# Node Environment
NODE_ENV=production
# Options: development, production, test

# Server URL (for callbacks and webhooks)
SERVER_URL=https://your-domain.com

# CORS Origin (comma-separated for multiple origins)
CORS_ORIGIN=https://your-domain.com,https://www.your-domain.com
```

---

## Email Configuration (Optional)

```bash
# SMTP Email Settings (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-specific-password
SMTP_FROM_EMAIL=noreply@your-domain.com
SMTP_FROM_NAME=Bank Mitro
```

**Gmail App Password:**
1. Enable 2FA on Gmail
2. Go to: https://myaccount.google.com/apppasswords
3. Generate app-specific password
4. Use that password in SMTP_PASSWORD

---

## File Upload Configuration

```bash
# Upload Directory (relative to project root)
UPLOAD_DIR=public/assets/uploads

# Maximum File Size (in bytes, default: 5MB)
MAX_FILE_SIZE=5242880

# Allowed File Types (comma-separated)
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf
```

---

## Session Configuration

```bash
# Session Secret (generate random string)
SESSION_SECRET=your_session_secret_key_here

# Session Max Age (in milliseconds, default: 7 days)
SESSION_MAX_AGE=604800000
```

---

## Rate Limiting

```bash
# Rate Limit Window (in milliseconds, default: 15 minutes)
RATE_LIMIT_WINDOW=900000

# Rate Limit Max Requests (default: 100)
RATE_LIMIT_MAX=100

# Auth Rate Limit (default: 5 per 15 minutes)
AUTH_RATE_LIMIT=5
```

---

## Logging Configuration

```bash
# Log Level (error, warn, info, debug)
LOG_LEVEL=info

# Log File Path (optional)
LOG_FILE=logs/app.log

# Enable Console Logging
LOG_CONSOLE=true
```

---

## Security Configuration

```bash
# Bcrypt Salt Rounds (default: 10)
BCRYPT_ROUNDS=10

# Enable HTTPS Redirect (production only)
FORCE_HTTPS=true

# Helmet Security Headers
ENABLE_HELMET=true
```

---

## Webhook Configuration

```bash
# Eko Webhook Secret (for signature verification)
EKO_WEBHOOK_SECRET=your_eko_webhook_secret

# RechargeDaddy Webhook Secret
RECHARGEDADDY_WEBHOOK_SECRET=your_rechargedaddy_webhook_secret
```

---

## White-Label Configuration (Optional)

```bash
# Enable Multi-Brand Support
ENABLE_WHITE_LABEL=true

# Default Brand ID (if domain not found)
DEFAULT_BRAND_ID=1
```

---

## Payment Gateway (Optional - Future)

```bash
# Razorpay (if using for wallet load)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Paytm (if using)
PAYTM_MERCHANT_ID=your_paytm_merchant_id
PAYTM_MERCHANT_KEY=your_paytm_merchant_key
```

---

## Development Only (DO NOT USE IN PRODUCTION)

```bash
# Enable Debug Mode
DEBUG=true

# Disable Authentication (DANGEROUS!)
DISABLE_AUTH=false

# Mock External APIs
MOCK_EKO_API=false
MOCK_RECHARGEDADDY_API=false
```

---

## Complete .env File Template

```bash
# ============================================
# Bank Mitro - Environment Configuration
# ============================================

# Database
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USER=bankmitro_user
DATABASE_PASSWORD=your_strong_password_here
DATABASE_NAME=bank_mitro

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_EXPIRES_IN=7d

# Eko API (Production)
EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=your_eko_developer_key
EKO_SECRET_KEY=your_eko_secret_key
EKO_INITIATOR_ID=your_eko_initiator_id

# RechargeDaddy API
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.com
RECHARGEDADDY_API_KEY=your_rechargedaddy_api_key
RECHARGEDADDY_MEMBER_ID=your_rechargedaddy_member_id

# Server Configuration
PORT=3000
NODE_ENV=production
SERVER_URL=https://your-domain.com
CORS_ORIGIN=https://your-domain.com

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_EMAIL=noreply@your-domain.com

# File Upload
UPLOAD_DIR=public/assets/uploads
MAX_FILE_SIZE=5242880

# Session
SESSION_SECRET=your_session_secret_key
SESSION_MAX_AGE=604800000

# Security
BCRYPT_ROUNDS=10
FORCE_HTTPS=true
ENABLE_HELMET=true

# Logging
LOG_LEVEL=info
LOG_CONSOLE=true

# White-Label (Optional)
ENABLE_WHITE_LABEL=false
DEFAULT_BRAND_ID=1
```

---

## Environment-Specific Files

### Development (.env.development)
```bash
NODE_ENV=development
PORT=3000
DEBUG=true
LOG_LEVEL=debug
EKO_API_BASE_URL=https://staging.eko.in
```

### Production (.env.production)
```bash
NODE_ENV=production
PORT=3000
DEBUG=false
LOG_LEVEL=info
FORCE_HTTPS=true
EKO_API_BASE_URL=https://api.eko.in
```

### Testing (.env.test)
```bash
NODE_ENV=test
DATABASE_NAME=bank_mitro_test
MOCK_EKO_API=true
MOCK_RECHARGEDADDY_API=true
```

---

## Security Best Practices

### ✅ DO:
1. **Never commit .env files** to version control
2. **Use strong, random passwords** (minimum 32 characters)
3. **Rotate secrets regularly** (every 90 days)
4. **Use different credentials** for dev/staging/production
5. **Restrict database user permissions** (only needed tables)
6. **Enable HTTPS** in production
7. **Use environment-specific files** (.env.production, .env.development)

### ❌ DON'T:
1. **Don't use default passwords**
2. **Don't share credentials** via email/chat
3. **Don't use production credentials** in development
4. **Don't hardcode secrets** in source code
5. **Don't use weak JWT secrets** (< 32 characters)

---

## Generating Secure Secrets

### JWT Secret (64 characters)
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Session Secret (32 characters)
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Random Password (16 characters)
```bash
node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"
```

---

## Validation Checklist

Before deployment, verify:

- [ ] All required variables are set
- [ ] Database credentials are correct
- [ ] JWT secret is strong (64+ characters)
- [ ] Eko API credentials are production keys
- [ ] RechargeDaddy credentials are valid
- [ ] Server URL matches your domain
- [ ] CORS origin includes your domain
- [ ] Email SMTP settings work (send test email)
- [ ] File upload directory exists and is writable
- [ ] NODE_ENV is set to "production"
- [ ] HTTPS is enabled (FORCE_HTTPS=true)
- [ ] Debug mode is disabled (DEBUG=false)

---

## Troubleshooting

### Database Connection Failed
```bash
# Test MySQL connection
mysql -h localhost -u bankmitro_user -p bank_mitro

# Check if database exists
mysql -u root -p -e "SHOW DATABASES;"
```

### Eko API 403 Error
```bash
# Verify IP is whitelisted
curl ifconfig.me

# Contact Eko support with your IP
# Email: support@eko.in
```

### JWT Token Invalid
```bash
# Verify JWT_SECRET is set
echo $JWT_SECRET

# Regenerate JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

**Security Note**: Never share your `.env` file or commit it to version control!
