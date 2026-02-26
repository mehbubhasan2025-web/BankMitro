# Bank Mitro - Production Deployment Guide

**Version**: 1.0.0  
**Date**: February 19, 2026  
**Build Status**: ✅ Production Ready

---

## 📦 Package Contents

This production package contains:

```
production-package/
├── dist/                          # Built application
│   ├── client/                    # Frontend assets
│   ├── bin/                       # API routes
│   └── server.bundle.cjs          # Bundled server
├── deployment/                    # Deployment scripts
│   ├── deploy.sh                  # Automated deployment
│   ├── ecosystem.config.cjs       # PM2 configuration
│   ├── nginx.conf                 # Nginx configuration
│   └── README.md                  # Deployment instructions
├── package.json                   # Dependencies
├── .env.example                   # Environment template
└── PRODUCTION_DEPLOYMENT.md       # This file
```

---

## 🚀 Quick Start (5 Minutes)

### 1. Upload to Server

```bash
# Upload the ZIP file to your server
scp bank-mitro-production.zip user@your-server:/var/www/

# SSH into server
ssh user@your-server

# Extract
cd /var/www/
unzip bank-mitro-production.zip
cd production-package
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit with your credentials
nano .env
```

**Required Variables**:
```env
NODE_ENV=production
APP_URL=https://yourdomain.com
DATABASE_URL=mysql://user:pass@localhost:3306/bankmitro
JWT_SECRET=your-secret-key
EKO_DEVELOPER_KEY=your-eko-key
EKO_SECRET_KEY=your-eko-secret
EKO_INITIATOR_ID=your-initiator-id
```

### 3. Install Dependencies

```bash
# Install production dependencies only
npm install --production
```

### 4. Setup Database

```bash
# Create database
mysql -u root -p
CREATE DATABASE bankmitro;
USE bankmitro;

# Import schema (if you have a SQL dump)
source schema.sql;

# Or run migrations
npm run db:migrate
```

### 5. Start Application

**Option A: Using PM2 (Recommended)**
```bash
# Install PM2 globally
npm install -g pm2

# Start with PM2
cd deployment
pm2 start ecosystem.config.cjs

# Save PM2 configuration
pm2 save
pm2 startup
```

**Option B: Using Node Directly**
```bash
# Start server
node dist/server.bundle.cjs
```

### 6. Configure Nginx (Optional)

```bash
# Copy Nginx config
sudo cp deployment/nginx.conf /etc/nginx/sites-available/bankmitro
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/

# Edit domain name
sudo nano /etc/nginx/sites-available/bankmitro

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🔧 Detailed Setup

### System Requirements

- **OS**: Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- **Node.js**: v18.0.0 or higher
- **MySQL**: 5.7+ or 8.0+
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: Minimum 10GB free space
- **Nginx**: Latest stable version (optional)

### Database Setup

1. **Create Database**:
```sql
CREATE DATABASE bankmitro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bankmitro'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON bankmitro.* TO 'bankmitro'@'localhost';
FLUSH PRIVILEGES;
```

2. **Run Migrations**:
```bash
npm run db:migrate
```

3. **Create Super Admin**:
```bash
npm run create-super-admin
```

Default credentials:
- Email: `superadmin@bankmitro.com`
- Password: `SuperAdmin@123`

**⚠️ IMPORTANT**: Change the password immediately after first login!

### Environment Variables

**Critical Variables**:

| Variable | Description | Example |
|----------|-------------|----------|
| `NODE_ENV` | Environment | `production` |
| `APP_URL` | Your domain | `https://bankmitro.com` |
| `DATABASE_URL` | MySQL connection | `mysql://user:pass@host:3306/db` |
| `JWT_SECRET` | Auth secret | Random 64-char string |
| `EKO_DEVELOPER_KEY` | Eko API key | From Eko dashboard |
| `EKO_SECRET_KEY` | Eko secret | From Eko dashboard |
| `EKO_INITIATOR_ID` | Eko initiator | From Eko dashboard |

**Generate Secure JWT Secret**:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### PM2 Configuration

The `ecosystem.config.cjs` file is pre-configured:

```javascript
module.exports = {
  apps: [{
    name: 'bank-mitro',
    script: './dist/server.bundle.cjs',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

**PM2 Commands**:
```bash
pm2 start ecosystem.config.cjs    # Start
pm2 stop bank-mitro              # Stop
pm2 restart bank-mitro           # Restart
pm2 logs bank-mitro              # View logs
pm2 monit                        # Monitor
pm2 save                         # Save config
pm2 startup                      # Auto-start on boot
```

### Nginx Configuration

The included `nginx.conf` provides:
- Reverse proxy to Node.js
- SSL/TLS support
- Gzip compression
- Static file caching
- Security headers

**Edit the domain**:
```nginx
server_name yourdomain.com www.yourdomain.com;
```

**SSL Setup with Let's Encrypt**:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🔒 Security Checklist

### Before Going Live

- [ ] Change default Super Admin password
- [ ] Set strong JWT_SECRET (64+ characters)
- [ ] Use HTTPS/SSL certificate
- [ ] Configure firewall (UFW/iptables)
- [ ] Disable root SSH login
- [ ] Enable fail2ban
- [ ] Set up database backups
- [ ] Configure log rotation
- [ ] Review Nginx security headers
- [ ] Test all API endpoints
- [ ] Verify Eko API credentials
- [ ] Test payment flows
- [ ] Set up monitoring/alerts

### Firewall Rules

```bash
# Allow SSH, HTTP, HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Database Security

```bash
# Run MySQL secure installation
sudo mysql_secure_installation

# Disable remote root login
# Allow only local connections for app user
```

---

## 📊 Monitoring & Maintenance

### Application Logs

**PM2 Logs**:
```bash
pm2 logs bank-mitro              # Real-time logs
pm2 logs bank-mitro --lines 100  # Last 100 lines
pm2 flush bank-mitro             # Clear logs
```

**Nginx Logs**:
```bash
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Database Backups

**Daily Backup Script**:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u bankmitro -p bankmitro > /backups/bankmitro_$DATE.sql
gzip /backups/bankmitro_$DATE.sql

# Keep only last 7 days
find /backups -name "bankmitro_*.sql.gz" -mtime +7 -delete
```

**Setup Cron**:
```bash
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

### Health Checks

**API Health Endpoint**:
```bash
curl http://localhost:3000/api/health
```

**Expected Response**:
```json
{
  "status": "ok",
  "timestamp": "2026-02-19T10:00:00.000Z"
}
```

---

## 🔄 Updates & Maintenance

### Updating the Application

1. **Backup Current Version**:
```bash
cp -r /var/www/production-package /var/www/production-package.backup
mysqldump -u bankmitro -p bankmitro > /backups/pre-update.sql
```

2. **Upload New Build**:
```bash
scp bank-mitro-production-new.zip user@server:/var/www/
```

3. **Stop Application**:
```bash
pm2 stop bank-mitro
```

4. **Replace Files**:
```bash
cd /var/www
unzip -o bank-mitro-production-new.zip
cd production-package
npm install --production
```

5. **Run Migrations** (if any):
```bash
npm run db:migrate
```

6. **Restart Application**:
```bash
pm2 restart bank-mitro
```

7. **Verify**:
```bash
pm2 logs bank-mitro
curl http://localhost:3000/api/health
```

### Rollback Procedure

If update fails:

```bash
# Stop current version
pm2 stop bank-mitro

# Restore backup
rm -rf /var/www/production-package
mv /var/www/production-package.backup /var/www/production-package

# Restore database
mysql -u bankmitro -p bankmitro < /backups/pre-update.sql

# Restart
cd /var/www/production-package
pm2 restart bank-mitro
```

---

## 🐛 Troubleshooting

### Application Won't Start

**Check logs**:
```bash
pm2 logs bank-mitro --err
```

**Common issues**:
1. **Port already in use**: Change PORT in .env
2. **Database connection failed**: Check DATABASE_URL
3. **Missing dependencies**: Run `npm install --production`
4. **Permission errors**: Check file ownership

### Database Connection Issues

```bash
# Test MySQL connection
mysql -u bankmitro -p -h localhost bankmitro

# Check MySQL is running
sudo systemctl status mysql

# Restart MySQL
sudo systemctl restart mysql
```

### Nginx Issues

```bash
# Test configuration
sudo nginx -t

# Check error logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

### High Memory Usage

```bash
# Check PM2 memory
pm2 monit

# Restart application
pm2 restart bank-mitro

# Reduce PM2 instances
pm2 scale bank-mitro 2  # Use 2 instances instead of max
```

---

## 📞 Support & Documentation

### Key Features

- **Multi-Brand System**: White-label support for multiple brands
- **AEPS Services**: Cash withdrawal, balance enquiry, mini statement
- **DMT**: Domestic money transfer with beneficiary management
- **BBPS**: Bill payment services
- **Recharge**: Mobile and DTH recharge
- **Commission Management**: Flexible commission structure
- **Role-Based Access**: Super Admin, Admin, Distributor, Retailer
- **Wallet System**: Internal wallet with settlements

### Default Credentials

**Super Admin**:
- Email: `superadmin@bankmitro.com`
- Password: `SuperAdmin@123`

**⚠️ Change immediately after first login!**

### API Documentation

API endpoints are available at:
- Health: `GET /api/health`
- Auth: `POST /api/auth/login`
- AEPS: `POST /api/aeps/*`
- DMT: `POST /api/dmt/*`
- BBPS: `POST /api/bbps/*`

### Important URLs

- **Application**: `https://yourdomain.com`
- **Super Admin**: `https://yourdomain.com/super-admin/login`
- **Admin**: `https://yourdomain.com/admin/login`
- **Retailer**: `https://yourdomain.com/login`

---

## ✅ Post-Deployment Checklist

### Immediately After Deployment

- [ ] Application is running (check PM2)
- [ ] Database is connected
- [ ] Health endpoint responds
- [ ] Can access login page
- [ ] Super Admin login works
- [ ] Change default password
- [ ] SSL certificate is active
- [ ] Nginx is serving correctly

### Within 24 Hours

- [ ] Create first admin user
- [ ] Configure brand settings
- [ ] Test AEPS transaction
- [ ] Test DMT transaction
- [ ] Test BBPS payment
- [ ] Verify commission calculation
- [ ] Test wallet operations
- [ ] Setup monitoring alerts
- [ ] Configure backups
- [ ] Document custom settings

### Within 1 Week

- [ ] Monitor error logs
- [ ] Check performance metrics
- [ ] Verify all integrations
- [ ] Test all user roles
- [ ] Review security settings
- [ ] Setup log rotation
- [ ] Create runbook for team
- [ ] Train support staff

---

## 📝 Notes

### Performance Optimization

- PM2 cluster mode uses all CPU cores
- Nginx caches static files for 1 year
- Gzip compression enabled
- Database connection pooling active

### Scaling Considerations

- **Horizontal**: Add more servers behind load balancer
- **Vertical**: Increase server resources (RAM, CPU)
- **Database**: Consider read replicas for high traffic
- **CDN**: Use CDN for static assets

### Backup Strategy

- **Database**: Daily automated backups
- **Files**: Weekly backup of uploads directory
- **Code**: Git repository (separate from production)
- **Retention**: Keep 7 daily, 4 weekly, 12 monthly

---

## 🎯 Success Criteria

Your deployment is successful when:

✅ Application is accessible via HTTPS  
✅ All API endpoints respond correctly  
✅ Database queries execute successfully  
✅ Eko API integration works  
✅ Transactions process correctly  
✅ Commission calculations are accurate  
✅ Wallet operations function properly  
✅ All user roles can login  
✅ Logs are being written  
✅ Backups are running  
✅ Monitoring is active  
✅ SSL certificate is valid  

---

**Deployment Date**: February 19, 2026  
**Version**: 1.0.0  
**Build**: Production  
**Status**: ✅ Ready for Production

**For support or questions, refer to the documentation in the `docs/` directory.**
