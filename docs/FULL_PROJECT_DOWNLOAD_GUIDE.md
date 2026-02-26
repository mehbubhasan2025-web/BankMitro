# Full Project Download Guide - February 24, 2026

## Overview

Two download options are now available for the Bank Mitro AEPS Dashboard project:

1. **Compressed Package** (~15-20 MB) - Recommended for most users
2. **Full Package** (~80-100 MB) - Complete project without compression

## Download Options

### Option 1: Compressed Package (Recommended)

**Size:** ~15-20 MB  
**Compression:** Maximum (Level 9)  
**Best For:** Slower internet connections, storage-conscious users

**Download URL:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-compressed-project
```

**Features:**
- ✅ Smaller file size for faster download
- ✅ Includes all essential files
- ✅ Excludes node_modules, .git, build artifacts
- ✅ Maximum compression for optimal size

**What's Included:**
- Complete source code (`src/`)
- Deployment configurations (`deployment/`)
- Database migrations (`drizzle/`)
- Essential documentation
- Configuration files
- Public assets (icons, brands)

**What's Excluded:**
- `node_modules/` (install with `npm install`)
- `dist/` (build with `npm run build`)
- `.git/` (initialize your own repository)
- User uploads and temporary files
- Android build artifacts
- Production packages

---

### Option 2: Full Package (Uncompressed)

**Size:** ~80-100 MB  
**Compression:** None (Store Only)  
**Best For:** Fast internet, users who want everything immediately

**Download URL:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-full-project
```

**Features:**
- ✅ Complete project with all files
- ✅ No compression for faster extraction
- ✅ Includes built files (dist/)
- ✅ Includes Android project
- ✅ Includes production packages
- ✅ All documentation files

**What's Included:**
- Everything from compressed package PLUS:
- `dist/` folder (pre-built client and server)
- `android/` folder (Capacitor Android project)
- `production-package/` (deployment-ready package)
- `production-package-minimal/` (minimal deployment package)
- All root markdown files (deployment guides)

**What's Excluded:**
- `node_modules/` (still need to run `npm install`)
- `.git/` (initialize your own repository)
- Cache and temporary files

---

## Download Methods

### Method 1: Via Download Page (Easiest)

1. Visit: https://a7oe12i1t4.preview.c24.airoapp.ai/download
2. Choose your preferred option:
   - Click **"Download Compressed"** for smaller file
   - Click **"Download Full"** for complete package
3. File will download automatically

### Method 2: Direct Browser Download

**Compressed:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-compressed-project
```

**Full:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-full-project
```

### Method 3: Command Line (curl)

**Compressed:**
```bash
curl -O https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-compressed-project
```

**Full:**
```bash
curl -O https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-full-project
```

### Method 4: Command Line (wget)

**Compressed:**
```bash
wget https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-compressed-project
```

**Full:**
```bash
wget https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-full-project
```

---

## Post-Download Setup

### 1. Extract the Archive

**Both packages use ZIP format:**
```bash
unzip bank-mitro-*-YYYYMMDD.zip
cd bank-mitro-*-YYYYMMDD
```

### 2. Install Dependencies

```bash
npm install
```

**Note:** This step is required for BOTH packages. Even the full package doesn't include `node_modules/` to keep the download size reasonable.

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/bank_mitro

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=7d

# App
APP_URL=http://localhost:3000
NODE_ENV=development

# EKO API (Production)
EKO_API_BASE_URL=https://api.eko.in
EKO_DEVELOPER_KEY=your-developer-key
EKO_SECRET_KEY=your-secret-key
EKO_INITIATOR_ID=your-initiator-id

# RechargeDaddy API
RECHARGEDADDY_BASE_URL=https://api.rechargedaddy.in
RECHARGEDADDY_API_KEY=your-api-key
RECHARGEDADDY_MEMBER_ID=your-member-id
```

### 4. Update Deployment Configuration

Edit `deployment/ecosystem.config.cjs`:

```javascript
host: 'YOUR_ACTUAL_SERVER_IP',  // Replace with your server IP
repo: 'git@github.com:yourusername/bank-mitro.git',  // Replace with your repo
```

### 5. Setup Database

```bash
# Run migrations
npm run db:migrate

# Create super admin account
npm run create-super-admin
```

### 6. Build and Run

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
# Build the project
npm run build

# Start production server
npm start
```

---

## Comparison: Which Package Should You Choose?

| Feature | Compressed Package | Full Package |
|---------|-------------------|-------------|
| **File Size** | ~15-20 MB | ~80-100 MB |
| **Download Time** | ⚡ Fast | 🐢 Slower |
| **Extraction Time** | 🐢 Slower (decompression) | ⚡ Fast (no decompression) |
| **Includes dist/** | ❌ No | ✅ Yes |
| **Includes android/** | ❌ No | ✅ Yes |
| **Includes production packages** | ❌ No | ✅ Yes |
| **All documentation** | ⚠️ Essential only | ✅ Complete |
| **Requires npm install** | ✅ Yes | ✅ Yes |
| **Requires npm build** | ✅ Yes | ⚠️ Optional (dist/ included) |
| **Best For** | Slow internet | Fast internet |

### Recommendation:

- **Choose Compressed** if:
  - You have slow or limited internet
  - You want to save bandwidth
  - You don't need pre-built files
  - You're comfortable running `npm run build`

- **Choose Full** if:
  - You have fast internet
  - You want everything immediately
  - You want to skip the build step
  - You need the Android project
  - You want all deployment packages

---

## File Structure

### Compressed Package Structure:
```
bank-mitro-compressed-YYYYMMDD/
├── src/                    # Complete source code
├── docs/                   # Essential documentation
├── deployment/             # Deployment configs
├── drizzle/               # Database migrations
├── public/assets/         # Icons and brands only
├── package.json
├── package-lock.json
├── .env.example
├── README.md
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── drizzle.config.ts
├── bundle.js
└── capacitor.config.ts
```

### Full Package Structure:
```
bank-mitro-full-project-YYYYMMDD/
├── src/                           # Complete source code
├── docs/                          # ALL documentation (131 files)
├── deployment/                    # Deployment configs
├── drizzle/                       # Database migrations
├── public/                        # Complete public folder
├── dist/                          # ✅ Pre-built client + server
├── android/                       # ✅ Capacitor Android project
├── production-package/            # ✅ Full deployment package
├── production-package-minimal/    # ✅ Minimal deployment package
├── package.json
├── package-lock.json
├── .env.example
├── README.md
├── All root markdown files        # ✅ Deployment guides
└── All config files
```

---

## Troubleshooting

### Download Fails or Times Out

**Problem:** Large file download interrupted

**Solution:**
1. Try the compressed package instead
2. Use `curl` or `wget` with resume capability:
   ```bash
   curl -C - -O https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-full-project
   ```
3. Download during off-peak hours

### Extraction Fails

**Problem:** "Archive is corrupted" or extraction errors

**Solution:**
1. Verify the download completed fully
2. Check file size matches expected size
3. Re-download the file
4. Try a different extraction tool:
   - Windows: 7-Zip, WinRAR
   - Mac: The Unarchiver
   - Linux: `unzip` command

### npm install Fails

**Problem:** Dependency installation errors

**Solution:**
1. Ensure you have Node.js 18+ installed:
   ```bash
   node --version
   ```
2. Clear npm cache:
   ```bash
   npm cache clean --force
   ```
3. Delete `node_modules/` and `package-lock.json`, then retry:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### Build Fails

**Problem:** `npm run build` errors

**Solution:**
1. Check TypeScript errors:
   ```bash
   npm run type-check
   ```
2. Ensure all dependencies are installed
3. Check `.env` file is properly configured
4. If using full package, you can skip build and use pre-built `dist/` folder

---

## Security Notes

### What's NOT Included (For Security):

- ❌ `.env` file (credentials)
- ❌ `node_modules/` (dependencies)
- ❌ `.git/` (version control history)
- ❌ Database files
- ❌ User uploads
- ❌ API keys or secrets

### You Must Provide:

1. **Database credentials** - Add to `.env`
2. **JWT secret** - Generate a secure random string
3. **EKO API credentials** - Get from EKO dashboard
4. **RechargeDaddy credentials** - Get from RechargeDaddy
5. **Server IP** - Update in `deployment/ecosystem.config.cjs`

---

## Additional Resources

### Documentation Files Included:

**Compressed Package:**
- `docs/QUICK_START.md`
- `docs/DEPLOYMENT_GUIDE.md`
- `docs/EKO_QUICK_SETUP.md`
- `docs/PRODUCTION_QUICK_START.md`

**Full Package:**
- All 131 documentation files
- Complete deployment guides
- API integration guides
- Testing guides
- Troubleshooting guides

### Online Resources:

- **Live Demo:** https://a7oe12i1t4.preview.c24.airoapp.ai
- **Download Page:** https://a7oe12i1t4.preview.c24.airoapp.ai/download
- **API Documentation:** Included in `docs/` folder

---

## Quick Reference

### Download URLs:

**Compressed Package:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-compressed-project
```

**Full Package:**
```
https://a7oe12i1t4.preview.c24.airoapp.ai/api/download-full-project
```

### File Names:

- Compressed: `bank-mitro-compressed-YYYYMMDD.zip`
- Full: `bank-mitro-full-project-YYYYMMDD.zip`

### File Sizes:

- Compressed: ~15-20 MB
- Full: ~80-100 MB

---

**Status:** ✅ Complete  
**Last Updated:** February 24, 2026  
**Version:** 1.0.0
