# Bank Mitro - Production Quick Start Guide

**Last Updated**: January 29, 2026  
**Build Status**: ✅ Ready for Production  
**Estimated Setup Time**: 30-60 minutes

---

## Prerequisites

- ✅ Ubuntu/Debian server (2GB RAM minimum)
- ✅ Domain name registered
- ✅ Root/sudo access
- ✅ Ports 80, 443, 3306 available

---

## Step 1: Server Setup (10 minutes)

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

# Verify
node --version  # Should be v20.x
```

---

## Step 2: Database Setup (5 minutes)

```bash
# Secure MySQL
sudo mysql_secure_installation
# Answer: Y to all questions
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

---

## Step 3: Deploy Application (10 minutes)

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

**Copy this into .env** (replace values):
```bash
APP_URL=https://yourdomain.com
NODE_ENV=production
PORT=3000

DATABASE_URL=mysql://bankmitro:YOUR_STRONG_PASSWORD@localhost:3306/bankmitro

JWT_SECRET=GENERATE_256_BIT_SECRET_HERE
JWT_EXPIRES_IN=24h

EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=YOUR_EKO_KEY
EKO_SECRET_KEY=YOUR_EKO_SECRET
EKO_INITIATOR_ID=YOUR_INITIATOR_ID

RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=YOUR_API_KEY
RECHARGEDADDY_MEMBER_ID=YOUR_MEMBER_ID
```

**Generate JWT Secret**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

```bash
# Run migrations
npm run db:migrate

# Build application
npm run build

# Start with PM2
pm2 start dist/server.bundle.cjs --name bankmitro
pm2 save
pm2 startup  # Run the command it outputs
```

---

## Step 4: Configure Nginx (5 minutes)

```bash
# Create config
sudo nano /etc/nginx/sites-available/bankmitro
```

**Paste this** (replace yourdomain.com):
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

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
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## Step 5: Setup SSL (5 minutes)

```bash
# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts:
# 1. Enter email
# 2. Agree to Terms
# 3. Choose: Redirect HTTP to HTTPS (option 2)

# Test auto-renewal
sudo certbot renew --dry-run
```

---

## Step 6: Configure Firewall (2 minutes)

```bash
sudo apt install ufw
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

---

## Step 7: DNS Configuration (5 minutes)

**At your domain registrar**, add these DNS records:

### A Records
```
Type: A
Name: @
Value: YOUR_SERVER_IP
TTL: 3600

Type: A
Name: www
Value: YOUR_SERVER_IP
TTL: 3600
```

**Wait 5-30 minutes for DNS propagation**

**Check DNS**:
```bash
dig yourdomain.com +short
# Should show your server IP
```

---

## Step 8: Verify Installation (5 minutes)

```bash
# Check all services
sudo systemctl status nginx
sudo systemctl status mysql
pm2 status

# Test HTTPS
curl -I https://yourdomain.com

# Check SSL certificate
sudo certbot certificates
```

**Visit in browser**: `https://yourdomain.com`

---

## Step 9: Super Admin Login

**URL**: `https://yourdomain.com/super-admin/login`

**Credentials**:
- Email: `superadmin@bankmitro.com`
- Password: `SuperAdmin@123`

**⚠️ IMPORTANT**: Change password immediately after first login!

---

## Step 10: Create First Brand (5 minutes)

1. Login as Super Admin
2. Go to **Brand Management**
3. Click **Create Brand**
4. Fill in:
   - Business Name: Your Company Name
   - Primary Color: #3B82F6 (or your choice)
   - Secondary Color: #F59E0B (or your choice)
   - Contact Email: admin@yourdomain.com
   - Contact Phone: Your phone
5. Click **Create**
6. **Note the auto-generated admin credentials!**

---

## Post-Installation Checklist

### Security
- [ ] Changed Super Admin password
- [ ] Noted brand admin credentials
- [ ] Firewall enabled
- [ ] SSL certificate installed
- [ ] HTTPS redirect working

### Services
- [ ] Tested AEPS merchant onboarding
- [ ] Tested DMT beneficiary addition
- [ ] Tested BBPS bill fetch
- [ ] Tested mobile recharge

### Monitoring
- [ ] PM2 startup script configured
- [ ] SSL auto-renewal tested
- [ ] Backup script created (optional)

---

## Common Commands

### Application Management
```bash
# View logs
pm2 logs bankmitro

# Restart app
pm2 restart bankmitro

# Monitor
pm2 monit

# Stop app
pm2 stop bankmitro
```

### Nginx Management
```bash
# Test config
sudo nginx -t

# Reload
sudo systemctl reload nginx

# View logs
sudo tail -f /var/log/nginx/error.log
```

### SSL Management
```bash
# List certificates
sudo certbot certificates

# Renew manually
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run
```

### Database Management
```bash
# Backup database
mysqldump -u bankmitro -p bankmitro > backup.sql

# Restore database
mysql -u bankmitro -p bankmitro < backup.sql
```

---

## Troubleshooting

### Issue: Can't access website

**Check DNS**:
```bash
dig yourdomain.com +short
```

**Check Nginx**:
```bash
sudo systemctl status nginx
sudo nginx -t
```

**Check application**:
```bash
pm2 status
pm2 logs bankmitro --lines 50
```

### Issue: SSL not working

**Check certificate**:
```bash
sudo certbot certificates
```

**Check Nginx SSL config**:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Issue: Database connection error

**Check MySQL**:
```bash
sudo systemctl status mysql
mysql -u bankmitro -p
```

**Check .env file**:
```bash
cat /var/www/bankmitro/.env | grep DATABASE
```

### Issue: 502 Bad Gateway

**Check if app is running**:
```bash
pm2 status
pm2 restart bankmitro
```

**Check port 3000**:
```bash
sudo netstat -tulpn | grep 3000
```

---

## TXT Verification for Custom Domains

### Step 1: Add Domain in Dashboard
1. Login as Super Admin
2. Go to **Domain Management**
3. Click **Add Domain**
4. Enter domain name
5. Copy the verification code

### Step 2: Add TXT Record at Registrar

**Record Details**:
```
Type:  TXT
Name:  _bankmitro-verification
Value: [paste verification code]
TTL:   3600 or Auto
```

**Common Mistakes**:
- ❌ Don't include domain in Name field
- ❌ Don't add quotes around value
- ❌ Don't forget underscore in name

### Step 3: Wait for DNS Propagation

**Check if record is visible**:
```bash
dig TXT _bankmitro-verification.yourdomain.com @8.8.8.8 +short
```

**Or use online checker**: https://dnschecker.org

### Step 4: Verify in Dashboard

1. Go back to Domain Management
2. Click **Verify** button
3. If successful, domain status changes to "Verified"

**If verification fails**:
- Wait 24-48 hours for DNS propagation
- Clear DNS cache
- Check TXT record format
- See `TXT_VERIFICATION_AND_SSL_GUIDE.md` for detailed troubleshooting

---

## Performance Tips

### Enable Nginx Caching
```bash
sudo nano /etc/nginx/nginx.conf
```

Add to `http` block:
```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=bankmitro_cache:10m max_size=1g inactive=60m;
```

### Enable Gzip Compression
```nginx
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_types text/plain text/css text/xml text/javascript application/json application/javascript;
```

### Database Optimization
```sql
-- Add indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_transactions_user_id ON transactions(userId);
CREATE INDEX idx_transactions_created_at ON transactions(createdAt);
```

---

## Backup Strategy

### Automated Daily Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-bankmitro.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/bankmitro"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u bankmitro -pYOUR_PASSWORD bankmitro | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup files
tar -czf $BACKUP_DIR/app_$DATE.tar.gz /var/www/bankmitro

# Keep last 7 days
find $BACKUP_DIR -type f -mtime +7 -delete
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

---

## Monitoring Setup

### Free Uptime Monitoring

**UptimeRobot** (https://uptimerobot.com):
1. Sign up for free account
2. Add monitor:
   - Type: HTTPS
   - URL: `https://yourdomain.com/api/health`
   - Interval: 5 minutes
3. Add alert contacts (email/SMS)

### Server Monitoring

```bash
# Install htop
sudo apt install htop

# Monitor resources
htop

# Check disk space
df -h

# Check memory
free -h
```

---

## Scaling Considerations

### When to Scale
- CPU usage consistently > 70%
- Memory usage > 80%
- Response time > 1 second
- More than 100 concurrent users

### Scaling Options
1. **Vertical Scaling**: Upgrade server (more RAM/CPU)
2. **Horizontal Scaling**: Add load balancer + multiple servers
3. **Database Optimization**: Add read replicas
4. **CDN**: Use Cloudflare for static assets

---

## Support & Documentation

### Full Documentation
- **TXT Verification & SSL**: `docs/TXT_VERIFICATION_AND_SSL_GUIDE.md`
- **Production Deployment**: `docs/PRODUCTION_DEPLOYMENT_STATUS.md`
- **Domain Setup**: `docs/DOMAIN_VERIFICATION_GUIDE.md`
- **Super Admin Guide**: `docs/SUPER_ADMIN_GUIDE.md`
- **Eko Integration**: `docs/EKO_PRODUCTION_READY.md`

### Quick References
- **Domain Setup**: `docs/DOMAIN_QUICK_REFERENCE.md`
- **Admin Credentials**: `docs/ADMIN_CREDENTIALS_QUICK_START.md`
- **AEPS/DMT**: `docs/QUICK_START_AEPS_DMT.md`

### Testing Guides
- **BBPS Testing**: `docs/BBPS_TESTING_GUIDE.md`
- **Government Services**: `docs/GOVERNMENT_SERVICES_TEST_REPORT.md`
- **Commission System**: `docs/COMMISSION_SYSTEM_TESTING_GUIDE.md`

---

## Success Checklist

- [ ] Server setup complete
- [ ] Database configured
- [ ] Application deployed
- [ ] Nginx configured
- [ ] SSL certificate installed
- [ ] Firewall enabled
- [ ] DNS configured
- [ ] Super Admin login working
- [ ] First brand created
- [ ] Services tested (AEPS/DMT/BBPS)
- [ ] Backups configured
- [ ] Monitoring setup
- [ ] Documentation reviewed

---

## Next Steps

1. **Change Super Admin Password**
2. **Create Additional Brands** (if multi-tenant)
3. **Configure Custom Domains** (optional)
4. **Complete Eko Merchant Onboarding**
5. **Test All Services End-to-End**
6. **Train Users**
7. **Monitor Performance**
8. **Setup Alerts**

---

**🎉 Congratulations! Bank Mitro is now live in production!**

**Support**: For issues, check documentation or review logs with `pm2 logs bankmitro`

---

**Document Version**: 1.0  
**Last Updated**: January 29, 2026  
**Estimated Total Time**: 30-60 minutes
