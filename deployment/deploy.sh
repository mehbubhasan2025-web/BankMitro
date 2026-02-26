#!/bin/bash

# ============================================
# Bank Mitro - Automated Deployment Script
# ============================================
# This script automates the deployment process
# Run with: bash deployment/deploy.sh

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Bank Mitro - Deployment Script${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo -e "${RED}Error: Do not run this script as root${NC}"
    exit 1
fi

# Check Node.js version
echo -e "${YELLOW}Checking Node.js version...${NC}"
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}Error: Node.js 18 or higher required${NC}"
    echo "Current version: $(node -v)"
    exit 1
fi
echo -e "${GREEN}✓ Node.js version OK: $(node -v)${NC}"
echo ""

# Check if .env exists
echo -e "${YELLOW}Checking environment configuration...${NC}"
if [ ! -f .env ]; then
    echo -e "${RED}Error: .env file not found${NC}"
    echo "Please create .env from deployment/.env.example"
    exit 1
fi
echo -e "${GREEN}✓ .env file found${NC}"
echo ""

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Run database migrations
echo -e "${YELLOW}Running database migrations...${NC}"
npm run db:migrate
echo -e "${GREEN}✓ Database migrations completed${NC}"
echo ""

# Build application
echo -e "${YELLOW}Building application...${NC}"
npm run build
if [ ! -f dist/server.bundle.cjs ]; then
    echo -e "${RED}Error: Build failed - dist/server.bundle.cjs not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Build completed successfully${NC}"
echo ""

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}PM2 not found. Installing globally...${NC}"
    sudo npm install -g pm2
    echo -e "${GREEN}✓ PM2 installed${NC}"
fi

# Start/Restart with PM2
echo -e "${YELLOW}Starting application with PM2...${NC}"
if pm2 list | grep -q "bank-mitro"; then
    echo "Restarting existing process..."
    pm2 restart bank-mitro
else
    echo "Starting new process..."
    pm2 start deployment/ecosystem.config.cjs
fi

# Save PM2 configuration
pm2 save

# Setup PM2 startup (if not already configured)
if [ ! -f /etc/systemd/system/pm2-$USER.service ]; then
    echo -e "${YELLOW}Configuring PM2 startup...${NC}"
    pm2 startup systemd -u $USER --hp $HOME
fi

echo -e "${GREEN}✓ Application started with PM2${NC}"
echo ""

# Show status
echo -e "${YELLOW}Application Status:${NC}"
pm2 status
echo ""

# Show logs
echo -e "${YELLOW}Recent logs:${NC}"
pm2 logs bank-mitro --lines 20 --nostream
echo ""

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment completed successfully!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Configure Nginx: sudo cp deployment/nginx.conf /etc/nginx/sites-available/bank-mitro"
echo "2. Enable site: sudo ln -s /etc/nginx/sites-available/bank-mitro /etc/nginx/sites-enabled/"
echo "3. Test Nginx: sudo nginx -t"
echo "4. Restart Nginx: sudo systemctl restart nginx"
echo "5. Install SSL: sudo certbot --nginx -d yourdomain.com"
echo ""
echo -e "${YELLOW}Useful commands:${NC}"
echo "- View logs: pm2 logs bank-mitro"
echo "- Restart app: pm2 restart bank-mitro"
echo "- Stop app: pm2 stop bank-mitro"
echo "- Monitor: pm2 monit"
echo ""
