# APK Build & Production Deployment Guide

**Date**: January 27, 2026  
**Status**: Production Ready  
**Platform**: Android APK + PWA

## Overview

Bank Mitro supports two installation methods:
1. **PWA (Progressive Web App)** - Quick install from browser (Recommended)
2. **APK (Android Package)** - Native Android app installation

---

## PWA Installation (Already Implemented)

### Features
- ✅ Install button in all dashboard headers
- ✅ Auto-detection of installability
- ✅ Works on all devices (Android, iOS, Desktop)
- ✅ No download required
- ✅ Automatic updates

### How Users Install

1. **Click Install Button**: Available in all dashboard headers (Smartphone icon)
2. **Choose Quick Install**: Recommended option in the dialog
3. **Confirm Installation**: Browser will prompt to add to home screen
4. **Done**: App appears on home screen/app drawer

### Technical Implementation

**Hook**: `src/hooks/usePWAInstall.ts`
```typescript
const { isInstallable, isInstalled, install } = usePWAInstall();
```

**Component**: `src/components/ApkDownloadButton.tsx`
- Detects PWA installability
- Shows install dialog with two options
- Handles installation flow

**Manifest**: `public/manifest.json`
- App name, icons, theme colors
- Shortcuts to AEPS, DMT, BBPS
- Standalone display mode

**Service Worker**: `public/sw.js`
- Offline support
- Cache management
- Background sync
- Push notifications

---

## APK Build Process

### Prerequisites

1. **Node.js & npm** (already installed)
2. **Android Studio** (for building APK)
3. **Java JDK 17+** (required by Android Studio)
4. **Capacitor CLI** (already installed)

### Step 1: Build Production Web App

```bash
# Build optimized production bundle
npm run build

# Verify build output
ls -lh dist/
```

**Expected Output**:
- `dist/index.html` - Main HTML file
- `dist/assets/` - JS, CSS, images
- Total size: ~2-5 MB

### Step 2: Initialize Capacitor Android Project

```bash
# Add Android platform (first time only)
npx cap add android

# Sync web assets to Android project
npx cap sync android
```

**What This Does**:
- Creates `android/` directory with Android project
- Copies `dist/` contents to Android assets
- Updates Android manifest and configuration

### Step 3: Build APK

#### Option A: Debug APK (Quick Testing)

```bash
# Build debug APK (no signing required)
cd android
./gradlew assembleDebug

# APK location
ls -lh app/build/outputs/apk/debug/app-debug.apk
```

**Output**: `android/app/build/outputs/apk/debug/app-debug.apk`

#### Option B: Release APK (Production)

**Generate Keystore** (first time only):
```bash
keytool -genkey -v -keystore bank-mitro.keystore \
  -alias bank-mitro \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

**Answer Prompts**:
- Password: (choose strong password)
- Name: Bank Mitro
- Organization: Your Company
- City, State, Country: Your details

**Update Capacitor Config**:
```typescript
// capacitor.config.ts
android: {
  buildOptions: {
    keystorePath: 'path/to/bank-mitro.keystore',
    keystorePassword: 'your-password',
    keystoreAlias: 'bank-mitro',
    keystoreAliasPassword: 'your-password',
    releaseType: 'APK',
  },
}
```

**Build Release APK**:
```bash
cd android
./gradlew assembleRelease

# APK location
ls -lh app/build/outputs/apk/release/app-release.apk
```

**Output**: `android/app/build/outputs/apk/release/app-release.apk`

### Step 4: Copy APK to Public Directory

```bash
# Copy APK for download endpoint
cp android/app/build/outputs/apk/release/app-release.apk public/BankMitro.apk

# Or for debug
cp android/app/build/outputs/apk/debug/app-debug.apk public/BankMitro.apk
```

### Step 5: Verify APK Download Endpoint

```bash
# Test download endpoint
curl -I http://localhost:5000/api/download/apk

# Should return 200 OK
```

---

## APK Download API

**Endpoint**: `GET /api/download/apk`

**Implementation**: `src/server/api/download/apk/GET.ts`

```typescript
export default async function handler(req: Request, res: Response) {
  const apkPath = path.join(process.cwd(), 'public', 'BankMitro.apk');
  
  if (!fs.existsSync(apkPath)) {
    return res.status(404).json({ error: 'APK not found' });
  }
  
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', 'attachment; filename=BankMitro.apk');
  
  const fileStream = fs.createReadStream(apkPath);
  fileStream.pipe(res);
}
```

---

## Production Deployment

### Option 1: Deploy with PWA Only (Recommended)

**Advantages**:
- No APK build required
- Automatic updates
- Works on all platforms
- Smaller deployment size

**Steps**:
1. Build production bundle: `npm run build`
2. Deploy `dist/` directory to production server
3. Users install via PWA install button

### Option 2: Deploy with PWA + APK

**Advantages**:
- Native Android app experience
- Can be distributed outside Play Store
- Works offline better

**Steps**:
1. Build production bundle: `npm run build`
2. Build release APK: `npx cap sync && cd android && ./gradlew assembleRelease`
3. Copy APK: `cp android/app/build/outputs/apk/release/app-release.apk public/BankMitro.apk`
4. Deploy entire project to production server
5. Users can choose PWA or APK installation

---

## Testing Installation

### Test PWA Installation

1. **Desktop (Chrome/Edge)**:
   - Open app in browser
   - Click install button in header
   - Choose "Quick Install"
   - Verify app appears in Start Menu/Applications

2. **Android (Chrome)**:
   - Open app in Chrome
   - Click install button
   - Choose "Quick Install"
   - Verify app appears in app drawer

3. **iOS (Safari)**:
   - Open app in Safari
   - Tap Share button
   - Select "Add to Home Screen"
   - Verify app appears on home screen

### Test APK Installation

1. **Download APK**:
   - Click install button
   - Choose "Download APK"
   - Wait for download to complete

2. **Install APK**:
   - Open downloaded APK
   - Enable "Install from Unknown Sources" if prompted
   - Tap "Install"
   - Wait for installation

3. **Verify Installation**:
   - Open app from app drawer
   - Test login and basic functionality
   - Verify offline support

---

## Automated Build Script

**Create**: `scripts/build-apk.sh`

```bash
#!/bin/bash

set -e

echo "🚀 Building Bank Mitro APK..."

# Step 1: Build web app
echo "📦 Building web app..."
npm run build

# Step 2: Sync to Android
echo "🔄 Syncing to Android..."
npx cap sync android

# Step 3: Build APK
echo "🏗️  Building APK..."
cd android
./gradlew assembleRelease
cd ..

# Step 4: Copy APK
echo "📋 Copying APK..."
cp android/app/build/outputs/apk/release/app-release.apk public/BankMitro.apk

# Step 5: Verify
echo "✅ APK built successfully!"
ls -lh public/BankMitro.apk

echo ""
echo "📱 APK Location: public/BankMitro.apk"
echo "🌐 Download URL: http://localhost:5000/api/download/apk"
echo ""
echo "✨ Done!"
```

**Make Executable**:
```bash
chmod +x scripts/build-apk.sh
```

**Run**:
```bash
./scripts/build-apk.sh
```

---

## Package.json Scripts

**Add to `package.json`**:

```json
{
  "scripts": {
    "build:pwa": "vite build",
    "cap:sync": "cap sync android",
    "build:android": "cd android && ./gradlew assembleRelease && cd ..",
    "build:apk": "npm run build:pwa && npm run cap:sync && npm run build:android && cp android/app/build/outputs/apk/release/app-release.apk public/BankMitro.apk"
  }
}
```

**Usage**:
```bash
# Build everything (PWA + APK)
npm run build:apk

# Build PWA only
npm run build:pwa

# Sync to Android
npm run cap:sync

# Build Android APK only
npm run build:android
```

---

## Troubleshooting

### PWA Not Installable

**Symptoms**: Install button doesn't appear

**Solutions**:
1. Check HTTPS: PWA requires HTTPS (except localhost)
2. Verify manifest.json is accessible: `curl https://yourdomain.com/manifest.json`
3. Check service worker registration in DevTools → Application → Service Workers
4. Clear browser cache and reload

### APK Build Fails

**Symptoms**: Gradle build errors

**Solutions**:
1. **Java version**: Ensure JDK 17+ is installed
   ```bash
   java -version
   ```
2. **Android SDK**: Install via Android Studio
3. **Gradle wrapper**: Use `./gradlew` instead of `gradle`
4. **Clean build**:
   ```bash
   cd android
   ./gradlew clean
   ./gradlew assembleRelease
   ```

### APK Download 404

**Symptoms**: `/api/download/apk` returns 404

**Solutions**:
1. Verify APK exists: `ls -lh public/BankMitro.apk`
2. Check file permissions: `chmod 644 public/BankMitro.apk`
3. Restart server: `npm run dev`

### APK Won't Install

**Symptoms**: "App not installed" error

**Solutions**:
1. Enable "Install from Unknown Sources" in Android settings
2. Uninstall previous version if exists
3. Check APK signature (release APK must be signed)
4. Verify APK is not corrupted: `unzip -t BankMitro.apk`

---

## Security Considerations

### Keystore Security

- **Never commit keystore to Git**
- Store keystore password in secure location
- Use different keystores for debug and release
- Backup keystore securely (losing it means you can't update the app)

### APK Signing

- Always sign release APKs
- Use strong passwords for keystore
- Keep keystore file secure
- Consider using Google Play App Signing

### HTTPS Requirement

- PWA requires HTTPS in production
- Use Let's Encrypt for free SSL certificates
- Configure reverse proxy (Nginx/Apache) for HTTPS

---

## Distribution Options

### 1. Direct Download (Current)

**Pros**:
- No approval process
- Instant updates
- Full control

**Cons**:
- Users must enable "Unknown Sources"
- No automatic updates
- Manual distribution

### 2. Google Play Store

**Pros**:
- Trusted source
- Automatic updates
- Better discovery

**Cons**:
- Approval process (1-3 days)
- $25 one-time fee
- Must follow Play Store policies

**Steps**:
1. Create Google Play Developer account
2. Build signed APK/AAB
3. Upload to Play Console
4. Fill in app details
5. Submit for review

### 3. Enterprise Distribution

**Pros**:
- Internal distribution
- No Play Store needed
- Custom deployment

**Cons**:
- Requires MDM solution
- More complex setup

---

## Monitoring & Analytics

### PWA Analytics

**Track Installation**:
```javascript
window.addEventListener('appinstalled', () => {
  // Send analytics event
  gtag('event', 'pwa_install', {
    method: 'browser_prompt'
  });
});
```

### APK Analytics

**Track Downloads**:
```typescript
// In download endpoint
logger.info('APK downloaded', {
  userAgent: req.headers['user-agent'],
  ip: req.ip,
  timestamp: new Date()
});
```

---

## Summary

✅ **PWA Installation**: Fully implemented and working
✅ **Install Button**: Available in all dashboards
✅ **APK Build**: Capacitor configured and ready
✅ **Download Endpoint**: API endpoint ready
✅ **Production Ready**: Both PWA and APK deployment options available

**Recommended Approach**:
1. Deploy with PWA first (easier, faster, works everywhere)
2. Build APK for users who prefer native Android app
3. Offer both options in install dialog

**Next Steps**:
1. Test PWA installation on all devices
2. Build production APK if needed
3. Deploy to production
4. Monitor installation metrics
