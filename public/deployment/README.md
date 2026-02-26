# Bank Mitro - Deployment Files

This directory contains all configuration files needed for production deployment.

## 📁 Files Included

### 1. `nginx.conf`
**Purpose**: Nginx web server configuration  
**Usage**: Reverse proxy, SSL termination, static file serving  
**Location**: Copy to `/etc/nginx/sites-available/bank-mitro`

### 2. `ecosystem.config.cjs`
**Purpose**: PM2 process manager configuration  
**Usage**: Application process management, clustering, auto-restart  
**Location**: Use from project root with `pm2 start deployment/ecosystem.config.cjs`

### 3. `.env.example`
**Purpose**: Environment variables template  
**Usage**: Copy to `.env` and fill in your values  
**Location**: Project root as `.env`

### 4. `deploy.sh`
**Purpose**: Automated deployment script  
**Usage**: Run with `bash deployment/deploy.sh`  
**Features**: Dependency installation, database migration, build, PM2 setup

---

## 🚀 Quick Deployment

### Option 1: Automated Script (Recommended)

```bash
# Make script executable
chmod +x deployment/deploy.sh

# Run deployment
bash deployment/deploy.sh
```

### Option 2: Manual Deployment

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp deployment/.env.example .env
nano .env  # Fill in your values

# 3. Run migrations
npm run db:migrate

# 4. Build application
npm run build

# 5. Start with PM2
pm2 start deployment/ecosystem.config.cjs
pm2 save
pm2 startup

# 6. Configure Nginx
sudo cp deployment/nginx.conf /etc/nginx/sites-available/bank-mitro
sudo ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# 7. Install SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 🔧 Configuration Details

### Nginx Configuration

**Features**:
- HTTP to HTTPS redirect
- SSL/TLS termination
- Reverse proxy to Node.js (port 3000)
- Static file caching (1 year)
- Security headers
- WebSocket support
- API route optimization

**Customization**:
1. Replace `yourdomain.com` with your actual domain
2. Adjust `client_max_body_size` if needed (default: 10MB)
3. Modify cache expiration times if needed

### PM2 Configuration

**Features**:
- Cluster mode (2 instances)
- Auto-restart on crash
- Memory limit (1GB per instance)
- Log rotation
- Graceful shutdown
- Zero-downtime reload

**Customization**:
1. Adjust `instances` based on CPU cores
2. Modify `max_memory_restart` based on available RAM
3. Update deployment configuration if using Git

### Environment Variables

**Required Variables**:
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Secret key for JWT tokens (min 32 chars)
- `EKO_*` - Eko API credentials
- `RECHARGEDADDY_*` - RechargeDaddy API credentials

**Security**:
- Never commit `.env` to version control
- Use strong, unique passwords
- Rotate secrets periodically
- Set file permissions: `chmod 600 .env`

---

## 📊 Post-Deployment Verification

### Health Checks

```bash
# 1. Check PM2 status
pm2 status

# 2. Check application logs
pm2 logs bank-mitro --lines 50

# 3. Test local endpoint
curl http://localhost:3000/api/health

# 4. Test Nginx
curl -I http://localhost

# 5. Test HTTPS (after SSL setup)
curl -I https://yourdomain.com
```

### Database Verification

```bash
# Check database connection
mysql -u bankmitro -p bank_mitro -e "SHOW TABLES;"

# Verify migrations
npm run db:migrate
```

### Application Testing

1. Open browser: `https://yourdomain.com`
2. Login as super admin
3. Create test user
4. Test transaction pages
5. Verify receipt generation
6. Test mobile responsiveness

---

## 🔄 Updates & Maintenance

### Updating Application

```bash
# Pull latest code
git pull origin main

# Install new dependencies
npm install

# Run new migrations
npm run db:migrate

# Rebuild
npm run build

# Reload PM2 (zero-downtime)
pm2 reload bank-mitro
```

### Database Backup

```bash
# Manual backup
mysqldump -u bankmitro -p bank_mitro > backup_$(date +%Y%m%d).sql

# Automated daily backup (add to crontab)
0 2 * * * mysqldump -u bankmitro -p'password' bank_mitro > /var/backups/bank_mitro_$(date +\%Y\%m\%d).sql
```

### Log Management

```bash
# View PM2 logs
pm2 logs bank-mitro

# View Nginx logs
sudo tail -f /var/log/nginx/bank-mitro-access.log
sudo tail -f /var/log/nginx/bank-mitro-error.log

# Clear PM2 logs
pm2 flush
```

---

## 🚨 Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs bank-mitro --err

# Verify build
ls -lh dist/server.bundle.cjs

# Check environment
cat .env | grep -v "#" | grep -v "^$"

# Test database connection
mysql -u bankmitro -p bank_mitro -e "SELECT 1;"
```

### Nginx Issues

```bash
# Test configuration
sudo nginx -t

# Check Nginx status
sudo systemctl status nginx

# View error logs
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx
```

### SSL Certificate Issues

```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew --dry-run

# Force renewal
sudo certbot renew --force-renewal
```

### Port 25002 Access (Eko API)

```bash
# Test port access
telnet api.eko.in 25002

# Check firewall
sudo ufw status

# Allow outbound port 25002
sudo ufw allow out 25002/tcp
```

---

## 📞 Support

### Documentation
- Main deployment guide: `../docs/PRODUCTION_SETUP_GUIDE.md`
- Download guide: `../docs/DOWNLOAD_AND_DEPLOY_GUIDE.md`
- VPS guide: `../docs/VPS_DEPLOYMENT_GUIDE.md`

### API Support
- **Eko**: support@eko.in
- **RechargeDaddy**: support@rechargedaddy.com

### Common Issues
- Port 25002 blocked: Contact hosting provider
- SSL issues: Check Certbot documentation
- Database errors: Verify credentials and migrations
- Build failures: Check Node.js version (18+)

---

## ✅ Deployment Checklist

- [ ] Server meets requirements (2GB RAM, Node 18+, MySQL 8+)
- [ ] `.env` file created and configured
- [ ] Database created and migrations run
- [ ] Application builds successfully
- [ ] PM2 starts application
- [ ] Nginx configured and running
- [ ] SSL certificate installed
- [ ] Firewall configured (ports 22, 80, 443)
- [ ] Super admin password changed
- [ ] Eko IP whitelisting requested
- [ ] RechargeDaddy account setup
- [ ] Backups configured
- [ ] Monitoring setup
- [ ] Documentation reviewed

---

**Last Updated**: February 6, 2026  
**Version**: 1.0.0
