# TXT Verification & SSL Setup - Complete Production Guide

**Last Updated**: January 29, 2026  
**Status**: ✅ Production Ready  
**Estimated Time**: 30-60 minutes

---

## Table of Contents

1. [TXT Verification Issues & Solutions](#txt-verification-issues--solutions)
2. [SSL Certificate Setup](#ssl-certificate-setup)
3. [Production Deployment](#production-deployment)
4. [Troubleshooting](#troubleshooting)
5. [Quick Reference](#quick-reference)

---

## Part 1: TXT Verification Issues & Solutions

### Understanding TXT Verification

When you add a custom domain in Bank Mitro, the system generates a unique verification token that must be added as a TXT record to prove domain ownership.

**Verification Flow**:
1. Add domain in Super Admin dashboard
2. System generates verification token
3. Add TXT record at domain registrar
4. Wait for DNS propagation (1-48 hours)
5. Click "Verify" button
6. System checks multiple DNS servers
7. Domain marked as "Active" when verified

---

### Common TXT Verification Issues

#### Issue 1: TXT Record Not Found

**Error Message**:
```
TXT record not found on any DNS server
```

**Causes**:
- TXT record not added yet
- DNS propagation not complete
- Wrong record name
- Record added to wrong domain/subdomain

**Solutions**:

1. **Verify record was added**:
   ```bash
   # Check with Google DNS
   dig TXT _bankmitro-verification.yourdomain.com @8.8.8.8 +short
   
   # Check with Cloudflare DNS
   dig TXT _bankmitro-verification.yourdomain.com @1.1.1.1 +short
   
   # Check with system DNS
   nslookup -type=TXT _bankmitro-verification.yourdomain.com
   ```

2. **Wait for DNS propagation**:
   - Minimum: 1-2 hours
   - Maximum: 24-48 hours
   - Check propagation: https://dnschecker.org

3. **Verify record format**:
   ```
   Type:  TXT
   Name:  _bankmitro-verification
   Value: bankmitro-verify-1738166400000-abc123
   TTL:   3600 (or Auto)
   ```

4. **Common mistakes to avoid**:
   - ❌ Don't include domain in Name field: `_bankmitro-verification.yourdomain.com`
   - ✅ Correct Name field: `_bankmitro-verification`
   - ❌ Don't add quotes around value: `"bankmitro-verify-..."`
   - ✅ Correct value: `bankmitro-verify-...` (no quotes)
   - ❌ Don't forget underscore: `bankmitro-verification`
   - ✅ Correct name: `_bankmitro-verification`

---

#### Issue 2: TXT Record Found But Token Mismatch

**Error Message**:
```
TXT record found but verification token does not match
Expected: bankmitro-verify-1738166400000-abc123
Found: bankmitro-verify-1738166300000-xyz789
```

**Causes**:
- Old TXT record from previous domain addition
- Copy-paste error (extra spaces, missing characters)
- Multiple TXT records with different values

**Solutions**:

1. **Delete old TXT records**:
   - Go to domain registrar DNS management
   - Delete all `_bankmitro-verification` TXT records
   - Add new record with current token
   - Wait 1-2 hours

2. **Copy token exactly**:
   - Use "Copy" button in domain management
   - Don't manually type the token
   - Check for extra spaces before/after

3. **Clear DNS cache**:
   ```bash
   # Windows
   ipconfig /flushdns
   
   # macOS
   sudo dscacheutil -flushcache
   sudo killall -HUP mDNSResponder
   
   # Linux
   sudo systemd-resolve --flush-caches
   ```

---

#### Issue 3: Multiple TXT Records

Some registrars allow multiple TXT records with the same name. This can cause issues.

**Solution**:
- **Option A**: Delete all old records, keep only the latest
- **Option B**: Some registrars support multiple values in one record:
  ```
  Name: _bankmitro-verification
  Value: bankmitro-verify-1738166400000-abc123
  ```

---

### Registrar-Specific Instructions

#### GoDaddy

1. Login to GoDaddy account
2. Go to **My Products** → **Domains**
3. Click domain name → **DNS**
4. Click **Add** button
5. Select **TXT** from dropdown
6. Fill in:
   - **Name**: `_bankmitro-verification`
   - **Value**: Paste verification token
   - **TTL**: 3600 or 1 Hour
7. Click **Save**
8. Wait 1-2 hours for propagation

**Common GoDaddy Issues**:
- GoDaddy auto-adds domain to Name field → Remove it
- Use `_bankmitro-verification` not `_bankmitro-verification.yourdomain.com`

---

#### Namecheap

1. Login to Namecheap account
2. Go to **Domain List** → Click **Manage**
3. Go to **Advanced DNS** tab
4. Click **Add New Record**
5. Fill in:
   - **Type**: TXT Record
   - **Host**: `_bankmitro-verification`
   - **Value**: Paste verification token
   - **TTL**: Automatic
6. Click green checkmark to save
7. Wait 30 minutes to 2 hours

**Common Namecheap Issues**:
- Use `_bankmitro-verification` not `@` or domain name
- Don't add quotes around value

---

#### Cloudflare

1. Login to Cloudflare dashboard
2. Select your domain
3. Go to **DNS** → **Records**
4. Click **Add record**
5. Fill in:
   - **Type**: TXT
   - **Name**: `_bankmitro-verification`
   - **Content**: Paste verification token
   - **TTL**: Auto
   - **Proxy status**: DNS only (gray cloud)
6. Click **Save**
7. Wait 5-30 minutes (Cloudflare is fast)

**Cloudflare Advantages**:
- Fastest DNS propagation (5-30 minutes)
- Built-in SSL (see SSL section)
- DDoS protection included

---

#### Google Domains

1. Login to Google Domains
2. Click domain name
3. Go to **DNS** tab
4. Scroll to **Custom resource records**
5. Fill in:
   - **Name**: `_bankmitro-verification`
   - **Type**: TXT
   - **TTL**: 3600
   - **Data**: Paste verification token
6. Click **Add**
7. Wait 1-2 hours

---

### Manual Verification Checking

#### Command Line Tools

```bash
# Using dig (Linux/macOS)
dig TXT _bankmitro-verification.yourdomain.com @8.8.8.8 +short

# Using nslookup (Windows/Linux/macOS)
nslookup -type=TXT _bankmitro-verification.yourdomain.com 8.8.8.8

# Using host (Linux/macOS)
host -t TXT _bankmitro-verification.yourdomain.com 8.8.8.8
```

#### Online Tools

1. **DNSChecker.org**: https://dnschecker.org
   - Enter: `_bankmitro-verification.yourdomain.com`
   - Select: TXT
   - Check multiple locations worldwide

2. **MXToolbox**: https://mxtoolbox.com/TXTLookup.aspx
   - Enter: `_bankmitro-verification.yourdomain.com`
   - View TXT records

3. **Google Admin Toolbox**: https://toolbox.googleapps.com/apps/dig/
   - Enter domain
   - Select TXT record type

---

### Enhanced Backend Verification API

The system now checks **3 DNS servers** for better reliability:

1. **Google DNS** (8.8.8.8) - Most reliable
2. **Cloudflare DNS** (1.1.1.1) - Fastest
3. **System DNS** - Your server's default

**API Response Example** (Success):
```json
{
  "success": true,
  "message": "Domain verified successfully! TXT record is valid.",
  "status": "active",
  "verification": {
    "txtVerified": true,
    "aRecordConfigured": true,
    "ipAddresses": ["160.153.0.194"],
    "verifiedAt": "2026-01-29T10:30:00.000Z",
    "serversChecked": [
      {
        "server": "Google DNS",
        "found": true,
        "records": ["bankmitro-verify-1738166400000-abc123"],
        "valid": true
      }
    ]
  },
  "nextSteps": [
    "Domain is fully configured",
    "SSL certificate can now be enabled"
  ]
}
```

**API Response Example** (Failed - Record Not Found):
```json
{
  "success": false,
  "message": "TXT record not found on any DNS server",
  "status": "failed",
  "details": {
    "recordName": "_bankmitro-verification.yourdomain.com",
    "recordType": "TXT",
    "expectedValue": "bankmitro-verify-1738166400000-abc123",
    "serversChecked": [
      {"server": "Google DNS", "found": false, "error": "ENOTFOUND"},
      {"server": "Cloudflare DNS", "found": false, "error": "ENOTFOUND"},
      {"server": "System DNS", "found": false, "error": "ENOTFOUND"}
    ],
    "troubleshooting": [
      "1. Verify you added the TXT record at your domain registrar",
      "2. Check the record name is exactly: _bankmitro-verification",
      "3. Wait 1-48 hours for DNS propagation",
      "4. Use https://dnschecker.org to verify record visibility",
      "5. Ensure no quotes around the TXT value"
    ]
  }
}
```

**API Response Example** (Failed - Token Mismatch):
```json
{
  "success": false,
  "message": "TXT record found but verification token does not match",
  "status": "failed",
  "details": {
    "recordName": "_bankmitro-verification.yourdomain.com",
    "expectedValue": "bankmitro-verify-1738166400000-abc123",
    "foundValues": ["bankmitro-verify-1738166300000-xyz789"],
    "serversChecked": [
      {
        "server": "Google DNS",
        "found": true,
        "records": ["bankmitro-verify-1738166300000-xyz789"],
        "valid": false
      }
    ],
    "troubleshooting": [
      "1. Copy the verification token exactly as shown",
      "2. Remove any extra spaces or quotes",
      "3. Delete old TXT records if you recreated the domain",
      "4. Wait 1-2 hours after updating the record",
      "5. Clear your DNS cache"
    ]
  }
}
```

---

## Part 2: SSL Certificate Setup

### Overview

After domain verification, you need to enable SSL (HTTPS) for secure connections.

**3 Options**:
1. **Let's Encrypt** - Free, automatic renewal, requires server access
2. **Cloudflare SSL** - Free, no server config, easiest option
3. **Commercial SSL** - Paid, extended validation, warranty

---

### Option 1: Let's Encrypt (Recommended)

#### Prerequisites

- Domain verified (TXT record)
- A records pointing to server
- Nginx installed and configured
- Port 80 and 443 open
- Root/sudo access

#### Step 1: Install Certbot

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-nginx -y

# CentOS/RHEL
sudo yum install certbot python3-certbot-nginx -y

# Verify installation
certbot --version
```

#### Step 2: Create Nginx Configuration

```bash
# Create config file
sudo nano /etc/nginx/sites-available/yourdomain.com
```

**Paste this configuration**:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Let's Encrypt verification
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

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
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/yourdomain.com /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

#### Step 3: Obtain SSL Certificate

```bash
# Run certbot
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

**Follow the prompts**:
1. Enter email address (for renewal notifications)
2. Agree to Terms of Service (Y)
3. Share email with EFF (optional - Y or N)
4. Choose: **Redirect HTTP to HTTPS** (option 2)

**Expected output**:
```
Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/yourdomain.com/fullchain.pem
Key is saved at: /etc/letsencrypt/live/yourdomain.com/privkey.pem
```

#### Step 4: Verify SSL Certificate

```bash
# Check certificate
sudo certbot certificates

# Test in browser
curl -I https://yourdomain.com

# Check SSL rating
# Visit: https://www.ssllabs.com/ssltest/analyze.html?d=yourdomain.com
```

#### Step 5: Test Auto-Renewal

```bash
# Dry run (test without actually renewing)
sudo certbot renew --dry-run

# If successful, auto-renewal is configured
# Certificates renew automatically 30 days before expiration
```

#### Step 6: Mark SSL as Enabled in Dashboard

1. Go to Super Admin → Domain Management
2. Find your domain
3. Click **Enable SSL** button
4. In the dialog, click **Verify & Enable SSL**
5. System will test HTTPS connection
6. If successful, SSL status changes to "Enabled"

---

### Option 2: Cloudflare SSL (Easiest)

#### Advantages

- ✅ No server configuration needed
- ✅ Instant activation
- ✅ Free DDoS protection
- ✅ CDN included
- ✅ Automatic certificate renewal
- ✅ Works with any hosting

#### Step 1: Add Domain to Cloudflare

1. Sign up at https://cloudflare.com (free plan)
2. Click **Add a Site**
3. Enter your domain name
4. Click **Add site**
5. Select **Free** plan
6. Click **Continue**

#### Step 2: Review DNS Records

Cloudflare will scan your existing DNS records:

1. Verify A records are correct:
   ```
   Type: A
   Name: @
   Content: 160.153.0.194
   Proxy: Enabled (orange cloud)
   ```

2. Add www record if missing:
   ```
   Type: A
   Name: www
   Content: 160.153.0.194
   Proxy: Enabled (orange cloud)
   ```

3. Keep TXT verification record:
   ```
   Type: TXT
   Name: _bankmitro-verification
   Content: [your token]
   Proxy: DNS only (gray cloud)
   ```

4. Click **Continue**

#### Step 3: Update Nameservers

Cloudflare will provide 2 nameservers:
```
alexa.ns.cloudflare.com
bruce.ns.cloudflare.com
```

**At your domain registrar**:
1. Go to domain management
2. Find nameserver settings
3. Replace existing nameservers with Cloudflare's
4. Save changes
5. Wait 24-48 hours for propagation

#### Step 4: Enable SSL in Cloudflare

1. Go to **SSL/TLS** tab
2. Select **Overview**
3. Choose SSL mode:
   - **Flexible**: Cloudflare to visitor (HTTPS), Cloudflare to server (HTTP)
   - **Full**: Both connections use HTTPS (recommended)
   - **Full (strict)**: Requires valid certificate on server
4. Select **Full** mode
5. SSL will be active within 24 hours

#### Step 5: Additional Cloudflare Settings

**Enable HSTS** (recommended):
1. Go to **SSL/TLS** → **Edge Certificates**
2. Enable **Always Use HTTPS**
3. Enable **HTTP Strict Transport Security (HSTS)**
4. Set Max Age: 6 months
5. Click **Enable HSTS**

**Enable Auto Minify**:
1. Go to **Speed** → **Optimization**
2. Enable Auto Minify for: JavaScript, CSS, HTML

**Enable Brotli**:
1. Go to **Speed** → **Optimization**
2. Enable **Brotli** compression

#### Step 6: Verify SSL

1. Wait 24 hours after nameserver change
2. Visit https://yourdomain.com
3. Check for padlock icon in browser
4. Test SSL: https://www.ssllabs.com/ssltest/
5. Mark as enabled in Bank Mitro dashboard

---

### Option 3: Commercial SSL Certificate

#### When to Use

- Extended Validation (EV) certificate needed
- Organization validation required
- Warranty coverage needed
- Multi-year certificate wanted
- Wildcard certificate needed

#### Providers

- **DigiCert**: $200-$1,000/year (EV, OV, DV)
- **Sectigo** (formerly Comodo): $50-$500/year
- **GlobalSign**: $250-$1,500/year
- **GoDaddy**: $70-$300/year

#### Installation Steps

1. **Generate CSR**:
   ```bash
   sudo openssl req -new -newkey rsa:2048 -nodes \
     -keyout yourdomain.com.key \
     -out yourdomain.com.csr
   ```

2. **Purchase certificate** from provider
3. **Submit CSR** during purchase
4. **Complete validation** (email, DNS, or file)
5. **Download certificate** files
6. **Install on server**:
   ```bash
   sudo cp yourdomain.com.crt /etc/ssl/certs/
   sudo cp yourdomain.com.key /etc/ssl/private/
   sudo chmod 600 /etc/ssl/private/yourdomain.com.key
   ```

7. **Configure Nginx**:
   ```nginx
   server {
       listen 443 ssl http2;
       server_name yourdomain.com www.yourdomain.com;

       ssl_certificate /etc/ssl/certs/yourdomain.com.crt;
       ssl_certificate_key /etc/ssl/private/yourdomain.com.key;

       # ... rest of config
   }
   ```

8. **Reload Nginx**:
   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

---

## Part 3: Production Deployment

### Complete Production Setup

#### Prerequisites Checklist

- [ ] Ubuntu/Debian server (2GB RAM minimum)
- [ ] Domain name registered
- [ ] Root/sudo access
- [ ] Ports 80, 443, 3306 available
- [ ] Static IP address

#### Step 1: Server Preparation (10 minutes)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y nginx nodejs npm mysql-server git certbot python3-certbot-nginx

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Verify versions
node --version  # Should be v20.x
npm --version
nginx -v
mysql --version
```

#### Step 2: MySQL Setup (5 minutes)

```bash
# Secure MySQL
sudo mysql_secure_installation
# Answer Y to all questions
# Set strong root password

# Create database
sudo mysql -u root -p
```

```sql
CREATE DATABASE bankmitro;
CREATE USER 'bankmitro'@'localhost' IDENTIFIED BY 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON bankmitro.* TO 'bankmitro'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 3: Deploy Application (10 minutes)

```bash
# Create directory
sudo mkdir -p /var/www/bankmitro
sudo chown $USER:$USER /var/www/bankmitro
cd /var/www/bankmitro

# Clone repository
git clone [YOUR_REPO_URL] .

# Install dependencies
npm install --production

# Create .env file
nano .env
```

**Environment variables**:
```bash
APP_URL=https://yourdomain.com
NODE_ENV=production
PORT=3000

DATABASE_URL=mysql://bankmitro:YOUR_PASSWORD@localhost:3306/bankmitro

JWT_SECRET=YOUR_256_BIT_SECRET
JWT_EXPIRES_IN=24h

EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=YOUR_EKO_KEY
EKO_SECRET_KEY=YOUR_EKO_SECRET
EKO_INITIATOR_ID=YOUR_INITIATOR_ID

RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=YOUR_API_KEY
RECHARGEDADDY_MEMBER_ID=YOUR_MEMBER_ID
```

```bash
# Generate JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Run migrations
npm run db:migrate

# Build application
npm run build

# Start with PM2
pm2 start dist/server.bundle.cjs --name bankmitro
pm2 save
pm2 startup  # Run the command it outputs
```

#### Step 4: Configure Nginx (5 minutes)

See "Option 1: Let's Encrypt" section above for Nginx configuration.

#### Step 5: Setup SSL (5 minutes)

Choose one of the 3 SSL options above.

#### Step 6: Configure Firewall (2 minutes)

```bash
sudo apt install ufw
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
sudo ufw status
```

#### Step 7: DNS Configuration (5 minutes)

**At your domain registrar**, add these DNS records:

```
Type: A
Name: @
Value: YOUR_SERVER_IP
TTL: 3600

Type: A
Name: www
Value: YOUR_SERVER_IP
TTL: 3600

Type: TXT
Name: _bankmitro-verification
Value: [from dashboard]
TTL: 3600
```

**Check DNS propagation**:
```bash
dig yourdomain.com +short
# Should show your server IP
```

#### Step 8: Verify Installation (5 minutes)

```bash
# Check services
sudo systemctl status nginx
sudo systemctl status mysql
pm2 status

# Test HTTP
curl -I http://yourdomain.com

# Test HTTPS (after SSL setup)
curl -I https://yourdomain.com

# Check SSL certificate
sudo certbot certificates
```

#### Step 9: Super Admin Login

**URL**: `https://yourdomain.com/super-admin/login`

**Credentials**:
- Email: `superadmin@bankmitro.com`
- Password: `SuperAdmin@123`

**⚠️ Change password immediately after first login!**

#### Step 10: Add Custom Domain

1. Login as Super Admin
2. Go to **Domain Management**
3. Click **Add Domain**
4. Enter domain name and brand ID
5. Follow TXT verification steps
6. Enable SSL
7. Test: `https://yourdomain.com`

---

## Part 4: Troubleshooting

### TXT Verification Issues

#### Problem: "TXT record not found"

**Check DNS**:
```bash
dig TXT _bankmitro-verification.yourdomain.com @8.8.8.8 +short
```

**Solutions**:
1. Wait 24-48 hours for DNS propagation
2. Verify record name is exactly `_bankmitro-verification`
3. Check record was added to correct domain
4. Use https://dnschecker.org to check globally

---

#### Problem: "Token mismatch"

**Check current token**:
1. Go to Domain Management
2. Click "View DNS Records"
3. Copy exact token shown

**Solutions**:
1. Delete old TXT records
2. Add new record with current token
3. Clear DNS cache
4. Wait 1-2 hours

---

### SSL Certificate Issues

#### Problem: "Certificate not trusted"

**Check certificate chain**:
```bash
sudo certbot certificates
openssl s_client -connect yourdomain.com:443 -showcerts
```

**Solutions**:
1. Ensure fullchain.pem is used (not cert.pem)
2. Reinstall certificate:
   ```bash
   sudo certbot --nginx -d yourdomain.com --force-renewal
   ```

---

#### Problem: "Mixed content warnings"

**Cause**: Page loaded over HTTPS but contains HTTP resources

**Solutions**:
1. Update all URLs to HTTPS or protocol-relative (//)
2. Enable "Always Use HTTPS" in Cloudflare
3. Add Content Security Policy header:
   ```nginx
   add_header Content-Security-Policy "upgrade-insecure-requests";
   ```

---

#### Problem: "SSL_ERROR_BAD_CERT_DOMAIN"

**Cause**: Certificate doesn't match domain name

**Solutions**:
1. Verify certificate includes both domain and www:
   ```bash
   sudo certbot certificates
   ```
2. Reissue certificate with both domains:
   ```bash
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

---

### Server Issues

#### Problem: 502 Bad Gateway

**Cause**: Nginx can't connect to application

**Check application**:
```bash
pm2 status
pm2 logs bankmitro --lines 50
```

**Solutions**:
1. Restart application:
   ```bash
   pm2 restart bankmitro
   ```
2. Check if port 3000 is listening:
   ```bash
   sudo netstat -tulpn | grep 3000
   ```
3. Check Nginx proxy settings

---

#### Problem: 413 Request Entity Too Large

**Cause**: Upload size limit exceeded

**Solution**:
```bash
sudo nano /etc/nginx/nginx.conf
```

Add to `http` block:
```nginx
client_max_body_size 10M;
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

#### Problem: 504 Gateway Timeout

**Cause**: Application taking too long to respond

**Solution**:
```bash
sudo nano /etc/nginx/sites-available/yourdomain.com
```

Add to `location /` block:
```nginx
proxy_connect_timeout 60s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;
```

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

#### Problem: Database connection error

**Check MySQL**:
```bash
sudo systemctl status mysql
mysql -u bankmitro -p
```

**Check .env file**:
```bash
cat /var/www/bankmitro/.env | grep DATABASE
```

**Solutions**:
1. Verify database credentials
2. Ensure MySQL is running
3. Check database exists:
   ```sql
   SHOW DATABASES;
   ```
4. Test connection:
   ```bash
   mysql -u bankmitro -p bankmitro
   ```

---

## Part 5: Quick Reference

### Common Commands

#### Application Management
```bash
pm2 status                    # Check status
pm2 logs bankmitro            # View logs
pm2 restart bankmitro         # Restart
pm2 stop bankmitro            # Stop
pm2 start bankmitro           # Start
pm2 monit                     # Monitor resources
```

#### Nginx Management
```bash
sudo nginx -t                 # Test config
sudo systemctl reload nginx   # Reload
sudo systemctl restart nginx  # Restart
sudo systemctl status nginx   # Check status
sudo tail -f /var/log/nginx/error.log  # View errors
```

#### SSL Management
```bash
sudo certbot certificates     # List certificates
sudo certbot renew            # Renew all
sudo certbot renew --dry-run  # Test renewal
sudo certbot delete --cert-name yourdomain.com  # Delete
```

#### DNS Checking
```bash
dig yourdomain.com +short     # Check A record
dig TXT _bankmitro-verification.yourdomain.com @8.8.8.8 +short  # Check TXT
nslookup yourdomain.com       # Check DNS
host yourdomain.com           # Check DNS
```

#### Database Management
```bash
mysqldump -u bankmitro -p bankmitro > backup.sql  # Backup
mysql -u bankmitro -p bankmitro < backup.sql      # Restore
mysql -u bankmitro -p                             # Connect
```

---

### Security Checklist

- [ ] SSL certificate installed and valid
- [ ] HTTPS redirect enabled
- [ ] Security headers configured (HSTS, CSP, X-Frame-Options)
- [ ] Firewall enabled (UFW)
- [ ] SSH key authentication (disable password auth)
- [ ] MySQL root password set
- [ ] MySQL remote access disabled
- [ ] Environment variables secured (.env not in git)
- [ ] Super Admin password changed
- [ ] Rate limiting enabled
- [ ] Fail2ban installed (optional)
- [ ] Automatic security updates enabled
- [ ] Backups configured
- [ ] Monitoring setup

---

### Performance Checklist

- [ ] Nginx caching enabled
- [ ] Gzip compression enabled
- [ ] Brotli compression enabled (if using Cloudflare)
- [ ] Database indexes created
- [ ] PM2 cluster mode (for multi-core)
- [ ] CDN configured (Cloudflare)
- [ ] Static assets cached
- [ ] Image optimization
- [ ] Minification enabled

---

### Monitoring Checklist

- [ ] Uptime monitoring (UptimeRobot)
- [ ] Error tracking (Sentry)
- [ ] Server monitoring (htop, pm2 monit)
- [ ] Log rotation configured
- [ ] Disk space alerts
- [ ] SSL expiration alerts
- [ ] Backup verification

---

## Support & Additional Resources

### Documentation

- **Production Quick Start**: `docs/PRODUCTION_QUICK_START.md`
- **TXT Verification & SSL**: `docs/TXT_VERIFICATION_AND_SSL_GUIDE.md`
- **Domain Setup**: `docs/DOMAIN_VERIFICATION_GUIDE.md`
- **Super Admin Guide**: `docs/SUPER_ADMIN_GUIDE.md`
- **Eko Integration**: `docs/EKO_PRODUCTION_READY.md`

### Quick References

- **Domain Quick Reference**: `docs/DOMAIN_QUICK_REFERENCE.md`
- **Admin Credentials**: `docs/ADMIN_CREDENTIALS_QUICK_START.md`
- **AEPS/DMT**: `docs/QUICK_START_AEPS_DMT.md`

### Testing Guides

- **BBPS Testing**: `docs/BBPS_TESTING_GUIDE.md`
- **Government Services**: `docs/GOVERNMENT_SERVICES_TEST_REPORT.md`
- **Commission System**: `docs/COMMISSION_SYSTEM_TESTING_GUIDE.md`

---

## Success Criteria

✅ **TXT Verification**:
- TXT record visible on multiple DNS servers
- Domain status shows "Active"
- Verification timestamp displayed

✅ **SSL Certificate**:
- HTTPS works without warnings
- Padlock icon shows in browser
- SSL Labs rating: A or A+
- Auto-renewal configured

✅ **Production Deployment**:
- Application accessible via HTTPS
- All services working (AEPS, DMT, BBPS)
- Super Admin login successful
- Custom domain configured
- Monitoring active
- Backups running

---

**🎉 Congratulations! Your Bank Mitro instance is now production-ready with verified domains and SSL!**

---

**Document Version**: 1.0  
**Last Updated**: January 29, 2026  
**Total Sections**: 5  
**Estimated Reading Time**: 45 minutes  
**Estimated Implementation Time**: 2-4 hours
