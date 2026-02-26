# TXT Verification & SSL Setup Guide - Bank Mitro

**Date**: January 29, 2026  
**Purpose**: Complete guide for domain TXT verification troubleshooting and SSL certificate setup

---

## Table of Contents

1. [TXT Verification Issues](#txt-verification-issues)
2. [SSL Certificate Setup](#ssl-certificate-setup)
3. [Production Deployment with SSL](#production-deployment-with-ssl)
4. [Troubleshooting](#troubleshooting)

---

## Part 1: TXT Verification Issues

### Understanding TXT Verification

Bank Mitro uses TXT records to verify domain ownership before allowing custom domain mapping.

**Verification Flow**:
```
1. Super Admin adds domain in Domain Management
2. System generates unique verification code
3. Admin adds TXT record at domain registrar
4. System checks DNS for TXT record
5. If found, domain is verified and activated
```

---

### Common TXT Verification Issues

#### Issue 1: TXT Record Not Found

**Symptoms**:
- Error: "TXT record not found"
- Verification fails after adding record

**Causes**:
1. DNS propagation delay (can take 1-48 hours)
2. Incorrect TXT record name
3. Incorrect TXT record value
4. DNS cache not cleared

**Solutions**:

##### Solution A: Wait for DNS Propagation
```bash
# Check if TXT record is visible globally
nslookup -type=TXT _bankmitro-verification.yourdomain.com 8.8.8.8

# Or use online DNS checker
https://dnschecker.org
```

**Expected Output**:
```
_bankmitro-verification.yourdomain.com text = "bankmitro-verify-abc123xyz456"
```

##### Solution B: Verify Record Format

**Correct Format**:
```
Type:  TXT
Name:  _bankmitro-verification
Value: bankmitro-verify-abc123xyz456
TTL:   3600 (or Auto)
```

**Common Mistakes**:
```
❌ Name: _bankmitro-verification.yourdomain.com  (Don't include domain)
✅ Name: _bankmitro-verification

❌ Value: "bankmitro-verify-abc123xyz456"  (Don't add quotes manually)
✅ Value: bankmitro-verify-abc123xyz456

❌ Name: bankmitro-verification  (Missing underscore)
✅ Name: _bankmitro-verification
```

##### Solution C: Clear DNS Cache

**On Windows**:
```cmd
ipconfig /flushdns
```

**On Mac/Linux**:
```bash
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

**On Server**:
```bash
sudo systemd-resolve --flush-caches
```

---

#### Issue 2: Multiple TXT Records

**Problem**: Some registrars don't allow multiple TXT records with same name.

**Solution**: Combine values in single TXT record
```
Type:  TXT
Name:  _bankmitro-verification
Value: bankmitro-verify-abc123xyz456 v=spf1 include:_spf.google.com ~all
```

Or use separate records if supported:
```
TXT _bankmitro-verification "bankmitro-verify-abc123xyz456"
TXT _bankmitro-verification "v=spf1 include:_spf.google.com ~all"
```

---

#### Issue 3: Registrar-Specific Issues

##### GoDaddy
```
Type:  TXT
Host:  _bankmitro-verification
Value: bankmitro-verify-abc123xyz456
TTL:   1 Hour
```
**Note**: GoDaddy automatically appends domain name

##### Namecheap
```
Type:  TXT Record
Host:  _bankmitro-verification
Value: bankmitro-verify-abc123xyz456
TTL:   Automatic
```
**Note**: Use "@" for root domain, subdomain name for subdomains

##### Cloudflare
```
Type:    TXT
Name:    _bankmitro-verification
Content: bankmitro-verify-abc123xyz456
TTL:     Auto
Proxy:   DNS only (grey cloud)
```
**Important**: Disable proxy (orange cloud) for verification

##### Google Domains
```
Type:  TXT
Host:  _bankmitro-verification
Data:  bankmitro-verify-abc123xyz456
TTL:   3600
```

---

### Manual TXT Verification Check

#### Using Command Line

**Linux/Mac**:
```bash
# Check TXT record
dig TXT _bankmitro-verification.yourdomain.com +short

# Check with specific DNS server (Google)
dig @8.8.8.8 TXT _bankmitro-verification.yourdomain.com +short

# Check with specific DNS server (Cloudflare)
dig @1.1.1.1 TXT _bankmitro-verification.yourdomain.com +short
```

**Windows**:
```cmd
nslookup -type=TXT _bankmitro-verification.yourdomain.com
nslookup -type=TXT _bankmitro-verification.yourdomain.com 8.8.8.8
```

**Expected Output**:
```
_bankmitro-verification.yourdomain.com text = "bankmitro-verify-abc123xyz456"
```

#### Using Online Tools

1. **DNS Checker**: https://dnschecker.org
   - Enter: `_bankmitro-verification.yourdomain.com`
   - Type: TXT
   - Check: Global propagation status

2. **MX Toolbox**: https://mxtoolbox.com/TXTLookup.aspx
   - Enter: `_bankmitro-verification.yourdomain.com`
   - View: TXT records

3. **Google Admin Toolbox**: https://toolbox.googleapps.com/apps/dig/
   - Enter: `_bankmitro-verification.yourdomain.com`
   - Type: TXT

---

### Fixing TXT Verification in Bank Mitro

#### Backend API Enhancement

The current verification system can be enhanced to provide better error messages:

**Current Code** (`src/server/api/super-admin/domains/[domainId]/verify/POST.ts`):
```typescript
import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { domains } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import dns from 'dns';
import { promisify } from 'util';

const resolveTxt = promisify(dns.resolveTxt);

export default async function handler(req: Request, res: Response) {
  try {
    const { domainId } = req.params;

    // Get domain
    const domain = await db.select().from(domains).where(eq(domains.id, parseInt(domainId))).limit(1);
    if (!domain.length) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const domainData = domain[0];
    const verificationHost = `_bankmitro-verification.${domainData.domain}`;

    // Check TXT record
    try {
      const records = await resolveTxt(verificationHost);
      const flatRecords = records.flat();
      
      if (flatRecords.includes(domainData.verificationCode)) {
        // Verification successful
        await db.update(domains)
          .set({ 
            status: 'verified',
            verifiedAt: new Date()
          })
          .where(eq(domains.id, parseInt(domainId)));

        return res.json({ 
          success: true, 
          message: 'Domain verified successfully' 
        });
      } else {
        return res.status(400).json({ 
          error: 'TXT record found but verification code does not match',
          found: flatRecords,
          expected: domainData.verificationCode
        });
      }
    } catch (dnsError: any) {
      return res.status(400).json({ 
        error: 'TXT record not found',
        details: 'Please ensure you have added the TXT record and waited for DNS propagation (up to 48 hours)',
        host: verificationHost,
        code: domainData.verificationCode
      });
    }
  } catch (error) {
    console.error('Domain verification error:', error);
    return res.status(500).json({ 
      error: 'Failed to verify domain',
      message: String(error)
    });
  }
}
```

**Enhanced Version with Better Error Handling**:
```typescript
import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { domains } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import dns from 'dns';
import { promisify } from 'util';

const resolveTxt = promisify(dns.resolveTxt);
const resolve4 = promisify(dns.resolve4);

export default async function handler(req: Request, res: Response) {
  try {
    const { domainId } = req.params;

    // Get domain
    const domain = await db.select().from(domains).where(eq(domains.id, parseInt(domainId))).limit(1);
    if (!domain.length) {
      return res.status(404).json({ error: 'Domain not found' });
    }

    const domainData = domain[0];
    const verificationHost = `_bankmitro-verification.${domainData.domain}`;

    // Step 1: Check if domain exists
    try {
      await resolve4(domainData.domain);
    } catch (error) {
      return res.status(400).json({
        error: 'Domain does not exist or is not reachable',
        details: 'Please ensure the domain is registered and DNS is configured',
        domain: domainData.domain
      });
    }

    // Step 2: Check TXT record with multiple DNS servers
    const dnsServers = [
      { name: 'Google', server: '8.8.8.8' },
      { name: 'Cloudflare', server: '1.1.1.1' },
      { name: 'System Default', server: null }
    ];

    let txtRecords: string[] = [];
    let foundOnServer = '';

    for (const { name, server } of dnsServers) {
      try {
        if (server) {
          dns.setServers([server]);
        }
        const records = await resolveTxt(verificationHost);
        txtRecords = records.flat();
        foundOnServer = name;
        break;
      } catch (error) {
        continue;
      }
    }

    // Reset to default DNS servers
    dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

    if (txtRecords.length === 0) {
      return res.status(400).json({
        error: 'TXT record not found',
        details: [
          'Please ensure you have added the TXT record at your domain registrar',
          'DNS propagation can take 1-48 hours',
          'Check the record format is correct',
          'Clear your DNS cache and try again'
        ],
        instructions: {
          host: verificationHost,
          type: 'TXT',
          name: '_bankmitro-verification',
          value: domainData.verificationCode,
          ttl: '3600 or Auto'
        },
        checkCommand: `nslookup -type=TXT ${verificationHost} 8.8.8.8`,
        onlineChecker: `https://dnschecker.org/#TXT/${verificationHost}`
      });
    }

    // Step 3: Verify the code matches
    if (txtRecords.includes(domainData.verificationCode)) {
      // Verification successful
      await db.update(domains)
        .set({ 
          status: 'verified',
          verifiedAt: new Date()
        })
        .where(eq(domains.id, parseInt(domainId)));

      return res.json({ 
        success: true, 
        message: 'Domain verified successfully',
        verifiedOn: foundOnServer
      });
    } else {
      return res.status(400).json({ 
        error: 'TXT record found but verification code does not match',
        found: txtRecords,
        expected: domainData.verificationCode,
        details: [
          'The TXT record exists but the value is incorrect',
          'Please check you copied the verification code exactly',
          'Remove any quotes or extra spaces',
          'Wait a few minutes and try again'
        ]
      });
    }
  } catch (error) {
    console.error('Domain verification error:', error);
    return res.status(500).json({ 
      error: 'Failed to verify domain',
      message: String(error)
    });
  }
}
```

---

## Part 2: SSL Certificate Setup

### Understanding SSL/TLS

**SSL (Secure Sockets Layer)** encrypts data between client and server, enabling HTTPS.

**Why SSL is Required**:
- ✅ Encrypts sensitive data (passwords, transactions)
- ✅ Required for payment processing
- ✅ Improves SEO rankings
- ✅ Builds user trust
- ✅ Required by modern browsers

---

### SSL Certificate Options

#### Option 1: Let's Encrypt (Free, Recommended)

**Pros**:
- ✅ Free forever
- ✅ Auto-renewal
- ✅ Trusted by all browsers
- ✅ Easy setup with Certbot

**Cons**:
- ⚠️ 90-day validity (auto-renews)
- ⚠️ Requires server access

#### Option 2: Cloudflare SSL (Free)

**Pros**:
- ✅ Free
- ✅ Instant activation
- ✅ DDoS protection included
- ✅ CDN included

**Cons**:
- ⚠️ Requires Cloudflare DNS
- ⚠️ Flexible SSL not end-to-end encrypted

#### Option 3: Commercial SSL (Paid)

**Providers**: DigiCert, Sectigo, GoDaddy

**Pros**:
- ✅ Extended validation options
- ✅ Warranty included
- ✅ Wildcard certificates
- ✅ Multi-year validity

**Cons**:
- ❌ Costs $50-$300/year
- ❌ Manual renewal

---

### Method 1: Let's Encrypt with Certbot (Recommended)

#### Prerequisites
- Ubuntu/Debian server
- Root/sudo access
- Domain pointing to server IP (A record)
- Port 80 and 443 open

#### Step 1: Install Certbot

```bash
# Update system
sudo apt update
sudo apt upgrade -y

# Install Certbot and Nginx plugin
sudo apt install certbot python3-certbot-nginx -y

# Or for Apache
sudo apt install certbot python3-certbot-apache -y
```

#### Step 2: Configure Nginx

**Create Nginx configuration** (`/etc/nginx/sites-available/bankmitro`):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Let's Encrypt verification
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    # Redirect to HTTPS (will be added after SSL setup)
    # return 301 https://$server_name$request_uri;

    # Temporary: Proxy to Bank Mitro
    location / {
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
}
```

**Enable site**:
```bash
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Step 3: Obtain SSL Certificate

```bash
# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts:
# 1. Enter email address
# 2. Agree to Terms of Service
# 3. Choose whether to redirect HTTP to HTTPS (recommended: Yes)
```

**Certbot will automatically**:
- Obtain certificate
- Configure Nginx
- Setup auto-renewal

#### Step 4: Verify SSL

```bash
# Check certificate
sudo certbot certificates

# Test renewal
sudo certbot renew --dry-run

# Check Nginx config
sudo nginx -t
```

**Visit**: `https://yourdomain.com`

#### Step 5: Final Nginx Configuration

Certbot updates your config to:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Proxy to Bank Mitro
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeouts for long-running requests
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Increase max body size for file uploads
    client_max_body_size 10M;
}
```

#### Step 6: Auto-Renewal Setup

```bash
# Certbot automatically creates cron job
# Verify it exists
sudo systemctl status certbot.timer

# Or check cron
sudo crontab -l | grep certbot

# Manual renewal test
sudo certbot renew --dry-run
```

**Auto-renewal runs twice daily** and renews certificates 30 days before expiry.

---

### Method 2: Cloudflare SSL (Easiest)

#### Step 1: Add Domain to Cloudflare

1. Sign up at https://cloudflare.com
2. Click "Add a Site"
3. Enter your domain: `yourdomain.com`
4. Choose Free plan
5. Cloudflare scans existing DNS records

#### Step 2: Update Nameservers

Cloudflare provides nameservers:
```
ns1.cloudflare.com
ns2.cloudflare.com
```

**At your domain registrar**:
1. Go to DNS settings
2. Replace existing nameservers with Cloudflare's
3. Save changes
4. Wait 24-48 hours for propagation

#### Step 3: Configure DNS in Cloudflare

**Add A record**:
```
Type: A
Name: @
IPv4: 160.153.0.194
Proxy: Enabled (orange cloud)
TTL: Auto
```

**Add A record for www**:
```
Type: A
Name: www
IPv4: 160.153.0.194
Proxy: Enabled (orange cloud)
TTL: Auto
```

#### Step 4: Enable SSL

1. Go to **SSL/TLS** tab
2. Choose SSL mode:
   - **Flexible**: Cloudflare to visitor (HTTPS), Cloudflare to server (HTTP)
   - **Full**: Both encrypted but server uses self-signed cert
   - **Full (Strict)**: Both encrypted with valid cert (recommended)

**For Bank Mitro, use "Full" mode initially**:
```
SSL/TLS encryption mode: Full
```

#### Step 5: Enable Always Use HTTPS

1. Go to **SSL/TLS** → **Edge Certificates**
2. Enable **Always Use HTTPS**
3. Enable **Automatic HTTPS Rewrites**

#### Step 6: Origin Certificate (Optional but Recommended)

**Generate origin certificate**:
1. Go to **SSL/TLS** → **Origin Server**
2. Click **Create Certificate**
3. Choose:
   - Private key type: RSA (2048)
   - Hostnames: `yourdomain.com`, `*.yourdomain.com`
   - Validity: 15 years
4. Click **Create**
5. Copy certificate and private key

**Install on server**:
```bash
# Create directory
sudo mkdir -p /etc/ssl/cloudflare

# Save certificate
sudo nano /etc/ssl/cloudflare/cert.pem
# Paste certificate

# Save private key
sudo nano /etc/ssl/cloudflare/key.pem
# Paste private key

# Set permissions
sudo chmod 600 /etc/ssl/cloudflare/key.pem
```

**Update Nginx config**:
```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/ssl/cloudflare/cert.pem;
    ssl_certificate_key /etc/ssl/cloudflare/key.pem;

    # Rest of configuration...
}
```

**Now change SSL mode to "Full (Strict)"**

#### Step 7: Additional Cloudflare Settings

**Performance**:
- Enable **Auto Minify** (JS, CSS, HTML)
- Enable **Brotli** compression
- Set **Browser Cache TTL** to 4 hours

**Security**:
- Set **Security Level** to Medium
- Enable **Bot Fight Mode**
- Enable **Email Obfuscation**

**Page Rules** (optional):
```
URL: *yourdomain.com/*
Settings:
  - SSL: Full (Strict)
  - Always Use HTTPS: On
  - Browser Cache TTL: 4 hours
```

---

### Method 3: Manual SSL Certificate

#### Step 1: Generate CSR

```bash
# Generate private key
openssl genrsa -out yourdomain.com.key 2048

# Generate CSR
openssl req -new -key yourdomain.com.key -out yourdomain.com.csr

# Fill in details:
# Country: IN
# State: Your State
# City: Your City
# Organization: Bank Mitro
# Common Name: yourdomain.com
# Email: admin@yourdomain.com
```

#### Step 2: Purchase SSL Certificate

Providers:
- **Namecheap**: $8-$60/year
- **GoDaddy**: $70-$300/year
- **Sectigo**: $50-$200/year

#### Step 3: Verify Domain Ownership

Choose verification method:
- **Email**: Receive email at admin@yourdomain.com
- **HTTP**: Upload file to website
- **DNS**: Add TXT record

#### Step 4: Download Certificate

You'll receive:
- `yourdomain.com.crt` (certificate)
- `yourdomain.com.ca-bundle` (intermediate certificates)

#### Step 5: Install Certificate

```bash
# Create directory
sudo mkdir -p /etc/ssl/yourdomain

# Copy files
sudo cp yourdomain.com.key /etc/ssl/yourdomain/
sudo cp yourdomain.com.crt /etc/ssl/yourdomain/
sudo cp yourdomain.com.ca-bundle /etc/ssl/yourdomain/

# Create full chain
sudo cat /etc/ssl/yourdomain/yourdomain.com.crt /etc/ssl/yourdomain/yourdomain.com.ca-bundle > /etc/ssl/yourdomain/fullchain.pem

# Set permissions
sudo chmod 600 /etc/ssl/yourdomain/yourdomain.com.key
```

#### Step 6: Configure Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/ssl/yourdomain/fullchain.pem;
    ssl_certificate_key /etc/ssl/yourdomain/yourdomain.com.key;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Rest of configuration...
}
```

---

## Part 3: Production Deployment with SSL

### Complete Production Setup

#### Step 1: Server Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y nginx nodejs npm mysql-server git certbot python3-certbot-nginx

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify versions
node --version  # Should be v20.x
npm --version
```

#### Step 2: Setup MySQL

```bash
# Secure MySQL installation
sudo mysql_secure_installation

# Create database
sudo mysql -u root -p
```

```sql
CREATE DATABASE bankmitro;
CREATE USER 'bankmitro'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON bankmitro.* TO 'bankmitro'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 3: Deploy Application

```bash
# Create app directory
sudo mkdir -p /var/www/bankmitro
sudo chown $USER:$USER /var/www/bankmitro
cd /var/www/bankmitro

# Clone repository
git clone [your-repo-url] .

# Install dependencies
npm install --production

# Create .env file
nano .env
```

**Production .env**:
```bash
# App Configuration
APP_URL=https://yourdomain.com
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL=mysql://bankmitro:strong_password_here@localhost:3306/bankmitro

# JWT Configuration
JWT_SECRET=your-256-bit-secret-key-here
JWT_EXPIRES_IN=24h

# Eko API (Production)
EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=your-production-key
EKO_SECRET_KEY=your-production-secret
EKO_INITIATOR_ID=your-initiator-id

# RechargeDaddy API
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=your-api-key
RECHARGEDADDY_MEMBER_ID=your-member-id
```

```bash
# Run migrations
npm run db:migrate

# Build application
npm run build

# Test run
node dist/server.bundle.cjs
# Press Ctrl+C to stop
```

#### Step 4: Setup PM2

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start application
pm2 start dist/server.bundle.cjs --name bankmitro

# Save PM2 configuration
pm2 save

# Setup startup script
pm2 startup
# Copy and run the command it outputs

# Check status
pm2 status
pm2 logs bankmitro
```

#### Step 5: Configure Nginx with SSL

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/bankmitro
```

**Complete Nginx configuration**:
```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=bankmitro_limit:10m rate=10r/s;

# HTTP - Redirect to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;

    # Let's Encrypt verification
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    # Redirect to HTTPS
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # SSL Security
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

    # Logging
    access_log /var/log/nginx/bankmitro_access.log;
    error_log /var/log/nginx/bankmitro_error.log;

    # Max upload size
    client_max_body_size 10M;

    # Rate limiting
    limit_req zone=bankmitro_limit burst=20 nodelay;

    # Proxy to Bank Mitro
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        
        # WebSocket support
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        
        # Headers
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # Buffering
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;
        
        # Cache bypass
        proxy_cache_bypass $http_upgrade;
    }

    # Static files caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Deny access to sensitive files
    location ~ /\. {
        deny all;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### Step 6: Obtain SSL Certificate

```bash
# Stop Nginx temporarily
sudo systemctl stop nginx

# Obtain certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Start Nginx
sudo systemctl start nginx

# Test auto-renewal
sudo certbot renew --dry-run
```

#### Step 7: Configure Firewall

```bash
# Install UFW
sudo apt install ufw

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow MySQL (only from localhost)
sudo ufw allow from 127.0.0.1 to any port 3306

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

#### Step 8: Setup Monitoring

```bash
# Install monitoring tools
sudo apt install htop iotop nethogs

# Setup log rotation
sudo nano /etc/logrotate.d/bankmitro
```

```
/var/log/nginx/bankmitro_*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        [ -f /var/run/nginx.pid ] && kill -USR1 `cat /var/run/nginx.pid`
    endscript
}
```

#### Step 9: Setup Automated Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-bankmitro.sh
```

```bash
#!/bin/bash

# Configuration
BACKUP_DIR="/var/backups/bankmitro"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="bankmitro"
DB_USER="bankmitro"
DB_PASS="your_password"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup application files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /var/www/bankmitro

# Keep only last 7 days
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-bankmitro.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
```

Add:
```
0 2 * * * /usr/local/bin/backup-bankmitro.sh >> /var/log/bankmitro-backup.log 2>&1
```

#### Step 10: Final Verification

```bash
# Check all services
sudo systemctl status nginx
sudo systemctl status mysql
pm2 status

# Check SSL certificate
sudo certbot certificates

# Test HTTPS
curl -I https://yourdomain.com

# Check SSL rating
# Visit: https://www.ssllabs.com/ssltest/analyze.html?d=yourdomain.com
```

---

## Part 4: Troubleshooting

### TXT Verification Issues

#### Issue: "TXT record not found"

**Check DNS propagation**:
```bash
dig TXT _bankmitro-verification.yourdomain.com @8.8.8.8 +short
```

**Solutions**:
1. Wait 24-48 hours for DNS propagation
2. Clear DNS cache
3. Check record format at registrar
4. Try different DNS server for verification

#### Issue: "Verification code mismatch"

**Check what's in DNS**:
```bash
dig TXT _bankmitro-verification.yourdomain.com +short
```

**Solutions**:
1. Ensure no extra quotes in TXT value
2. Remove spaces from verification code
3. Delete old TXT records
4. Re-copy verification code from dashboard

---

### SSL Certificate Issues

#### Issue: "Certificate not trusted"

**Check certificate chain**:
```bash
openssl s_client -connect yourdomain.com:443 -showcerts
```

**Solutions**:
1. Ensure intermediate certificates are included
2. Use fullchain.pem instead of cert.pem
3. Verify certificate order (server cert first, then intermediates)

#### Issue: "Mixed content warnings"

**Problem**: Page loads over HTTPS but includes HTTP resources

**Solutions**:
1. Update all URLs to use HTTPS or relative paths
2. Add Content Security Policy header:
```nginx
add_header Content-Security-Policy "upgrade-insecure-requests" always;
```

#### Issue: "ERR_SSL_PROTOCOL_ERROR"

**Check SSL configuration**:
```bash
sudo nginx -t
sudo systemctl status nginx
```

**Solutions**:
1. Verify certificate paths in Nginx config
2. Check file permissions (cert files should be readable)
3. Ensure port 443 is open in firewall
4. Restart Nginx: `sudo systemctl restart nginx`

#### Issue: "Certificate expired"

**Check expiry**:
```bash
sudo certbot certificates
```

**Solutions**:
1. Renew manually: `sudo certbot renew`
2. Check auto-renewal: `sudo certbot renew --dry-run`
3. Verify cron job: `sudo systemctl status certbot.timer`

---

### Nginx Issues

#### Issue: "502 Bad Gateway"

**Check if Bank Mitro is running**:
```bash
pm2 status
pm2 logs bankmitro --lines 50
```

**Solutions**:
1. Restart application: `pm2 restart bankmitro`
2. Check port 3000 is not blocked
3. Verify proxy_pass URL in Nginx config

#### Issue: "413 Request Entity Too Large"

**Solution**: Increase upload size in Nginx:
```nginx
client_max_body_size 10M;
```

#### Issue: "504 Gateway Timeout"

**Solution**: Increase timeouts in Nginx:
```nginx
proxy_connect_timeout 60s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;
```

---

### Database Issues

#### Issue: "Connection refused"

**Check MySQL status**:
```bash
sudo systemctl status mysql
```

**Solutions**:
1. Start MySQL: `sudo systemctl start mysql`
2. Check credentials in .env
3. Verify database exists: `mysql -u root -p -e "SHOW DATABASES;"`

#### Issue: "Too many connections"

**Solution**: Increase max connections:
```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

Add:
```
max_connections = 200
```

Restart:
```bash
sudo systemctl restart mysql
```

---

## Quick Reference Commands

### SSL Certificate Management

```bash
# List certificates
sudo certbot certificates

# Renew all certificates
sudo certbot renew

# Renew specific certificate
sudo certbot renew --cert-name yourdomain.com

# Test renewal
sudo certbot renew --dry-run

# Revoke certificate
sudo certbot revoke --cert-path /etc/letsencrypt/live/yourdomain.com/cert.pem

# Delete certificate
sudo certbot delete --cert-name yourdomain.com
```

### Nginx Management

```bash
# Test configuration
sudo nginx -t

# Reload configuration
sudo systemctl reload nginx

# Restart Nginx
sudo systemctl restart nginx

# Check status
sudo systemctl status nginx

# View error logs
sudo tail -f /var/log/nginx/error.log

# View access logs
sudo tail -f /var/log/nginx/access.log
```

### PM2 Management

```bash
# Status
pm2 status

# Logs
pm2 logs bankmitro

# Restart
pm2 restart bankmitro

# Stop
pm2 stop bankmitro

# Start
pm2 start bankmitro

# Monitor
pm2 monit

# Delete
pm2 delete bankmitro
```

### DNS Checking

```bash
# Check A record
dig yourdomain.com +short

# Check TXT record
dig TXT _bankmitro-verification.yourdomain.com +short

# Check with specific DNS server
dig @8.8.8.8 yourdomain.com +short

# Check nameservers
dig NS yourdomain.com +short
```

---

## Security Checklist

- [x] SSL certificate installed and valid
- [x] HTTPS redirect enabled
- [x] HSTS header configured
- [x] Security headers added
- [x] Firewall configured (UFW)
- [x] SSH key authentication (disable password auth)
- [x] Fail2ban installed (optional)
- [x] Regular backups configured
- [x] Log rotation enabled
- [x] MySQL secured (no remote root access)
- [x] Application runs as non-root user
- [x] Environment variables secured
- [x] Rate limiting enabled
- [x] DDoS protection (Cloudflare optional)

---

## Performance Optimization

### Nginx Caching

```nginx
# Add to http block
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=bankmitro_cache:10m max_size=1g inactive=60m use_temp_path=off;

# Add to location block
location / {
    proxy_cache bankmitro_cache;
    proxy_cache_valid 200 60m;
    proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
    proxy_cache_background_update on;
    proxy_cache_lock on;
    
    add_header X-Cache-Status $upstream_cache_status;
    
    # Rest of proxy configuration...
}
```

### Gzip Compression

```nginx
# Add to http block
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/rss+xml font/truetype font/opentype application/vnd.ms-fontobject image/svg+xml;
```

### Database Optimization

```sql
-- Add indexes for frequently queried columns
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_transactions_user_id ON transactions(userId);
CREATE INDEX idx_transactions_created_at ON transactions(createdAt);

-- Analyze tables
ANALYZE TABLE users, transactions, wallets;
```

---

## Monitoring & Alerts

### Setup Uptime Monitoring

**Free services**:
- UptimeRobot: https://uptimerobot.com
- Pingdom: https://www.pingdom.com
- StatusCake: https://www.statuscake.com

**Monitor**:
- HTTPS endpoint: `https://yourdomain.com/api/health`
- Check interval: 5 minutes
- Alert on: Down, SSL expiry

### Setup Error Tracking

**Sentry** (recommended):
```bash
npm install @sentry/node @sentry/tracing
```

Add to `src/server/index.ts`:
```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});
```

---

## Support Resources

### Documentation
- Let's Encrypt: https://letsencrypt.org/docs/
- Certbot: https://certbot.eff.org/
- Nginx: https://nginx.org/en/docs/
- Cloudflare: https://developers.cloudflare.com/

### Testing Tools
- SSL Labs: https://www.ssllabs.com/ssltest/
- DNS Checker: https://dnschecker.org
- Security Headers: https://securityheaders.com
- WebPageTest: https://www.webpagetest.org

### Community
- Let's Encrypt Community: https://community.letsencrypt.org/
- Nginx Forum: https://forum.nginx.org/
- Stack Overflow: https://stackoverflow.com/

---

**Document Version**: 1.0  
**Last Updated**: January 29, 2026  
**Maintained By**: Bank Mitro Development Team
