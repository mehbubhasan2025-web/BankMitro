# Bank Mitro - Production Deployment

## Quick Start

### 1. Extract Package
```bash
tar -xzf bank-mitro-minimal.tar.gz
cd production-package-minimal
```

### 2. Configure Environment
```bash
cp .env.example .env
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

### 3. Install & Start
```bash
npm install --production
npm run db:migrate
npm run create-super-admin
npm install -g pm2
cd deployment
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

### 4. Configure Nginx
```bash
sudo cp deployment/nginx.conf /etc/nginx/sites-available/bankmitro
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/
sudo nano /etc/nginx/sites-available/bankmitro  # Edit domain
sudo nginx -t
sudo systemctl reload nginx
```

### 5. Setup SSL
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Default Credentials

**Super Admin**:
- Email: `superadmin@bankmitro.com`
- Password: `SuperAdmin@123`

**⚠️ Change password immediately after first login!**

## System Requirements

- Ubuntu 20.04+ / CentOS 7+ / Debian 10+
- Node.js v18.0.0+
- MySQL 5.7+ or 8.0+
- Minimum 2GB RAM
- Minimum 10GB storage

## Support

For detailed documentation, see deployment/README.md
