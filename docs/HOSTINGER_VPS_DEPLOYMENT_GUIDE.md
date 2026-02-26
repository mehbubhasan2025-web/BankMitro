# 🚀 Hostinger VPS Deployment Guide - Bank Mitro

**VPS Provider**: Hostinger  
**RAM**: 8GB  
**VPS IP**: 82.112.230.212  
**Deployment Time**: 30-45 minutes  
**Difficulty**: Beginner-Friendly

---

## 📋 Prerequisites

### What You Need:
1. ✅ Hostinger VPS (8GB RAM) - Already have
2. ✅ VPS IP Address: `82.112.230.212`
3. ✅ Root SSH access to VPS
4. ✅ Production package downloaded
5. ⚠️ Eko API production credentials (for AEPS/DMT)
6. ⚠️ RechargeDaddy API credentials (for recharge/BBPS)

### On Your Local Computer:
- Terminal/Command Prompt
- SSH client (built-in on Mac/Linux, use PuTTY on Windows)
- Internet connection

---

## 🎯 Step-by-Step Deployment

### STEP 1: Access Your Hostinger VPS Panel

1. **Login to Hostinger**
   - Go to: https://hpanel.hostinger.com/
   - Login with your Hostinger account

2. **Navigate to VPS**
   - Click on "VPS" in the left sidebar
   - Select your VPS (8GB RAM)

3. **Get SSH Access Details**
   - Click on "SSH Access" or "Server Details"
   - Note down:
     - **IP Address**: 82.112.230.212
     - **SSH Port**: Usually 22
     - **Username**: Usually `root`
     - **Password**: Your root password (or reset if needed)

---

### STEP 2: Connect to VPS via SSH

#### On Mac/Linux:
```bash
# Open Terminal and connect
ssh root@82.112.230.212

# Enter password when prompted
# Type 'yes' if asked about fingerprint
```

#### On Windows:
**Option A: Using PowerShell (Windows 10/11)**
```powershell
# Open PowerShell and connect
ssh root@82.112.230.212
```

**Option B: Using PuTTY**
1. Download PuTTY: https://www.putty.org/
2. Open PuTTY
3. Enter Host Name: `82.112.230.212`
4. Port: `22`
5. Click "Open"
6. Login as: `root`
7. Enter password

**✅ Success**: You should see a command prompt like `root@vps-xxxxx:~#`

---

### STEP 3: Update System Packages

```bash
# Update package list
apt update

# Upgrade installed packages (this may take 5-10 minutes)
apt upgrade -y

# Install essential tools
apt install -y curl wget git unzip software-properties-common
```

**⏱️ Time**: 5-10 minutes

---

### STEP 4: Install Node.js 18.x

```bash
# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -

# Install Node.js
apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version   # Should show 9.x.x or higher
```

**✅ Expected Output**:
```
v18.19.0
9.2.0
```

**⏱️ Time**: 2-3 minutes

---

### STEP 5: Install MySQL Database

```bash
# Install MySQL Server
apt install -y mysql-server

# Start MySQL service
systemctl start mysql
systemctl enable mysql

# Check MySQL is running
systemctl status mysql
# Press 'q' to exit status view
```

**✅ Success**: Should show "active (running)" in green

**⏱️ Time**: 3-5 minutes

---

### STEP 6: Secure MySQL Installation

```bash
# Run MySQL secure installation
mysql_secure_installation
```

**Follow the prompts**:
1. **VALIDATE PASSWORD COMPONENT**: Press `N` (No) for simplicity
2. **Set root password**: Enter a strong password (e.g., `BankMitro@2026!`)
3. **Re-enter password**: Confirm password
4. **Remove anonymous users**: Press `Y` (Yes)
5. **Disallow root login remotely**: Press `Y` (Yes)
6. **Remove test database**: Press `Y` (Yes)
7. **Reload privilege tables**: Press `Y` (Yes)

**⚠️ IMPORTANT**: Remember this MySQL root password!

**⏱️ Time**: 2 minutes

---

### STEP 7: Create Database and User

```bash
# Login to MySQL
mysql -u root -p
# Enter the password you just set
```

You should see: `mysql>`

```sql
-- Create database
CREATE DATABASE bank_mitro;

-- Create user with password
CREATE USER 'bank_mitro_user'@'localhost' IDENTIFIED BY 'BankMitro@DB2026!';

-- Grant all privileges
GRANT ALL PRIVILEGES ON bank_mitro.* TO 'bank_mitro_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify database created
SHOW DATABASES;

-- Exit MySQL
EXIT;
```

**✅ Success**: You should see `bank_mitro` in the database list

**⏱️ Time**: 2 minutes

---

### STEP 8: Download Production Package

```bash
# Create application directory
mkdir -p /var/www/bank-mitro
cd /var/www/bank-mitro

# Download production package
wget https://a7oe12i1t4.preview.c24.airoapp.ai/bank-mitro-production-vps.tar.gz

# Verify download
ls -lh bank-mitro-production-vps.tar.gz
# Should show ~20MB file
```

**✅ Success**: File downloaded successfully

**⏱️ Time**: 1-2 minutes (depends on internet speed)

---

### STEP 9: Extract Package

```bash
# Extract the package
tar -xzf bank-mitro-production-vps.tar.gz

# Verify extraction
ls -la
# You should see: src/, dist/, package.json, deployment/, etc.

# Remove the archive to save space
rm bank-mitro-production-vps.tar.gz
```

**✅ Success**: All files extracted

**⏱️ Time**: 30 seconds

---

### STEP 10: Install Application Dependencies

```bash
# Install production dependencies only
npm install --production

# This will take 5-10 minutes
# You'll see a progress bar installing packages
```

**⚠️ Note**: Ignore any warnings about peer dependencies or deprecated packages

**✅ Success**: `node_modules/` folder created with all dependencies

**⏱️ Time**: 5-10 minutes

---

### STEP 11: Configure Environment Variables

```bash
# Copy environment template
cp deployment/.env.example .env

# Edit environment file
nano .env
```

**Edit the following values** (use arrow keys to navigate, edit text):

```bash
# ============================================
# DATABASE CONFIGURATION
# ============================================
DB_HOST=localhost
DB_PORT=3306
DB_USER=bank_mitro_user
DB_PASSWORD=BankMitro@DB2026!  # Password you set in Step 7
DB_NAME=bank_mitro

# ============================================
# APPLICATION CONFIGURATION
# ============================================
NODE_ENV=production
APP_URL=http://82.112.230.212:3000
PORT=3000

# ============================================
# JWT CONFIGURATION
# ============================================
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long_12345
JWT_EXPIRES_IN=7d

# ============================================
# EKO API (PRODUCTION CREDENTIALS)
# ============================================
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici/v1
EKO_DEVELOPER_KEY=your_production_developer_key_here
EKO_SECRET_KEY=your_production_secret_key_here
EKO_INITIATOR_ID=your_production_initiator_id_here

# ============================================
# RECHARGEDADDY API
# ============================================
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=your_rechargedaddy_api_key_here
RECHARGEDADDY_MEMBER_ID=your_rechargedaddy_member_id_here
```

**Save and Exit**:
- Press `Ctrl + X`
- Press `Y` to confirm
- Press `Enter` to save

**⚠️ IMPORTANT**: 
- Replace `your_production_developer_key_here` with actual Eko credentials
- Replace `your_rechargedaddy_api_key_here` with actual RechargeDaddy credentials
- Keep `JWT_SECRET` long and random (minimum 32 characters)

**⏱️ Time**: 3-5 minutes

---

### STEP 12: Run Database Migrations

```bash
# Run migrations to create all tables
npm run db:migrate
```

**✅ Success**: You should see:
```
Migrations applied successfully!
✓ 0000_quick_bucky.sql
✓ 0001_brave_goliath.sql
✓ 0002_spicy_callisto.sql
... (13 migrations total)
```

**⏱️ Time**: 1 minute

---

### STEP 13: Create Super Admin Account

```bash
# Run super admin creation script
npm run create-super-admin
```

**Follow the prompts**:
```
Enter super admin username: admin
Enter super admin password: Admin@123456
Confirm password: Admin@123456
```

**✅ Success**: "Super admin created successfully!"

**⚠️ IMPORTANT**: Remember these credentials - you'll need them to login!

**⏱️ Time**: 1 minute

---

### STEP 14: Install PM2 Process Manager

```bash
# Install PM2 globally
npm install -g pm2

# Verify installation
pm2 --version
```

**✅ Success**: Should show PM2 version (e.g., 5.3.0)

**⏱️ Time**: 1 minute

---

### STEP 15: Start Application with PM2

```bash
# Start the application
pm2 start dist/server.bundle.cjs --name bank-mitro

# Check status
pm2 status

# View logs (optional)
pm2 logs bank-mitro --lines 20
```

**✅ Success**: Status should show "online" in green

```
┌─────┬──────────────┬─────────┬─────────┬──────────┐
│ id  │ name         │ status  │ cpu     │ memory   │
├─────┼──────────────┼─────────┼─────────┼──────────┤
│ 0   │ bank-mitro   │ online  │ 0%      │ 45.2mb   │
└─────┴──────────────┴─────────┴─────────┴──────────┘
```

**⏱️ Time**: 1 minute

---

### STEP 16: Save PM2 Configuration

```bash
# Save PM2 process list
pm2 save

# Setup PM2 to start on system boot
pm2 startup

# Copy and run the command it outputs
# It will look like:
# sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u root --hp /root

# Paste and run that command
```

**✅ Success**: PM2 will now auto-start on server reboot

**⏱️ Time**: 1 minute

---

### STEP 17: Configure Firewall

```bash
# Check if UFW is installed
ufw status

# If not installed, install it
apt install -y ufw

# Allow SSH (IMPORTANT - do this first!)
ufw allow 22/tcp

# Allow application port
ufw allow 3000/tcp

# Allow HTTP and HTTPS (for future use)
ufw allow 80/tcp
ufw allow 443/tcp

# Enable firewall
ufw enable
# Press 'y' to confirm

# Check firewall status
ufw status
```

**✅ Success**: Should show:
```
Status: active

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW       Anywhere
3000/tcp                   ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                    ALLOW       Anywhere
```

**⏱️ Time**: 2 minutes

---

### STEP 18: Test Application

#### Test from VPS (Internal)
```bash
# Test if application is responding
curl http://localhost:3000

# Should return HTML content
```

#### Test from Browser (External)

**Open your web browser and go to**:
```
http://82.112.230.212:3000
```

**✅ Success**: You should see the Bank Mitro login page!

**⏱️ Time**: 1 minute

---

### STEP 19: Login as Super Admin

1. **Open**: `http://82.112.230.212:3000/login`
2. **Enter credentials**:
   - Username: `admin` (or what you set in Step 13)
   - Password: `Admin@123456` (or what you set in Step 13)
3. **Click**: "Sign In"

**✅ Success**: You should see the Super Admin Dashboard!

**⏱️ Time**: 1 minute

---

## 🎉 Deployment Complete!

Your Bank Mitro application is now live on Hostinger VPS!

### 📊 Deployment Summary

- **VPS**: Hostinger 8GB RAM
- **IP Address**: 82.112.230.212
- **Application URL**: http://82.112.230.212:3000
- **Database**: MySQL (bank_mitro)
- **Process Manager**: PM2 (auto-restart enabled)
- **Firewall**: UFW (configured)
- **Status**: ✅ Production Ready

---

## 🔧 Post-Deployment Tasks

### 1. Create Your First Brand

1. Login as Super Admin
2. Go to **Super Admin** → **Brands**
3. Click **"Add Brand"**
4. Fill in:
   - Brand Name: Your company name
   - Domain: Your domain (optional)
   - Logo: Upload logo
   - Primary Color: Choose brand color
5. Click **"Create Brand"**

### 2. Configure Eko API Credentials

1. Go to **Super Admin** → **Eko Configuration**
2. Select your brand
3. Enter production credentials:
   - Developer Key
   - Secret Key
   - Initiator ID
4. Click **"Test Connection"**
5. Click **"Save Configuration"**

### 3. Create Admin User

1. Go to **Super Admin** → **Admins**
2. Click **"Add Admin"**
3. Fill in details:
   - Name
   - Email
   - Mobile
   - Password
   - Select Brand
4. Click **"Create Admin"**

### 4. Setup Commission Slabs

1. Go to **Super Admin** → **Commission Slabs**
2. Create commission rates for:
   - AEPS (withdrawal, balance, mini statement)
   - DMT (money transfer)
   - BBPS (bill payments)
   - Recharge (mobile, DTH)
3. Assign to user roles (Retailer, Distributor, Master)

---

## 🛠️ Useful Commands

### Application Management

```bash
# View application status
pm2 status

# View logs (real-time)
pm2 logs bank-mitro

# View last 50 log lines
pm2 logs bank-mitro --lines 50

# Restart application
pm2 restart bank-mitro

# Stop application
pm2 stop bank-mitro

# Start application
pm2 start bank-mitro

# Delete from PM2
pm2 delete bank-mitro
```

### Database Management

```bash
# Login to MySQL
mysql -u bank_mitro_user -p bank_mitro

# Show all tables
SHOW TABLES;

# Check users table
SELECT * FROM users;

# Exit MySQL
EXIT;
```

### System Monitoring

```bash
# Check disk space
df -h

# Check memory usage
free -h

# Check CPU usage
top
# Press 'q' to exit

# Check running processes
pm2 monit
```

---

## 🚨 Troubleshooting

### Issue 1: Can't Access Application from Browser

**Check if application is running**:
```bash
pm2 status
# Should show "online"
```

**Check if port is listening**:
```bash
netstat -tulpn | grep 3000
# Should show LISTEN on port 3000
```

**Check firewall**:
```bash
ufw status
# Should show 3000/tcp ALLOW
```

**Check from VPS**:
```bash
curl http://localhost:3000
# Should return HTML
```

**Solution**: If not working, restart application:
```bash
pm2 restart bank-mitro
pm2 logs bank-mitro --lines 50
```

---

### Issue 2: Database Connection Error

**Check MySQL is running**:
```bash
systemctl status mysql
# Should show "active (running)"
```

**Test database connection**:
```bash
mysql -u bank_mitro_user -p bank_mitro
# Enter password: BankMitro@DB2026!
```

**Check .env file**:
```bash
cat .env | grep DB_
# Verify credentials match
```

**Solution**: Restart MySQL:
```bash
systemctl restart mysql
pm2 restart bank-mitro
```

---

### Issue 3: Application Crashes

**View error logs**:
```bash
pm2 logs bank-mitro --lines 100 --err
```

**Common errors**:

1. **Port already in use**:
   ```bash
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   pm2 restart bank-mitro
   ```

2. **Out of memory**:
   ```bash
   # Check memory
   free -h
   # Restart application
   pm2 restart bank-mitro
   ```

3. **Missing environment variables**:
   ```bash
   # Check .env file
   cat .env
   # Ensure all required variables are set
   ```

---

## 🔐 Security Recommendations

### 1. Change Default Passwords

```bash
# Change MySQL root password
mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY 'NewStrongPassword123!';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Setup SSH Key Authentication

```bash
# On your local machine, generate SSH key
ssh-keygen -t rsa -b 4096

# Copy public key to VPS
ssh-copy-id root@82.112.230.212

# Test SSH key login
ssh root@82.112.230.212
# Should login without password
```

### 3. Setup Automatic Backups

```bash
# Create backup script
nano /root/backup-bank-mitro.sh
```

**Add this content**:
```bash
#!/bin/bash
BACKUP_DIR="/root/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u bank_mitro_user -pBankMitro@DB2026! bank_mitro > $BACKUP_DIR/db_$DATE.sql

# Backup application files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /var/www/bank-mitro --exclude=node_modules

# Keep only last 7 days of backups
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
```

**Make executable and schedule**:
```bash
# Make executable
chmod +x /root/backup-bank-mitro.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add this line:
0 2 * * * /root/backup-bank-mitro.sh >> /var/log/backup.log 2>&1
```

---

## 📈 Performance Optimization

### 1. Install Nginx (Recommended)

```bash
# Install Nginx
apt install -y nginx

# Copy Nginx config
cp /var/www/bank-mitro/deployment/nginx.conf /etc/nginx/sites-available/bank-mitro

# Edit config
nano /etc/nginx/sites-available/bank-mitro

# Change server_name to your IP
server_name 82.112.230.212;

# Enable site
ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/

# Remove default site
rm /etc/nginx/sites-enabled/default

# Test config
nginx -t

# Restart Nginx
systemctl restart nginx
```

**After Nginx setup**: Access via `http://82.112.230.212` (port 80)

### 2. Enable PM2 Cluster Mode

```bash
# Stop current instance
pm2 delete bank-mitro

# Start in cluster mode (4 instances for 8GB RAM)
pm2 start dist/server.bundle.cjs --name bank-mitro -i 4

# Save config
pm2 save
```

---

## ✅ Deployment Checklist

### Pre-Deployment
- [x] Hostinger VPS (8GB RAM) ready
- [x] VPS IP: 82.112.230.212
- [x] SSH access configured
- [x] Production package downloaded

### System Setup
- [ ] Connected to VPS via SSH
- [ ] System packages updated
- [ ] Node.js 18.x installed
- [ ] MySQL installed and secured
- [ ] Database and user created

### Application Setup
- [ ] Production package downloaded to VPS
- [ ] Package extracted
- [ ] Dependencies installed
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Super admin account created

### Process Management
- [ ] PM2 installed
- [ ] Application started with PM2
- [ ] PM2 configuration saved
- [ ] PM2 startup enabled

### Security
- [ ] Firewall configured
- [ ] Ports opened (22, 3000, 80, 443)
- [ ] Application accessible from browser
- [ ] Super admin login working

---

**Deployment Guide Version**: 1.0  
**Last Updated**: February 16, 2026  
**VPS Provider**: Hostinger  
**VPS IP**: 82.112.230.212  
**Status**: ✅ Production Ready

---

## 🎉 Congratulations!

You've successfully deployed Bank Mitro on your Hostinger VPS!

**Application URL**: http://82.112.230.212:3000

Happy Banking! 🏦💰
