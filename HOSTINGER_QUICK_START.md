# 🚀 Hostinger VPS - Quick Start Guide

**For**: Hostinger 8GB RAM VPS  
**IP**: 82.112.230.212  
**Time**: 30-45 minutes

---

## 📋 Quick Commands

### 1. Connect to VPS
```bash
ssh root@82.112.230.212
```

### 2. Update System
```bash
apt update && apt upgrade -y
apt install -y curl wget git unzip
```

### 3. Install Node.js 18
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
node --version  # Should show v18.x.x
```

### 4. Install MySQL
```bash
apt install -y mysql-server
systemctl start mysql && systemctl enable mysql
mysql_secure_installation
```

### 5. Create Database
```bash
mysql -u root -p
```
```sql
CREATE DATABASE bank_mitro;
CREATE USER 'bank_mitro_user'@'localhost' IDENTIFIED BY 'BankMitro@DB2026!';
GRANT ALL PRIVILEGES ON bank_mitro.* TO 'bank_mitro_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 6. Download & Extract
```bash
mkdir -p /var/www/bank-mitro && cd /var/www/bank-mitro
wget https://a7oe12i1t4.preview.c24.airoapp.ai/bank-mitro-production-vps.tar.gz
tar -xzf bank-mitro-production-vps.tar.gz
rm bank-mitro-production-vps.tar.gz
```

### 7. Install Dependencies
```bash
npm install --production
```

### 8. Configure Environment
```bash
cp deployment/.env.example .env
nano .env
```

**Edit these values**:
```bash
DB_PASSWORD=BankMitro@DB2026!
APP_URL=http://82.112.230.212:3000
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long_12345
EKO_DEVELOPER_KEY=your_production_key
EKO_SECRET_KEY=your_production_secret
EKO_INITIATOR_ID=your_initiator_id
RECHARGEDADDY_API_KEY=your_api_key
RECHARGEDADDY_MEMBER_ID=your_member_id
```

### 9. Run Migrations & Create Admin
```bash
npm run db:migrate
npm run create-super-admin
# Username: admin
# Password: Admin@123456
```

### 10. Start with PM2
```bash
npm install -g pm2
pm2 start dist/server.bundle.cjs --name bank-mitro
pm2 save
pm2 startup  # Run the command it outputs
```

### 11. Configure Firewall
```bash
apt install -y ufw
ufw allow 22/tcp
ufw allow 3000/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### 12. Access Application
```
http://82.112.230.212:3000
```

Login with:
- Username: `admin`
- Password: `Admin@123456`

---

## 🔧 Useful Commands

```bash
# View status
pm2 status

# View logs
pm2 logs bank-mitro

# Restart app
pm2 restart bank-mitro

# Check MySQL
systemctl status mysql

# Check firewall
ufw status

# Check disk space
df -h

# Check memory
free -h
```

---

## 📚 Full Guide

For detailed step-by-step instructions, see:
**`docs/HOSTINGER_VPS_DEPLOYMENT_GUIDE.md`**

---

**Status**: ✅ Production Ready  
**VPS**: Hostinger 8GB RAM  
**IP**: 82.112.230.212
