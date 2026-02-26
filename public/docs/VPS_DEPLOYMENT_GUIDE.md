# VPS Deployment Guide - Bank Mitro

## Overview

Complete guide to deploy Bank Mitro on a VPS (Virtual Private Server) with static IP address, suitable for production banking applications requiring Eko API whitelisting and stable endpoints.

## Prerequisites

### VPS Requirements

**Minimum Specifications:**
- **CPU**: 2 cores (4 cores recommended)
- **RAM**: 4GB (8GB recommended)
- **Storage**: 40GB SSD
- **OS**: Ubuntu 22.04 LTS or Ubuntu 24.04 LTS
- **Network**: Static IP address
- **Bandwidth**: Unmetered or 2TB+

**Recommended VPS Providers:**
- DigitalOcean (Droplet)
- Linode (Compute Instance)
- Vultr (Cloud Compute)
- AWS EC2 (t3.medium or larger)
- Google Cloud Compute Engine
- Azure Virtual Machine

### Domain Requirements

- Domain name (e.g., `bankmitro.com`)
- DNS access for A record configuration
- SSL certificate (Let's Encrypt recommended)

### Local Requirements

- SSH client (Terminal on Mac/Linux, PuTTY on Windows)
- Git installed locally
- Access to your VPS via SSH

## Step 1: VPS Initial Setup

### 1.1 Connect to VPS

```bash
# SSH into your VPS
ssh root@50.63.132.44

# Or with key-based authentication
ssh -i ~/.ssh/your-key.pem root@50.63.132.44
```

### 1.2 Update System

```bash
# Update package list
sudo apt update

# Upgrade installed packages
sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git build-essential
```

### 1.3 Create Non-Root User

```bash
# Create new user
adduser bankmitro

# Add to sudo group
usermod -aG sudo bankmitro

# Switch to new user
su - bankmitro
```

### 1.4 Configure Firewall

```bash
# Enable UFW firewall
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Allow Node.js app port (if needed)
sudo ufw allow 3000/tcp

# Check status
sudo ufw status
```

## Step 2: Install Node.js

### 2.1 Install Node.js 20.x (LTS)

```bash
# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

### 2.2 Install PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version
```

## Step 3: Install MySQL

### 3.1 Install MySQL Server

```bash
# Install MySQL
sudo apt install -y mysql-server

# Start MySQL service
sudo systemctl start mysql

# Enable MySQL on boot
sudo systemctl enable mysql

# Check status
sudo systemctl status mysql
```

### 3.2 Secure MySQL Installation

```bash
# Run security script
sudo mysql_secure_installation

# Follow prompts:
# - Set root password: YES (choose strong password)
# - Remove anonymous users: YES
# - Disallow root login remotely: YES
# - Remove test database: YES
# - Reload privilege tables: YES
```

### 3.3 Create Database and User

```bash
# Login to MySQL
sudo mysql -u root -p
```

```sql
-- Create database
CREATE DATABASE bankmitro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user
CREATE USER 'bankmitro_user'@'localhost' IDENTIFIED BY 'your_strong_password_here';

-- Grant privileges
GRANT ALL PRIVILEGES ON bankmitro.* TO 'bankmitro_user'@'localhost';

-- Flush privileges
FLUSH PRIVILEGES;

-- Exit
EXIT;
```

### 3.4 Test Database Connection

```bash
# Test connection
mysql -u bankmitro_user -p bankmitro

# If successful, exit
EXIT;
```

## Step 4: Deploy Application

### 4.1 Clone Repository

```bash
# Navigate to home directory
cd ~

# Create apps directory
mkdir -p apps
cd apps

# Clone your repository (replace with your repo URL)
git clone https://github.com/yourusername/bank-mitro.git

# Or upload files via SCP
# From your local machine:
# scp -r /path/to/bank-mitro bankmitro@50.63.132.44:~/apps/

cd bank-mitro
```

### 4.2 Install Dependencies

```bash
# Install production dependencies
npm ci --production

# Or install all dependencies if you need to build
npm install
```

### 4.3 Configure Environment Variables

```bash
# Create .env file
nano .env
```

**Add the following (replace with your actual values):**

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=bankmitro_user
DB_PASSWORD=your_strong_password_here
DB_NAME=bankmitro

# Application Configuration
NODE_ENV=production
PORT=3000
APP_URL=https://yourdomain.com

# JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your_jwt_secret_here_minimum_32_characters

# Eko API Configuration
EKO_API_KEY=your_eko_api_key
EKO_SECRET_KEY=your_eko_secret_key
EKO_BASE_URL=https://api.eko.in:25002
EKO_DEVELOPER_KEY=your_eko_developer_key

# RechargeDaddy Configuration
RECHARGEDADDY_API_KEY=your_rechargedaddy_api_key
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_MEMBER_ID=your_member_id

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# File Upload Configuration
UPLOAD_DIR=/home/bankmitro/apps/bank-mitro/public/assets/uploads
PRIVATE_DIR=/home/bankmitro/apps/bank-mitro/private
```

**Save and exit** (Ctrl+X, then Y, then Enter)

### 4.4 Build Application

```bash
# Build the application
npm run build

# Verify build output
ls -la dist/
```

### 4.5 Run Database Migrations

```bash
# Generate migrations (if needed)
npm run db:generate

# Run migrations
npm run db:migrate

# Verify tables created
mysql -u bankmitro_user -p bankmitro -e "SHOW TABLES;"
```

### 4.6 Create Super Admin

```bash
# Run super admin creation script
npm run create-super-admin

# Follow prompts to create admin account
```

## Step 5: Configure PM2

### 5.1 Create PM2 Ecosystem File

```bash
# Create ecosystem config
nano ecosystem.config.cjs
```

**Add the following:**

```javascript
module.exports = {
  apps: [
    {
      name: 'bank-mitro',
      script: './dist/server.bundle.cjs',
      instances: 2, // Use 2 instances for load balancing
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '1G',
      autorestart: true,
      watch: false,
    },
  ],
};
```

**Save and exit**

### 5.2 Create Logs Directory

```bash
# Create logs directory
mkdir -p logs
```

### 5.3 Start Application with PM2

```bash
# Start application
pm2 start ecosystem.config.cjs

# Check status
pm2 status

# View logs
pm2 logs bank-mitro

# Monitor in real-time
pm2 monit
```

### 5.4 Configure PM2 Startup

```bash
# Generate startup script
pm2 startup

# Copy and run the command it outputs (will be something like):
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u bankmitro --hp /home/bankmitro

# Save PM2 process list
pm2 save

# Test by rebooting
sudo reboot

# After reboot, SSH back in and check
pm2 status
```

## Step 6: Install and Configure Nginx

### 6.1 Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start Nginx
sudo systemctl start nginx

# Enable on boot
sudo systemctl enable nginx

# Check status
sudo systemctl status nginx
```

### 6.2 Configure Nginx as Reverse Proxy

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/bankmitro
```

**Add the following:**

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect HTTP to HTTPS (after SSL is configured)
    # return 301 https://$server_name$request_uri;

    # For now, proxy to Node.js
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
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # Static files (optional, for better performance)
    location /assets/ {
        alias /home/bankmitro/apps/bank-mitro/dist/client/assets/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Client-side routing support
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Max upload size (for document uploads)
    client_max_body_size 10M;
}
```

**Save and exit**

### 6.3 Enable Site Configuration

```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

## Step 7: Configure SSL with Let's Encrypt

### 7.1 Install Certbot

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx
```

### 7.2 Obtain SSL Certificate

```bash
# Get certificate (replace with your domain)
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts:
# - Enter email address
# - Agree to terms
# - Choose whether to redirect HTTP to HTTPS (recommended: YES)
```

### 7.3 Test SSL Configuration

```bash
# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx

# Visit your site
# https://yourdomain.com
```

### 7.4 Configure Auto-Renewal

```bash
# Test renewal process
sudo certbot renew --dry-run

# Certbot automatically sets up a cron job
# Verify it's there
sudo systemctl status certbot.timer
```

## Step 8: Configure DNS

### 8.1 Add A Record

In your domain registrar's DNS settings:

```
Type: A
Name: @
Value: 50.63.132.44
TTL: 3600

Type: A
Name: www
Value: 50.63.132.44
TTL: 3600
```

### 8.2 Wait for DNS Propagation

```bash
# Check DNS propagation (from your local machine)
dig yourdomain.com
nslookup yourdomain.com

# Or use online tools:
# https://www.whatsmydns.net/
```

## Step 9: Security Hardening

### 9.1 Configure SSH Key Authentication

**On your local machine:**

```bash
# Generate SSH key (if you don't have one)
ssh-keygen -t ed25519 -C "your_email@example.com"

# Copy public key to server
ssh-copy-id bankmitro@50.63.132.44
```

**On the server:**

```bash
# Disable password authentication
sudo nano /etc/ssh/sshd_config

# Change these lines:
# PasswordAuthentication no
# PubkeyAuthentication yes
# PermitRootLogin no

# Restart SSH
sudo systemctl restart sshd
```

### 9.2 Install Fail2Ban

```bash
# Install Fail2Ban
sudo apt install -y fail2ban

# Create local configuration
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local

# Edit configuration
sudo nano /etc/fail2ban/jail.local

# Find [sshd] section and ensure it's enabled:
# [sshd]
# enabled = true
# port = ssh
# logpath = %(sshd_log)s
# backend = %(sshd_backend)s
# maxretry = 5
# bantime = 3600

# Start Fail2Ban
sudo systemctl start fail2ban
sudo systemctl enable fail2ban

# Check status
sudo fail2ban-client status
```

### 9.3 Configure Automatic Security Updates

```bash
# Install unattended-upgrades
sudo apt install -y unattended-upgrades

# Enable automatic updates
sudo dpkg-reconfigure -plow unattended-upgrades

# Select "Yes"
```

### 9.4 Set Up Log Rotation

```bash
# Create logrotate config for PM2 logs
sudo nano /etc/logrotate.d/bank-mitro
```

**Add:**

```
/home/bankmitro/apps/bank-mitro/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    missingok
    copytruncate
}
```

**Save and exit**

## Step 10: Monitoring and Maintenance

### 10.1 Monitor Application

```bash
# PM2 monitoring
pm2 monit

# View logs
pm2 logs bank-mitro --lines 100

# Check memory usage
pm2 status

# Restart if needed
pm2 restart bank-mitro
```

### 10.2 Monitor System Resources

```bash
# Check disk space
df -h

# Check memory
free -h

# Check CPU
top
# or
htop  # (install with: sudo apt install htop)

# Check network
netstat -tulpn
```

### 10.3 Database Backup

**Create backup script:**

```bash
# Create backup directory
mkdir -p ~/backups

# Create backup script
nano ~/backup-db.sh
```

**Add:**

```bash
#!/bin/bash

# Configuration
DB_USER="bankmitro_user"
DB_PASS="your_strong_password_here"
DB_NAME="bankmitro"
BACKUP_DIR="/home/bankmitro/backups"
DATE=$(date +"%Y%m%d_%H%M%S")
FILENAME="bankmitro_${DATE}.sql.gz"

# Create backup
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/$FILENAME

# Keep only last 7 days of backups
find $BACKUP_DIR -name "bankmitro_*.sql.gz" -mtime +7 -delete

echo "Backup completed: $FILENAME"
```

**Make executable and schedule:**

```bash
# Make executable
chmod +x ~/backup-db.sh

# Test backup
~/backup-db.sh

# Schedule daily backup at 2 AM
crontab -e

# Add this line:
0 2 * * * /home/bankmitro/backup-db.sh >> /home/bankmitro/logs/backup.log 2>&1
```

### 10.4 Application Updates

```bash
# Navigate to app directory
cd ~/apps/bank-mitro

# Pull latest changes
git pull origin main

# Install dependencies
npm ci --production

# Build application
npm run build

# Run migrations (if any)
npm run db:migrate

# Restart application
pm2 restart bank-mitro

# Check logs
pm2 logs bank-mitro --lines 50
```

## Step 11: Eko API IP Whitelisting

### 11.1 Verify Your Static IP

```bash
# From your VPS, check public IP
curl ifconfig.me
# Should output: 50.63.132.44
```

### 11.2 Submit IP to Eko

**Contact Eko Support:**
- Email: support@eko.in
- Subject: "IP Whitelisting Request for Production API"
- Body:
  ```
  Dear Eko Team,
  
  Please whitelist the following IP address for our production environment:
  
  IP Address: 50.63.132.44
  Company Name: [Your Company Name]
  Eko User Code: [Your Eko User Code]
  Services: AEPS, DMT, BBPS, CMS
  
  Thank you.
  ```

### 11.3 Test Eko Connection

```bash
# From your VPS
curl -X GET https://yourdomain.com/api/eko/test-connection

# Should return success response
```

## Troubleshooting

### Application Not Starting

```bash
# Check PM2 logs
pm2 logs bank-mitro --err

# Check if port is in use
sudo lsof -i :3000

# Check environment variables
pm2 env 0  # Replace 0 with your app ID from pm2 status

# Restart application
pm2 restart bank-mitro
```

### Database Connection Issues

```bash
# Test MySQL connection
mysql -u bankmitro_user -p bankmitro

# Check MySQL status
sudo systemctl status mysql

# Check MySQL logs
sudo tail -f /var/log/mysql/error.log

# Restart MySQL
sudo systemctl restart mysql
```

### Nginx Issues

```bash
# Test Nginx configuration
sudo nginx -t

# Check Nginx status
sudo systemctl status nginx

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

### SSL Certificate Issues

```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# Check Nginx SSL configuration
sudo nano /etc/nginx/sites-available/bankmitro
```

### High Memory Usage

```bash
# Check memory usage
free -h
pm2 status

# Restart application
pm2 restart bank-mitro

# Reduce PM2 instances if needed
pm2 scale bank-mitro 1
```

### Disk Space Issues

```bash
# Check disk usage
df -h

# Find large files
sudo du -h --max-depth=1 / | sort -hr | head -20

# Clean up logs
pm2 flush
sudo journalctl --vacuum-time=7d

# Clean up old backups
find ~/backups -name "*.sql.gz" -mtime +30 -delete
```

## Performance Optimization

### 1. Enable Gzip Compression in Nginx

```bash
sudo nano /etc/nginx/nginx.conf
```

**Add in http block:**

```nginx
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/rss+xml font/truetype font/opentype application/vnd.ms-fontobject image/svg+xml;
```

### 2. Configure MySQL for Performance

```bash
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
```

**Add/modify:**

```ini
[mysqld]
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
max_connections = 200
query_cache_size = 0
query_cache_type = 0
```

**Restart MySQL:**

```bash
sudo systemctl restart mysql
```

### 3. Enable PM2 Cluster Mode

Already configured in ecosystem.config.cjs with 2 instances.

## Security Checklist

- [ ] SSH key authentication enabled
- [ ] Password authentication disabled
- [ ] Root login disabled
- [ ] Firewall (UFW) configured
- [ ] Fail2Ban installed and configured
- [ ] SSL certificate installed
- [ ] Automatic security updates enabled
- [ ] Database user has limited privileges
- [ ] Strong passwords used everywhere
- [ ] Regular backups scheduled
- [ ] Log rotation configured
- [ ] Application running as non-root user
- [ ] Environment variables secured
- [ ] Nginx security headers configured

## Maintenance Schedule

### Daily
- Check PM2 status: `pm2 status`
- Check application logs: `pm2 logs bank-mitro --lines 50`
- Monitor disk space: `df -h`

### Weekly
- Review error logs
- Check database backup success
- Monitor system resources
- Review security logs: `sudo fail2ban-client status sshd`

### Monthly
- Update system packages: `sudo apt update && sudo apt upgrade`
- Review and clean old logs
- Test backup restoration
- Review SSL certificate expiry
- Update application dependencies

### Quarterly
- Security audit
- Performance review
- Database optimization
- Review and update documentation

## Quick Reference Commands

```bash
# Application Management
pm2 status                    # Check status
pm2 restart bank-mitro        # Restart app
pm2 logs bank-mitro           # View logs
pm2 monit                     # Monitor resources

# System Management
sudo systemctl status nginx   # Check Nginx
sudo systemctl status mysql   # Check MySQL
sudo ufw status               # Check firewall

# Database
mysql -u bankmitro_user -p bankmitro  # Connect to DB
~/backup-db.sh                         # Manual backup

# Logs
pm2 logs bank-mitro --lines 100       # App logs
sudo tail -f /var/log/nginx/error.log # Nginx logs
sudo journalctl -u mysql -f           # MySQL logs

# Updates
cd ~/apps/bank-mitro
git pull
npm ci --production
npm run build
pm2 restart bank-mitro
```

## Support and Resources

### Documentation
- Node.js: https://nodejs.org/docs/
- PM2: https://pm2.keymetrics.io/docs/
- Nginx: https://nginx.org/en/docs/
- MySQL: https://dev.mysql.com/doc/
- Let's Encrypt: https://letsencrypt.org/docs/

### Community
- Stack Overflow
- DigitalOcean Community
- GitHub Issues

### Emergency Contacts
- VPS Provider Support
- Eko Support: support@eko.in
- Your Development Team

## Conclusion

Your Bank Mitro application is now deployed on a VPS with:
- ✅ Static IP address (50.63.132.44)
- ✅ Production-ready configuration
- ✅ SSL/HTTPS enabled
- ✅ Automatic restarts with PM2
- ✅ Nginx reverse proxy
- ✅ Database backups
- ✅ Security hardening
- ✅ Monitoring and logging

The application is ready for Eko API whitelisting and production use!
