# Bank Mitro - Quick Start Deployment

⏱️ **Estimated Time**: 15-30 minutes

---

## 🚀 Fastest Way to Deploy

### Step 1: Prepare Your Server (5 minutes)

```bash
# SSH into your server
ssh root@82.112.230.212

# Update system
apt update && apt upgrade -y

# Install required software
apt install -y nodejs npm mysql-server nginx
npm install -g pm2
```

### Step 2: Setup Database (3 minutes)

```bash
# Login to MySQL
mysql

# Run these commands:
CREATE DATABASE bank_mitro;
CREATE USER 'bank_mitro_user'@'localhost' IDENTIFIED BY 'YourSecurePassword123!';
GRANT ALL PRIVILEGES ON bank_mitro.* TO 'bank_mitro_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 3: Upload Application (2 minutes)

```bash
# On your local machine, upload the files
scp -r dist/ root@82.112.230.212:/var/www/bank-mitro/
scp -r node_modules/ root@82.112.230.212:/var/www/bank-mitro/
scp package.json root@82.112.230.212:/var/www/bank-mitro/
scp deployment/ecosystem.config.cjs root@82.112.230.212:/var/www/bank-mitro/
```

### Step 4: Configure Environment (3 minutes)

```bash
# On server
cd /var/www/bank-mitro

# Create .env file
cat > .env << 'EOF'
DB_HOST=localhost
DB_PORT=3306
DB_USER=bank_mitro_user
DB_PASSWORD=YourSecurePassword123!
DB_NAME=bank_mitro

NODE_ENV=production
APP_URL=http://82.112.230.212:3000
PORT=3000

JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long
JWT_EXPIRES_IN=7d

EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici/v1
EKO_DEVELOPER_KEY=your_eko_developer_key
EKO_SECRET_KEY=your_eko_secret_key
EKO_INITIATOR_ID=your_eko_initiator_id

RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=your_rechargedaddy_api_key
RECHARGEDADDY_MEMBER_ID=your_rechargedaddy_member_id
EOF

chmod 600 .env
```

### Step 5: Run Migrations & Create Admin (5 minutes)

```bash
# Install dependencies (if needed)
npm install --production

# Run database migrations
npm run db:migrate

# Create super admin
npm run create-super-admin
# Enter username, password when prompted
```

### Step 6: Start Application (2 minutes)

```bash
# Start with PM2
pm2 start ecosystem.config.cjs

# Save PM2 config
pm2 save

# Enable PM2 on boot
pm2 startup
# Run the command it outputs

# Check status
pm2 status
```

### Step 7: Access Application (1 minute)

```bash
# Open in browser
http://82.112.230.212:3000

# Login with super admin credentials you created
```

---

## ✅ Verification Checklist

- [ ] Application loads in browser
- [ ] Super admin can login
- [ ] Dashboard displays correctly
- [ ] No errors in PM2 logs: `pm2 logs bank-mitro`

---

## 🔧 Optional: Setup Domain & SSL (10 minutes)

### Configure Nginx

```bash
# Copy nginx config
cp deployment/nginx.conf /etc/nginx/sites-available/bank-mitro

# Edit with your domain
nano /etc/nginx/sites-available/bank-mitro
# Replace 'yourdomain.com' with your actual domain

# Enable site
ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/

# Test and reload
nginx -t
systemctl reload nginx
```

### Install SSL Certificate

```bash
# Install certbot
apt install -y certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d yourdomain.com

# Follow prompts
```

---

## 🔥 Firewall (Optional but Recommended)

```bash
# Enable firewall
ufw enable

# Allow necessary ports
ufw allow 22/tcp   # SSH
ufw allow 80/tcp   # HTTP
ufw allow 443/tcp  # HTTPS

# Check status
ufw status
```

---

## 📊 Monitoring

```bash
# View logs
pm2 logs bank-mitro

# Monitor resources
pm2 monit

# Check application status
pm2 status
```

---

## 🆘 Troubleshooting

### Application won't start

```bash
# Check logs
pm2 logs bank-mitro --lines 50

# Check environment
cat .env

# Test database connection
mysql -u bank_mitro_user -p bank_mitro
```

### Can't access application

```bash
# Check if PM2 is running
pm2 status

# Check port is listening
netstat -tulpn | grep 3000

# Check firewall
ufw status
```

### Database errors

```bash
# Check MySQL is running
systemctl status mysql

# Check database exists
mysql -u bank_mitro_user -p
SHOW DATABASES;
USE bank_mitro;
SHOW TABLES;
```

---

## 📝 Next Steps

1. **Change Default Credentials**: Login and change super admin password
2. **Configure API Keys**: Update Eko and RechargeDaddy credentials
3. **Create Users**: Add admins, distributors, retailers
4. **Test Transactions**: Try AEPS, DMT, BBPS, Recharge
5. **Setup Backups**: Schedule regular database backups
6. **Monitor Logs**: Check PM2 logs regularly

---

## 📦 What You Get

- ✅ **Financial Services**: AEPS, DMT, BBPS, Recharge, Government Services
- ✅ **Multi-tenant System**: White-label brand support
- ✅ **User Management**: 4-tier hierarchy (Super Admin → Admin → Distributor → Retailer)
- ✅ **Commission System**: Multi-level, operator-wise commission
- ✅ **Wallet System**: Digital wallet with transaction history
- ✅ **Receipt Generation**: Transaction receipts with download
- ✅ **PWA Support**: Progressive Web App capabilities
- ✅ **Android APK**: Build Android app from web app

---

## 📞 Need Help?

Check these documents:
- **Full Guide**: `DEPLOYMENT_GUIDE.md`
- **Package Summary**: `DEPLOYMENT_PACKAGE_SUMMARY.md`
- **API Reference**: `EXPORT_API_ROUTES.md`
- **Environment Variables**: `EXPORT_ENVIRONMENT.md`
- **Feature Docs**: `docs/` folder (127 files)

---

**You're all set! 🎉**

Your Bank Mitro application is now running in production.
