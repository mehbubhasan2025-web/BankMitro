# 🚀 Bank Mitro - Deployment Instructions

## 📋 What You Need

1. **Your Project Code** (this folder)
2. **A VPS with Static IP** (DigitalOcean recommended - $6/month)
3. **30 minutes of your time**

---

## 🎯 Quick Start - 3 Simple Steps

### Step 1: Get a VPS (5 minutes)

1. **Sign up at DigitalOcean**: https://www.digitalocean.com/
2. **Create a Droplet**:
   - Image: Ubuntu 22.04 LTS
   - Plan: $6/month (1GB RAM)
   - Datacenter: Bangalore (India)
   - Authentication: Password
3. **Copy your IP address** (e.g., 165.232.123.45)
   - This is your **permanent static IP**
   - Save it for Eko registration

### Step 2: Upload Your Code (10 minutes)

**Option A: Using WinSCP (Windows)**
1. Download WinSCP: https://winscp.net/
2. Connect to your VPS:
   - Host: Your VPS IP
   - Username: root
   - Password: Your VPS password
3. Create folder: `/root/apps/bank-mitro`
4. Upload all files from this folder

**Option B: Using Terminal (Mac/Linux)**
```bash
scp -r . root@YOUR_VPS_IP:~/apps/bank-mitro/
```

### Step 3: Deploy (15 minutes)

**Connect to your VPS:**

**Windows**: Use PuTTY (https://www.putty.org/)
**Mac/Linux**: Use Terminal

```bash
ssh root@YOUR_VPS_IP
```

**Run these commands:**

```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Install MySQL
sudo apt install -y mysql-server

# 4. Create database
sudo mysql -e "CREATE DATABASE bankmitro CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql -e "CREATE USER 'bankmitro_user'@'localhost' IDENTIFIED BY 'YourPassword123!';"
sudo mysql -e "GRANT ALL PRIVILEGES ON bankmitro.* TO 'bankmitro_user'@'localhost';"
sudo mysql -e "FLUSH PRIVILEGES;"

# 5. Go to app directory
cd ~/apps/bank-mitro

# 6. Create .env file
cat > .env << 'EOF'
DB_HOST=localhost
DB_PORT=3306
DB_USER=bankmitro_user
DB_PASSWORD=YourPassword123!
DB_NAME=bankmitro

NODE_ENV=production
PORT=3000
APP_URL=http://YOUR_VPS_IP:3000

JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long

EKO_API_KEY=your_eko_api_key
EKO_SECRET_KEY=your_eko_secret_key
EKO_BASE_URL=https://api.eko.in:25002
EKO_DEVELOPER_KEY=your_eko_developer_key

RECHARGEDADDY_API_KEY=your_api_key
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_MEMBER_ID=your_member_id
EOF

# 7. Edit .env with your actual values
nano .env
# Press Ctrl+X, then Y, then Enter to save

# 8. Install dependencies
npm ci --production

# 9. Run migrations
npm run db:migrate

# 10. Create super admin
npm run create-super-admin
# SAVE THE CREDENTIALS SHOWN!

# 11. Install PM2
sudo npm install -g pm2

# 12. Start application
pm2 start dist/server.bundle.cjs --name bank-mitro
pm2 startup
pm2 save

# 13. Install Nginx
sudo apt install -y nginx

# 14. Configure Nginx
sudo tee /etc/nginx/sites-available/bankmitro > /dev/null << 'EOF'
server {
    listen 80;
    server_name YOUR_VPS_IP;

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

    client_max_body_size 10M;
}
EOF

# 15. Enable site
sudo ln -s /etc/nginx/sites-available/bankmitro /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx

# 16. Configure firewall
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 17. Test deployment
curl http://localhost:3000
```

---

## ✅ Verify Deployment

**Open in browser**: `http://YOUR_VPS_IP`

You should see the Bank Mitro login page!

---

## 📧 Register IP with Eko

**Send email to**: support@eko.in

**Subject**: IP Whitelisting Request for Production API

**Email:**
```
Dear Eko Team,

Please whitelist the following IP address for our production environment:

IP Address: YOUR_VPS_IP
Company Name: [Your Company]
Contact Email: [Your Email]
Contact Phone: [Your Phone]

Services Required:
- AEPS (Aadhaar Enabled Payment System)
- DMT (Domestic Money Transfer)
- BBPS (Bharat Bill Payment System)
- CMS (Cash Management System)

Environment: Production

Thank you.

Best regards,
[Your Name]
```

---

## 📚 Detailed Guides

For more detailed instructions, see:

1. **docs/DOWNLOAD_AND_DEPLOY_GUIDE.md** - Complete step-by-step guide
2. **docs/VPS_PROVIDER_COMPARISON.md** - Compare VPS providers
3. **docs/VPS_DEPLOYMENT_GUIDE.md** - Advanced deployment guide
4. **docs/STATIC_IP_DEPLOYMENT_CHECKLIST.md** - Deployment checklist

---

## 🆘 Need Help?

### Common Issues

**Can't connect to VPS:**
- Check your VPS IP is correct
- Make sure you're using the right password
- Try resetting VPS password in DigitalOcean dashboard

**Application won't start:**
```bash
pm2 logs bank-mitro
```

**Can't access from browser:**
```bash
sudo ufw status
sudo systemctl status nginx
pm2 status
```

---

## 💰 Cost

**Monthly:**
- VPS: $6/month (₹500/month)
- Domain (optional): ₹500-1000/year
- SSL: Free (Let's Encrypt)

**Total: ~₹500/month**

---

## 🎉 Success!

Once deployed:

✅ Your Bank Mitro is live at: `http://YOUR_VPS_IP`
✅ Your static IP for Eko: `YOUR_VPS_IP`
✅ IP will NEVER change (permanent)
✅ Ready for production use!

---

## 📞 Support

If you get stuck, check the detailed guides in the `docs/` folder.

Good luck! 🚀
