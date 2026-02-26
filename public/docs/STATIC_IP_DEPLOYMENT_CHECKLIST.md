# Static IP Deployment Checklist - Bank Mitro

## Goal
Deploy Bank Mitro with static IP address 50.63.132.44 for Eko API whitelisting.

## Prerequisites Verification

### 1. Verify IP Ownership

**Question: Do you already own a VPS with IP 50.63.132.44?**

- [ ] **YES** - I have a VPS at 50.63.132.44
  - Provider: _______________
  - Access: SSH credentials available
  - OS: Ubuntu 22.04/24.04 LTS
  - **Action**: Proceed to deployment steps below

- [ ] **NO** - I need to get a VPS with this IP
  - **Action**: See "Getting a VPS with Static IP" section

- [ ] **UNSURE** - I'm not sure about the IP
  - **Action**: Check with your hosting provider

### 2. Getting a VPS with Static IP

If you don't have a VPS yet:

#### Option A: Request Specific IP (Advanced)

Some providers allow requesting specific IPs:
1. Contact VPS provider support
2. Request IP 50.63.132.44 specifically
3. May require business account or additional fees
4. Not guaranteed to be available

#### Option B: Get Any Static IP (Recommended)

1. Purchase VPS from any provider
2. Get their assigned static IP
3. Use that IP for Eko whitelisting instead
4. Update Eko with the new IP

**Recommended Providers:**
- **DigitalOcean**: $6/month, instant static IP
- **Linode**: $5/month, static IP included
- **Vultr**: $6/month, static IP included
- **AWS EC2**: Variable cost, Elastic IP available

## Deployment Steps (Once You Have VPS)

### Step 1: Verify VPS Access

```bash
# SSH into your VPS
ssh root@50.63.132.44

# Verify IP from inside VPS
curl ifconfig.me
# Should output: 50.63.132.44
```

- [ ] Successfully connected to VPS
- [ ] IP verified as 50.63.132.44

### Step 2: System Preparation

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git build-essential
```

- [ ] System updated
- [ ] Essential tools installed

### Step 3: Install Node.js

```bash
# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

- [ ] Node.js installed
- [ ] Version verified

### Step 4: Install MySQL

```bash
# Install MySQL
sudo apt install -y mysql-server

# Secure installation
sudo mysql_secure_installation

# Create database
sudo mysql -u root -p
```

```sql
CREATE DATABASE bankmitro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bankmitro_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON bankmitro.* TO 'bankmitro_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

- [ ] MySQL installed
- [ ] Database created
- [ ] User created with privileges

### Step 5: Deploy Application

```bash
# Create app directory
mkdir -p ~/apps && cd ~/apps

# Upload your built application
# Option A: Clone from Git
git clone https://github.com/yourusername/bank-mitro.git

# Option B: Upload via SCP (from your local machine)
# scp -r /path/to/bank-mitro root@50.63.132.44:~/apps/

cd bank-mitro
```

- [ ] Application files uploaded
- [ ] Directory structure verified

### Step 6: Configure Environment

```bash
# Create .env file
nano .env
```

**Required variables:**

```bash
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=bankmitro_user
DB_PASSWORD=your_strong_password
DB_NAME=bankmitro

# Application
NODE_ENV=production
PORT=3000
APP_URL=https://yourdomain.com

# JWT Secret (generate: openssl rand -base64 32)
JWT_SECRET=your_jwt_secret_minimum_32_chars

# Eko API
EKO_API_KEY=your_eko_api_key
EKO_SECRET_KEY=your_eko_secret_key
EKO_BASE_URL=https://api.eko.in:25002
EKO_DEVELOPER_KEY=your_eko_developer_key

# RechargeDaddy
RECHARGEDADDY_API_KEY=your_api_key
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_MEMBER_ID=your_member_id
```

- [ ] .env file created
- [ ] All secrets configured
- [ ] Database credentials set

### Step 7: Build and Migrate

```bash
# Install dependencies
npm ci --production

# Build application
npm run build

# Run migrations
npm run db:migrate

# Create super admin
npm run create-super-admin
```

- [ ] Dependencies installed
- [ ] Application built successfully
- [ ] Database migrated
- [ ] Super admin created

### Step 8: Install PM2

```bash
# Install PM2 globally
sudo npm install -g pm2

# Create ecosystem file
nano ecosystem.config.cjs
```

**Add:**

```javascript
module.exports = {
  apps: [{
    name: 'bank-mitro',
    script: './dist/server.bundle.cjs',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    max_memory_restart: '1G',
    autorestart: true,
  }],
};
```

```bash
# Create logs directory
mkdir -p logs

# Start application
pm2 start ecosystem.config.cjs

# Configure startup
pm2 startup
pm2 save

# Check status
pm2 status
pm2 logs bank-mitro
```

- [ ] PM2 installed
- [ ] Application started
- [ ] Startup configured
- [ ] Logs verified

### Step 9: Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Create site configuration
sudo nano /etc/nginx/sites-available/bankmitro
```

**Add:**

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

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

    client_max_body_size 10M;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

- [ ] Nginx installed
- [ ] Site configured
- [ ] Configuration tested
- [ ] Nginx reloaded

### Step 10: Configure SSL

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

- [ ] Certbot installed
- [ ] SSL certificate obtained
- [ ] HTTPS working
- [ ] Auto-renewal configured

### Step 11: Configure Firewall

```bash
# Enable UFW
sudo ufw enable

# Allow necessary ports
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS

# Check status
sudo ufw status
```

- [ ] Firewall enabled
- [ ] Ports configured
- [ ] Status verified

### Step 12: Verify Deployment

```bash
# Check application is running
pm2 status

# Check logs for errors
pm2 logs bank-mitro --lines 50

# Verify IP from VPS
curl ifconfig.me
# Should output: 50.63.132.44

# Test application
curl http://localhost:3000/api/health

# Test from outside
curl https://yourdomain.com/api/health
```

- [ ] Application running
- [ ] No errors in logs
- [ ] IP verified as 50.63.132.44
- [ ] Health check passing
- [ ] Domain accessible

## Eko API Whitelisting

### Step 13: Submit IP to Eko

**Email Template:**

```
To: support@eko.in
Subject: IP Whitelisting Request for Production API

Dear Eko Team,

Please whitelist the following IP address for our production environment:

IP Address: 50.63.132.44
Company Name: [Your Company Name]
Eko User Code: [Your Eko User Code]
Contact Email: [Your Email]
Contact Phone: [Your Phone]

Services Required:
- AEPS (Aadhaar Enabled Payment System)
- DMT (Domestic Money Transfer)
- BBPS (Bharat Bill Payment System)
- CMS (Cash Management System)

Environment: Production
Expected Go-Live Date: [Date]

Thank you for your assistance.

Best regards,
[Your Name]
[Your Company]
```

- [ ] Email sent to Eko
- [ ] Confirmation received
- [ ] IP whitelisted
- [ ] Whitelisting confirmed

### Step 14: Test Eko Integration

```bash
# Test from VPS
curl -X GET https://yourdomain.com/api/eko/test-connection

# Should return success response
```

**Test checklist:**
- [ ] Eko connection successful
- [ ] AEPS endpoints working
- [ ] DMT endpoints working
- [ ] BBPS endpoints working
- [ ] CMS endpoints working

## Post-Deployment Verification

### Security Checklist
- [ ] SSH key authentication enabled
- [ ] Password authentication disabled
- [ ] Root login disabled
- [ ] Firewall configured
- [ ] SSL certificate installed
- [ ] Strong passwords used
- [ ] Environment variables secured

### Functionality Checklist
- [ ] User login working
- [ ] Dashboard loading
- [ ] Wallet system functional
- [ ] AEPS onboarding working
- [ ] Document upload working
- [ ] Eko API calls successful
- [ ] RechargeDaddy integration working

### Monitoring Setup
- [ ] PM2 monitoring active
- [ ] Database backups scheduled
- [ ] Log rotation configured
- [ ] Uptime monitoring setup
- [ ] Error alerting configured

## Troubleshooting

### IP Not Matching

**Problem**: `curl ifconfig.me` shows different IP

**Solution**:
1. Contact VPS provider
2. Verify you're on the correct server
3. Check if IP is static or dynamic
4. Request static IP assignment

### Eko API Calls Failing

**Problem**: 403 Forbidden from Eko API

**Solution**:
1. Verify IP whitelisting with Eko
2. Check if IP has changed
3. Confirm using production credentials
4. Test with Eko support

### Application Not Accessible

**Problem**: Cannot access via domain

**Solution**:
1. Check DNS configuration
2. Verify Nginx is running: `sudo systemctl status nginx`
3. Check PM2 status: `pm2 status`
4. Review logs: `pm2 logs bank-mitro`

### SSL Certificate Issues

**Problem**: HTTPS not working

**Solution**:
1. Check certificate: `sudo certbot certificates`
2. Renew if needed: `sudo certbot renew`
3. Verify Nginx config: `sudo nginx -t`
4. Check domain DNS

## Maintenance

### Daily
```bash
pm2 status
pm2 logs bank-mitro --lines 50
df -h
```

### Weekly
```bash
sudo apt update && sudo apt upgrade
~/backup-db.sh
pm2 logs bank-mitro --err --lines 100
```

### Monthly
```bash
sudo certbot renew
mysql -u bankmitro_user -p bankmitro -e "OPTIMIZE TABLE users, transactions;"
find ~/backups -name "*.sql.gz" -mtime +30 -delete
```

## Important Notes

### About IP Address Persistence

✅ **VPS with Static IP**: IP will NEVER change
- Survives reboots
- Survives application updates
- Survives server restarts
- Permanent until you cancel VPS

❌ **Airo Hosting**: IP may change
- Shared infrastructure
- Dynamic IP assignment
- No control over IP
- Not suitable for IP whitelisting

### Cost Considerations

**VPS Hosting (Static IP)**:
- Monthly cost: $5-20/month
- Full control over IP
- Suitable for production
- Required for Eko whitelisting

**Airo Hosting**:
- May be free or low-cost
- No IP control
- Good for development
- Not suitable for IP whitelisting

## Success Criteria

✅ **Deployment Successful When**:
1. Application accessible via domain
2. HTTPS working with valid certificate
3. IP verified as 50.63.132.44
4. Eko API calls successful
5. All services functional
6. Monitoring active
7. Backups scheduled
8. Security hardened

## Support

If you need help:
1. Check the full VPS_DEPLOYMENT_GUIDE.md
2. Review error logs: `pm2 logs bank-mitro --err`
3. Check system logs: `sudo journalctl -xe`
4. Contact VPS provider support
5. Contact Eko support for API issues

## Conclusion

This checklist ensures your Bank Mitro application is deployed with a static IP address (50.63.132.44) suitable for Eko API whitelisting. Follow each step carefully and verify completion before proceeding to the next step.

**Remember**: The ONLY way to guarantee IP 50.63.132.44 stays constant is to deploy on a VPS where you control the infrastructure. Airo hosting cannot provide this guarantee.
