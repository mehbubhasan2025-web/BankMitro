# Bank Mitro - Deployment Guide

## 🚀 Quick Start

This guide will help you deploy Bank Mitro to production.

## 📋 Prerequisites

- **Node.js**: v18 or higher
- **MySQL**: v8.0 or higher
- **Domain**: Custom domain (optional)
- **SSL Certificate**: For HTTPS (recommended)
- **Server**: VPS or dedicated server with:
  - 2GB+ RAM
  - 20GB+ storage
  - Ubuntu 20.04+ or similar Linux distribution

## 📦 What's Included

- ✅ Complete source code
- ✅ Pre-built production files (`dist/` folder)
- ✅ Database schema and migrations
- ✅ Environment configuration templates
- ✅ Nginx configuration
- ✅ PM2 ecosystem file
- ✅ Deployment scripts
- ✅ 127+ documentation files

## 🔧 Deployment Options

### Option 1: Automated Deployment (Recommended)

```bash
# Make deployment script executable
chmod +x deployment/deploy.sh

# Run deployment
bash deployment/deploy.sh
```

### Option 2: Manual Deployment

Follow the steps below for manual deployment.

---

## 📝 Manual Deployment Steps

### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MySQL
sudo apt install -y mysql-server

# Install Nginx
sudo apt install -y nginx

# Install PM2 globally
sudo npm install -g pm2
```

### Step 2: Database Setup

```bash
# Login to MySQL
sudo mysql

# Create database and user
CREATE DATABASE bank_mitro;
CREATE USER 'bank_mitro_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON bank_mitro.* TO 'bank_mitro_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 3: Upload Application Files

```bash
# Create application directory
sudo mkdir -p /var/www/bank-mitro
sudo chown -R $USER:$USER /var/www/bank-mitro

# Upload files (use SCP, SFTP, or Git)
# Example with SCP:
scp -r ./dist /var/www/bank-mitro/
scp -r ./node_modules /var/www/bank-mitro/
scp package.json /var/www/bank-mitro/
scp deployment/ecosystem.config.cjs /var/www/bank-mitro/
```

### Step 4: Environment Configuration

```bash
cd /var/www/bank-mitro

# Create .env file
cat > .env << 'EOF'
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=bank_mitro_user
DB_PASSWORD=your_secure_password
DB_NAME=bank_mitro

# Application Configuration
NODE_ENV=production
APP_URL=http://82.112.230.212:3000
PORT=3000

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_min_32_chars
JWT_EXPIRES_IN=7d

# Eko API Configuration (Production)
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici/v1
EKO_DEVELOPER_KEY=your_production_developer_key
EKO_SECRET_KEY=your_production_secret_key
EKO_INITIATOR_ID=your_production_initiator_id

# RechargeDaddy API Configuration
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=your_api_key
RECHARGEDADDY_MEMBER_ID=your_member_id
EOF

# Secure the .env file
chmod 600 .env
```

### Step 5: Run Database Migrations

```bash
# Install dependencies if not already done
npm install --production

# Run migrations
npm run db:migrate

# Create super admin account
npm run create-super-admin
# Follow prompts to create super admin credentials
```

### Step 6: Start Application with PM2

```bash
# Start application
pm2 start ecosystem.config.cjs

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the command output instructions

# Check application status
pm2 status
pm2 logs bank-mitro
```

### Step 7: Configure Nginx

```bash
# Copy Nginx configuration
sudo cp deployment/nginx.conf /etc/nginx/sites-available/bank-mitro

# Edit configuration with your domain
sudo nano /etc/nginx/sites-available/bank-mitro
# Replace 'yourdomain.com' with your actual domain

# Enable site
sudo ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### Step 8: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

---

## 🔐 Security Checklist

- [ ] Change default super admin password
- [ ] Use strong JWT secret (min 32 characters)
- [ ] Enable firewall (UFW)
- [ ] Setup SSL/HTTPS
- [ ] Secure MySQL (run `mysql_secure_installation`)
- [ ] Set proper file permissions
- [ ] Enable fail2ban for SSH protection
- [ ] Regular backups configured
- [ ] Update production API credentials

## 🔥 Firewall Configuration

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Check status
sudo ufw status
```

## 📊 Monitoring

```bash
# View application logs
pm2 logs bank-mitro

# Monitor resources
pm2 monit

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 🔄 Updates and Maintenance

### Updating Application

```bash
cd /var/www/bank-mitro

# Pull latest changes (if using Git)
git pull origin main

# Install dependencies
npm install --production

# Run migrations
npm run db:migrate

# Rebuild application
npm run build

# Restart PM2
pm2 restart bank-mitro
```

### Database Backup

```bash
# Create backup
mysqldump -u bank_mitro_user -p bank_mitro > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
mysql -u bank_mitro_user -p bank_mitro < backup_20260209_120000.sql
```

## 🆘 Troubleshooting

### Application won't start

```bash
# Check PM2 logs
pm2 logs bank-mitro --lines 100

# Check environment variables
cat .env

# Test database connection
mysql -u bank_mitro_user -p -h localhost bank_mitro
```

### Nginx errors

```bash
# Test configuration
sudo nginx -t

# Check error logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

### Database connection issues

```bash
# Check MySQL status
sudo systemctl status mysql

# Check MySQL logs
sudo tail -f /var/log/mysql/error.log

# Verify user permissions
mysql -u root -p
SHOW GRANTS FOR 'bank_mitro_user'@'localhost';
```

## 📞 Support

For issues or questions:
- Check documentation in `docs/` folder
- Review API documentation in `EXPORT_API_ROUTES.md`
- Check environment setup in `EXPORT_ENVIRONMENT.md`

## 🎯 Post-Deployment Checklist

- [ ] Application accessible via domain
- [ ] SSL certificate installed and working
- [ ] Super admin login successful
- [ ] Database migrations completed
- [ ] PM2 running and auto-restart enabled
- [ ] Nginx serving application correctly
- [ ] Firewall configured
- [ ] Backups scheduled
- [ ] Monitoring setup
- [ ] Production API credentials configured
- [ ] Test all major features:
  - [ ] User login
  - [ ] AEPS transactions
  - [ ] DMT transfers
  - [ ] BBPS bill payments
  - [ ] Mobile recharge
  - [ ] Commission calculation
  - [ ] Wallet operations

---

**Deployment Date**: February 9, 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
