# Bank Mitro - Production Deployment Guide

## Overview

This guide covers deploying Bank Mitro to production with proper security, performance, and reliability configurations.

---

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [Security Hardening](#security-hardening)
5. [Deployment Options](#deployment-options)
6. [Post-Deployment Steps](#post-deployment-steps)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Pre-Deployment Checklist

### ✅ Code & Testing

- [ ] All features tested thoroughly
- [ ] TypeScript compilation passes: `npm run type-check`
- [ ] No console errors in browser
- [ ] All API endpoints tested
- [ ] AEPS integration tested with production credentials
- [ ] DMT, BBPS, CMS services tested
- [ ] Wallet operations tested (credit, debit, transfer)
- [ ] Commission calculations verified
- [ ] User roles and permissions tested

### ✅ Security

- [ ] All sensitive data in environment variables
- [ ] JWT secret is strong and unique
- [ ] Database credentials secured
- [ ] Eko API credentials verified
- [ ] HTTPS enabled (required for PWA)
- [ ] CORS configured properly
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention verified
- [ ] XSS protection enabled

### ✅ Performance

- [ ] Production build tested: `npm run build`
- [ ] Assets minified and optimized
- [ ] Images compressed
- [ ] Database indexes created
- [ ] Caching strategy implemented
- [ ] CDN configured (optional)

### ✅ Documentation

- [ ] API documentation complete
- [ ] User guides created
- [ ] Admin documentation ready
- [ ] Troubleshooting guide prepared

---

## Environment Setup

### 1. Production Environment Variables

Create `.env.production` file:

```bash
# Application
NODE_ENV=production
PORT=3000
APP_URL=https://yourdomain.com

# Database (Production MySQL)
DB_HOST=your-production-db-host
DB_PORT=3306
DB_USER=your-db-user
DB_PASSWORD=your-secure-db-password
DB_NAME=bank_mitro_prod

# JWT Authentication
JWT_SECRET=your-very-strong-jwt-secret-min-32-chars
JWT_EXPIRES_IN=24h

# Eko API (Production)
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=your-production-developer-key
EKO_SECRET_KEY=your-production-secret-key
EKO_INITIATOR_ID=your-production-initiator-id

# Email (Production SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourdomain.com

# PWA
VITE_PREVIEW_URL=https://yourdomain.com

# Security
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100

# Monitoring (Optional)
SENTRY_DSN=your-sentry-dsn
LOG_LEVEL=error
```

### 2. Generate Strong Secrets

```bash
# Generate JWT secret (32+ characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate encryption key
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

---

## Database Configuration

### 1. Production Database Setup

**Create Production Database:**

```sql
CREATE DATABASE bank_mitro_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'bank_mitro_user'@'%' IDENTIFIED BY 'strong_password_here';

GRANT SELECT, INSERT, UPDATE, DELETE ON bank_mitro_prod.* TO 'bank_mitro_user'@'%';

FLUSH PRIVILEGES;
```

### 2. Run Migrations

```bash
# Generate migration files
npm run db:generate

# Apply migrations to production database
npm run db:migrate
```

### 3. Database Optimization

**Add Indexes for Performance:**

```sql
-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_eko_user_code ON users(ekoUserCode);

-- Transactions table indexes
CREATE INDEX idx_transactions_user_id ON transactions(userId);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_created_at ON transactions(createdAt);
CREATE INDEX idx_transactions_reference_id ON transactions(referenceId);

-- Commissions table indexes
CREATE INDEX idx_commissions_user_id ON commissions(userId);
CREATE INDEX idx_commissions_transaction_id ON commissions(transactionId);
```

### 4. Database Backup Strategy

**Automated Daily Backups:**

```bash
#!/bin/bash
# backup-db.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/bank_mitro"
DB_NAME="bank_mitro_prod"

mkdir -p $BACKUP_DIR

mysqldump -u bank_mitro_user -p$DB_PASSWORD $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 30 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

**Add to crontab:**

```bash
# Run daily at 2 AM
0 2 * * * /path/to/backup-db.sh
```

---

## Security Hardening

### 1. HTTPS Configuration

**Using Let's Encrypt (Free SSL):**

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (add to crontab)
0 0 * * * certbot renew --quiet
```

### 2. Nginx Configuration

**`/etc/nginx/sites-available/bank-mitro`:**

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;

    # Static files
    location /assets {
        alias /var/www/bank-mitro/dist/assets;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Frontend
    location / {
        root /var/www/bank-mitro/dist;
        try_files $uri $uri/ /index.html;
    }
}
```

### 3. Firewall Configuration

```bash
# Allow SSH, HTTP, HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

### 4. Rate Limiting

Add to your Express server:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);
```

---

## Deployment Options

### Option 1: VPS Deployment (DigitalOcean, AWS EC2, Linode)

**1. Server Setup:**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Nginx
sudo apt install nginx -y

# Install MySQL
sudo apt install mysql-server -y
```

**2. Deploy Application:**

```bash
# Clone repository
git clone https://github.com/yourusername/bank-mitro.git
cd bank-mitro

# Install dependencies
npm install

# Build application
npm run build

# Start with PM2
pm2 start npm --name "bank-mitro" -- start
pm2 save
pm2 startup
```

**3. Configure Nginx:**

```bash
sudo ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Option 2: Docker Deployment

**Dockerfile:**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    env_file:
      - .env.production
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  mysql_data:
```

**Deploy:**

```bash
docker-compose up -d
```

### Option 3: Cloud Platform (Heroku, Railway, Render)

**Heroku Deployment:**

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login
heroku login

# Create app
heroku create bank-mitro-prod

# Add MySQL addon
heroku addons:create jawsdb:kitefin

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret
# ... set all other env vars

# Deploy
git push heroku main

# Run migrations
heroku run npm run db:migrate
```

---

## Post-Deployment Steps

### 1. Verify Deployment

```bash
# Check application is running
curl https://yourdomain.com/api/health

# Check SSL certificate
ssl-cert-check -s yourdomain.com -p 443

# Test API endpoints
curl https://yourdomain.com/api/auth/login -X POST -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"test"}'
```

### 2. Create Admin User

```bash
# Run seed script or create manually
node scripts/create-admin.js
```

### 3. Configure DNS

**Add DNS records:**

```
A     @           your-server-ip
A     www         your-server-ip
CNAME www         yourdomain.com
```

### 4. Test PWA Installation

- Open app in Chrome on Android
- Verify "Install app" prompt appears
- Install and test offline functionality

### 5. Monitor Initial Traffic

- Check server logs: `pm2 logs bank-mitro`
- Monitor database connections
- Watch for errors in Sentry (if configured)

---

## Monitoring & Maintenance

### 1. Application Monitoring

**PM2 Monitoring:**

```bash
# View logs
pm2 logs bank-mitro

# Monitor resources
pm2 monit

# View status
pm2 status
```

**Setup PM2 Plus (Optional):**

```bash
pm2 link your-secret-key your-public-key
```

### 2. Error Tracking

**Install Sentry:**

```bash
npm install @sentry/node @sentry/tracing
```

**Configure:**

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});
```

### 3. Database Monitoring

**Check database size:**

```sql
SELECT 
  table_schema AS 'Database',
  ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'bank_mitro_prod'
GROUP BY table_schema;
```

**Monitor slow queries:**

```sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;
```

### 4. Uptime Monitoring

**Use services like:**
- UptimeRobot (free)
- Pingdom
- StatusCake

**Setup health check endpoint:**

```typescript
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

### 5. Regular Maintenance Tasks

**Weekly:**
- Review error logs
- Check disk space
- Monitor transaction volumes

**Monthly:**
- Update dependencies: `npm update`
- Review security advisories: `npm audit`
- Optimize database tables
- Review and archive old logs

**Quarterly:**
- Performance audit
- Security audit
- Backup restoration test
- SSL certificate renewal check

---

## Rollback Procedure

If deployment fails:

```bash
# Stop current version
pm2 stop bank-mitro

# Revert to previous version
git checkout previous-stable-tag
npm install
npm run build

# Restart
pm2 restart bank-mitro

# Restore database if needed
mysql -u user -p bank_mitro_prod < backup_YYYYMMDD.sql
```

---

## Support & Resources

- **Documentation:** `/docs`
- **API Reference:** `/docs/API.md`
- **Troubleshooting:** `/docs/TROUBLESHOOTING.md`
- **Eko API Docs:** https://developers.eko.in

---

## ✅ Deployment Complete!

Your Bank Mitro application is now live in production. Monitor closely for the first 24-48 hours and be ready to respond to any issues.
