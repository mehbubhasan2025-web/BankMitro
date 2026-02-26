# Bank Mitro - VPS Deployment Package

**VPS IP**: `82.112.230.212`  
**Generated**: February 16, 2026  
**Version**: 1.0.0  
**Status**: ✅ VPS Ready

---

## 🎯 What Changed

All deployment configurations have been updated with your VPS IP address `82.112.230.212`.

### Updated Files:

1. **QUICK_START_DEPLOYMENT.md**
   - SSH command: `ssh root@82.112.230.212`
   - SCP commands updated with VPS IP
   - APP_URL: `http://82.112.230.212:3000`

2. **DEPLOYMENT_GUIDE.md**
   - APP_URL: `http://82.112.230.212:3000`

3. **DEPLOYMENT_READY.md**
   - Access URL: `http://82.112.230.212:3000`
   - APP_URL: `http://82.112.230.212:3000`

4. **DEPLOYMENT_PACKAGE_SUMMARY.md**
   - APP_URL: `http://82.112.230.212:3000`

5. **DEPLOYMENT_PACKAGE.md**
   - APP_URL: `http://82.112.230.212:3000`

6. **deployment/.env.example**
   - APP_URL: `http://82.112.230.212:3000`
   - DATABASE_URL updated with correct user

7. **deployment/ecosystem.config.cjs**
   - Host: `82.112.230.212`

---

## 📦 Download Links

### Option 1: Direct Download
**URL**: `https://a7oe12i1t4.preview.c24.airoapp.ai/bank-mitro-vps-deployment.tar.gz`

### Option 2: Download Page
**URL**: `https://a7oe12i1t4.preview.c24.airoapp.ai/download`

### Package Details:
- **File Name**: `bank-mitro-vps-deployment.tar.gz`
- **File Size**: 5.3 MB
- **Format**: TAR.GZ (compressed)
- **VPS IP**: Pre-configured for `82.112.230.212`

---

## 🚀 Quick Deployment to Your VPS

### Step 1: Download Package

```bash
# On your local machine
wget https://a7oe12i1t4.preview.c24.airoapp.ai/bank-mitro-vps-deployment.tar.gz
```

### Step 2: Upload to VPS

```bash
# Upload to VPS
scp bank-mitro-vps-deployment.tar.gz root@82.112.230.212:/root/
```

### Step 3: SSH into VPS

```bash
ssh root@82.112.230.212
```

### Step 4: Extract Package

```bash
# Create directory
mkdir -p /var/www/bank-mitro
cd /var/www/bank-mitro

# Extract
tar -xzf /root/bank-mitro-vps-deployment.tar.gz
```

### Step 5: Install Dependencies

```bash
# Install Node.js 18+ if not already installed
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs

# Install dependencies
npm install --production
```

### Step 6: Setup Database

```bash
# Install MySQL if not already installed
apt install -y mysql-server

# Login to MySQL
mysql

# Create database and user
CREATE DATABASE bank_mitro;
CREATE USER 'bank_mitro_user'@'localhost' IDENTIFIED BY 'YourSecurePassword123!';
GRANT ALL PRIVILEGES ON bank_mitro.* TO 'bank_mitro_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 7: Configure Environment

```bash
# Copy environment template
cp deployment/.env.example .env

# Edit .env file
nano .env
```

**Update these values in .env:**
```bash
DB_PASSWORD=YourSecurePassword123!  # Match MySQL password
JWT_SECRET=your_super_secret_jwt_key_min_32_chars  # Generate strong secret
EKO_DEVELOPER_KEY=your_production_key  # Your Eko credentials
EKO_SECRET_KEY=your_production_secret
EKO_INITIATOR_ID=your_initiator_id
RECHARGEDADDY_API_KEY=your_api_key  # Your RechargeDaddy credentials
RECHARGEDADDY_MEMBER_ID=your_member_id
```

**Note**: APP_URL is already set to `http://82.112.230.212:3000`

### Step 8: Run Migrations

```bash
# Run database migrations
npm run db:migrate

# Create super admin
npm run create-super-admin
# Enter username and password when prompted
```

### Step 9: Start Application

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start deployment/ecosystem.config.cjs

# Save PM2 config
pm2 save

# Enable PM2 on boot
pm2 startup
# Run the command it outputs
```

### Step 10: Configure Firewall

```bash
# Enable firewall
ufw enable

# Allow necessary ports
ufw allow 22/tcp   # SSH
ufw allow 3000/tcp # Application
ufw allow 80/tcp   # HTTP (if using Nginx)
ufw allow 443/tcp  # HTTPS (if using SSL)

# Check status
ufw status
```

### Step 11: Access Application

**Open in browser**: `http://82.112.230.212:3000`

Login with the super admin credentials you created in Step 8.

---

## ✅ Verification Checklist

- [ ] Package downloaded successfully
- [ ] Uploaded to VPS at `82.112.230.212`
- [ ] Extracted to `/var/www/bank-mitro`
- [ ] Dependencies installed (`npm install`)
- [ ] MySQL database created
- [ ] Environment variables configured (`.env`)
- [ ] Database migrations completed
- [ ] Super admin account created
- [ ] PM2 process running
- [ ] Firewall configured
- [ ] Application accessible at `http://82.112.230.212:3000`
- [ ] Super admin can login
- [ ] Dashboard displays correctly

---

## 🔧 Optional: Setup Nginx (Recommended)

For better performance and security, setup Nginx as reverse proxy:

```bash
# Install Nginx
apt install -y nginx

# Copy Nginx config
cp deployment/nginx.conf /etc/nginx/sites-available/bank-mitro

# Edit config (already has correct proxy_pass to localhost:3000)
nano /etc/nginx/sites-available/bank-mitro

# Enable site
ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/

# Test and reload
nginx -t
systemctl reload nginx
```

After Nginx setup, access via: `http://82.112.230.212` (port 80)

---

## 🔐 Optional: Setup Domain & SSL

If you have a domain name:

1. **Point domain to VPS**:
   - Add A record: `yourdomain.com` → `82.112.230.212`
   - Add A record: `www.yourdomain.com` → `82.112.230.212`

2. **Update .env**:
   ```bash
   APP_URL=https://yourdomain.com
   ```

3. **Install SSL**:
   ```bash
   apt install -y certbot python3-certbot-nginx
   certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

---

## 📊 Monitoring

```bash
# View application logs
pm2 logs bank-mitro

# Monitor resources
pm2 monit

# Check status
pm2 status

# Restart if needed
pm2 restart bank-mitro
```

---

## 🆘 Troubleshooting

### Application won't start

```bash
# Check PM2 logs
pm2 logs bank-mitro --lines 50

# Check environment
cat .env

# Test database connection
mysql -u bank_mitro_user -p bank_mitro
```

### Can't access from browser

```bash
# Check if PM2 is running
pm2 status

# Check if port is listening
netstat -tulpn | grep 3000

# Check firewall
ufw status

# Try accessing locally
curl http://localhost:3000
```

### Database connection errors

```bash
# Check MySQL is running
systemctl status mysql

# Verify database exists
mysql -u bank_mitro_user -p
SHOW DATABASES;
USE bank_mitro;
SHOW TABLES;
```

---

## 📝 What's Included

- ✅ Complete source code (500+ files)
- ✅ Database migrations (13 files)
- ✅ 131 documentation files
- ✅ Deployment configurations (Nginx, PM2)
- ✅ Automated deployment scripts
- ✅ 113 API endpoints
- ✅ 40+ UI components
- ✅ 50+ application pages
- ✅ **Pre-configured for VPS IP: 82.112.230.212**

---

## 🎯 Key Features

### Financial Services
- ✅ AEPS (Cash withdrawal, balance enquiry, mini statement)
- ✅ DMT (Domestic money transfer)
- ✅ BBPS (Bill payments)
- ✅ Mobile/DTH Recharge
- ✅ Government Services (PAN card)
- ✅ CMS (Cash management)

### Business Management
- ✅ Multi-tenant white-label system
- ✅ 4-tier user hierarchy
- ✅ Commission management
- ✅ Wallet system
- ✅ Custom domains
- ✅ SSL management

### Technical Features
- ✅ PWA support
- ✅ Android APK build
- ✅ Receipt generation
- ✅ Real-time updates
- ✅ Responsive design
- ✅ Role-based access

---

## 📞 Support

### Documentation
- **Quick Start**: `QUICK_START_DEPLOYMENT.md`
- **Full Guide**: `DEPLOYMENT_GUIDE.md`
- **Package Summary**: `DEPLOYMENT_PACKAGE_SUMMARY.md`
- **API Reference**: `EXPORT_API_ROUTES.md`
- **Environment Variables**: `EXPORT_ENVIRONMENT.md`
- **Feature Docs**: `docs/` folder (127 files)

---

## ✅ Success!

Your Bank Mitro application is now configured for your VPS at `82.112.230.212`.

**Next Steps**:
1. Download the package
2. Upload to VPS
3. Follow the 11-step deployment guide above
4. Access at `http://82.112.230.212:3000`
5. Login with super admin credentials
6. Start processing transactions!

---

**Package Generated**: February 16, 2026  
**VPS IP**: 82.112.230.212  
**Version**: 1.0.0  
**Status**: ✅ Ready to Deploy
