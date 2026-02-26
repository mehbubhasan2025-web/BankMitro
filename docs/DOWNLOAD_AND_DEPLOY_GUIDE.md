# Bank Mitro - Download & Deploy Guide
## Complete Project Download Instructions

---

## 📦 Download Options

### Option 1: Create Archive (Recommended)

Run this command in the project directory:

```bash
# Make script executable
chmod +x scripts/create-archive.sh

# Create archive
./scripts/create-archive.sh
```

**Output**: `bank-mitro-YYYYMMDD_HHMMSS.tar.gz`

**Includes**:
- ✅ All source code (`src/`)
- ✅ Public assets (`public/`)
- ✅ Documentation (`docs/`)
- ✅ Database migrations (`drizzle/`)
- ✅ Scripts (`scripts/`)
- ✅ Configuration files
- ❌ Excludes: `node_modules`, `dist`, `.git`, `.env`

**Extract**:
```bash
tar -xzf bank-mitro-YYYYMMDD_HHMMSS.tar.gz
```

---

### Option 2: Git Clone

If you have Git access:

```bash
# Clone repository
git clone <repository-url> bank-mitro

# Navigate to project
cd bank-mitro

# Install dependencies
npm install
```

---

### Option 3: Manual ZIP Creation

Create ZIP manually:

```bash
# Create ZIP (Linux/Mac)
zip -r bank-mitro.zip . \
  -x "node_modules/*" \
  -x "dist/*" \
  -x ".git/*" \
  -x "*.log" \
  -x ".env"

# Create ZIP (Windows PowerShell)
Compress-Archive -Path . -DestinationPath bank-mitro.zip -Exclude node_modules,dist,.git,*.log,.env
```

---

## 🚀 Deploy on New Server

### Step 1: Upload Files

**Via SCP**:
```bash
scp bank-mitro-*.tar.gz user@your-server.com:/home/user/
```

**Via FTP**:
Use FileZilla or any FTP client to upload the archive.

---

### Step 2: Extract on Server

```bash
# SSH into server
ssh user@your-server.com

# Extract archive
tar -xzf bank-mitro-*.tar.gz

# Navigate to project
cd bank-mitro
```

---

### Step 3: Install Dependencies

```bash
# Install Node.js (if not installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version  # Should be v20.x or higher
npm --version

# Install project dependencies
npm install
```

---

### Step 4: Configure Environment

```bash
# Create .env file
nano .env
```

**Required Environment Variables**:
```bash
# Database
DATABASE_URL=mysql://user:password@localhost:3306/bank_mitro

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRES_IN=7d

# App
APP_URL=https://yourdomain.com
NODE_ENV=production

# Eko API (Production)
EKO_API_BASE_URL=https://api.eko.in:25002/ekoicici
EKO_DEVELOPER_KEY=your-eko-developer-key
EKO_SECRET_KEY=your-eko-secret-key
EKO_INITIATOR_ID=your-initiator-id

# RechargeDaddy API
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.com
RECHARGEDADDY_API_KEY=your-api-key
RECHARGEDADDY_MEMBER_ID=your-member-id
```

---

### Step 5: Setup Database

```bash
# Install MySQL (if not installed)
sudo apt update
sudo apt install mysql-server

# Secure MySQL
sudo mysql_secure_installation

# Create database
sudo mysql
```

**In MySQL console**:
```sql
CREATE DATABASE bank_mitro;
CREATE USER 'bankmitro'@'localhost' IDENTIFIED BY 'strong-password';
GRANT ALL PRIVILEGES ON bank_mitro.* TO 'bankmitro'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Run migrations**:
```bash
npm run db:migrate
```

---

### Step 6: Create Super Admin

```bash
npm run create-super-admin
```

**Default credentials**:
- Email: `superadmin@bankmitro.in`
- Password: `Admin@123`

**⚠️ Change password immediately after first login!**

---

### Step 7: Build Application

```bash
# Build for production
npm run build

# Test build
node dist/server.bundle.cjs
```

---

### Step 8: Setup Process Manager (PM2)

```bash
# Install PM2
sudo npm install -g pm2

# Start application
pm2 start dist/server.bundle.cjs --name bank-mitro

# Save PM2 configuration
pm2 save

# Setup auto-start on reboot
pm2 startup
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp $HOME

# Check status
pm2 status
pm2 logs bank-mitro
```

---

### Step 9: Setup Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/bank-mitro
```

**Nginx Configuration**:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect HTTP to HTTPS (after SSL setup)
    # return 301 https://$server_name$request_uri;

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

**Enable site**:
```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

### Step 10: Setup SSL Certificate

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Follow prompts:
# - Enter email address
# - Agree to Terms of Service
# - Choose: Redirect HTTP to HTTPS (option 2)

# Test auto-renewal
sudo certbot renew --dry-run
```

---

### Step 11: Configure Firewall

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Check status
sudo ufw status
```

---

## 📋 Project Structure

```
bank-mitro/
├── src/
│   ├── components/          # React components
│   │   ├── ui/              # shadcn UI components
│   │   └── ...              # Custom components
│   ├── pages/               # Application pages
│   │   ├── super-admin/     # Super admin portal
│   │   ├── admin/           # Admin dashboard
│   │   ├── distributor/     # Distributor dashboard
│   │   └── retailer/        # Retailer dashboard
│   ├── layouts/             # Layout components
│   ├── lib/                 # Utilities
│   ├── server/              # Backend code
│   │   ├── api/             # API routes
│   │   ├── db/              # Database client & schema
│   │   └── middleware/      # Auth middleware
│   └── styles/              # CSS files
├── public/                  # Static assets
│   ├── assets/              # Uploaded files
│   └── images/              # Images
├── docs/                    # Documentation
├── scripts/                 # Utility scripts
├── drizzle/                 # Database migrations
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── vite.config.ts           # Vite config
├── tailwind.config.js       # Tailwind CSS config
└── drizzle.config.ts        # Drizzle ORM config
```

---

## 🔧 Maintenance Commands

### PM2 Management
```bash
# View logs
pm2 logs bank-mitro

# Restart application
pm2 restart bank-mitro

# Stop application
pm2 stop bank-mitro

# Delete from PM2
pm2 delete bank-mitro

# Monitor
pm2 monit
```

### Database Management
```bash
# Backup database
mysqldump -u bankmitro -p bank_mitro > backup-$(date +%Y%m%d).sql

# Restore database
mysql -u bankmitro -p bank_mitro < backup-20260130.sql

# Run new migrations
npm run db:migrate
```

### SSL Certificate Renewal
```bash
# Renew certificates (automatic)
sudo certbot renew

# Force renewal
sudo certbot renew --force-renewal

# Check certificate status
sudo certbot certificates
```

---

## 🧪 Testing Deployment

### 1. Health Check
```bash
curl http://localhost:3000/api/health
# Expected: {"status":"ok"}
```

### 2. Database Connection
```bash
curl http://localhost:3000/api/eko/check-mode
# Expected: {"mode":"production"}
```

### 3. Super Admin Login
```
1. Open: https://yourdomain.com/super-admin/login
2. Email: superadmin@bankmitro.in
3. Password: Admin@123
4. Should redirect to super admin dashboard
```

### 4. Create Test Brand
```
1. Login as super admin
2. Go to Brands
3. Click "Add Brand"
4. Fill details and save
5. Verify brand appears in list
```

---

## 🔒 Security Checklist

- ✅ Change super admin password
- ✅ Use strong JWT secret (min 32 characters)
- ✅ Enable firewall (UFW)
- ✅ Install SSL certificate
- ✅ Keep `.env` file secure (never commit to Git)
- ✅ Regular database backups
- ✅ Keep Node.js and npm updated
- ✅ Monitor PM2 logs for errors
- ✅ Use strong MySQL passwords
- ✅ Disable root SSH login

---

## 📞 Support

### Common Issues

**Issue**: Port 3000 already in use
```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

**Issue**: Database connection failed
```bash
# Check MySQL status
sudo systemctl status mysql

# Restart MySQL
sudo systemctl restart mysql

# Check credentials in .env
```

**Issue**: PM2 not starting on reboot
```bash
# Reinstall PM2 startup
pm2 unstartup
pm2 startup
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp $HOME
pm2 save
```

---

## 📊 System Requirements

**Minimum**:
- CPU: 2 cores
- RAM: 2 GB
- Storage: 20 GB
- OS: Ubuntu 20.04+ / Debian 11+

**Recommended**:
- CPU: 4 cores
- RAM: 4 GB
- Storage: 50 GB SSD
- OS: Ubuntu 22.04 LTS

**Software**:
- Node.js: v20.x or higher
- MySQL: 8.0 or higher
- Nginx: Latest stable
- PM2: Latest
- Certbot: Latest

---

## ✅ Deployment Checklist

- [ ] Upload project files
- [ ] Extract archive
- [ ] Install Node.js
- [ ] Install dependencies (`npm install`)
- [ ] Create `.env` file
- [ ] Setup MySQL database
- [ ] Run migrations (`npm run db:migrate`)
- [ ] Create super admin
- [ ] Build application (`npm run build`)
- [ ] Install PM2
- [ ] Start with PM2
- [ ] Setup PM2 auto-start
- [ ] Install Nginx
- [ ] Configure Nginx
- [ ] Install SSL certificate
- [ ] Configure firewall
- [ ] Test deployment
- [ ] Change super admin password
- [ ] Setup database backups

---

**Generated**: January 30, 2026  
**Version**: 1.0.0  
**Status**: Production Ready
