# PWA & Android APK Build Guide

## Overview

Bank Mitro is now configured as a Progressive Web App (PWA) with Android APK build support using Capacitor.

---

## PWA Features

### ✅ Implemented Features

1. **Installable** - Can be installed on home screen (Android, iOS, Desktop)
2. **Offline Support** - Service worker caches assets for offline use
3. **App-like Experience** - Runs in standalone mode without browser UI
4. **Push Notifications** - Ready for push notification integration
5. **Background Sync** - Syncs transactions when back online
6. **Fast Loading** - Cached resources load instantly
7. **Responsive** - Optimized for all screen sizes
8. **Secure** - HTTPS required for PWA features

---

## Testing PWA Installation

### On Android (Chrome)

1. Open the app in Chrome browser
2. Tap the menu (⋮) → "Install app" or "Add to Home screen"
3. Confirm installation
4. App icon appears on home screen
5. Launch from home screen for full-screen experience

### On iOS (Safari)

1. Open the app in Safari
2. Tap the Share button (□↑)
3. Scroll down and tap "Add to Home Screen"
4. Confirm and add
5. App icon appears on home screen

### On Desktop (Chrome/Edge)

1. Open the app in Chrome or Edge
2. Look for install icon in address bar
3. Click "Install" button
4. App opens in standalone window

---

## Building Android APK

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Java Development Kit (JDK)** 17 or higher
3. **Android Studio** with Android SDK
4. **Capacitor CLI** installed globally

### Step 1: Install Capacitor Dependencies

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android
npm install @capacitor/splash-screen @capacitor/status-bar @capacitor/keyboard
```

### Step 2: Build the Web App

```bash
npm run build
```

This creates the `dist/` folder with production-ready files.

### Step 3: Initialize Capacitor (First Time Only)

```bash
npx cap init
```

Use these values:
- **App name:** Bank Mitro
- **App ID:** com.bankmitro.app
- **Web directory:** dist

### Step 4: Add Android Platform

```bash
npx cap add android
```

This creates the `android/` folder with native Android project.

### Step 5: Sync Web Assets to Android

```bash
npx cap sync android
```

This copies the built web app to the Android project.

### Step 6: Open in Android Studio

```bash
npx cap open android
```

This opens the project in Android Studio.

### Step 7: Build APK in Android Studio

1. **Wait for Gradle sync** to complete
2. **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. Wait for build to complete
4. Click "locate" in the notification to find the APK
5. APK location: `android/app/build/outputs/apk/debug/app-debug.apk`

### Step 8: Build Release APK (Production)

For production release:

1. **Generate signing key:**

```bash
keytool -genkey -v -keystore bank-mitro-release.keystore -alias bank-mitro -keyalg RSA -keysize 2048 -validity 10000
```

2. **Update `capacitor.config.json`:**

```json
"android": {
  "buildOptions": {
    "keystorePath": "path/to/bank-mitro-release.keystore",
    "keystorePassword": "your_keystore_password",
    "keystoreAlias": "bank-mitro",
    "keystoreAliasPassword": "your_alias_password",
    "releaseType": "APK"
  }
}
```

3. **Build release APK:**

In Android Studio:
- **Build → Generate Signed Bundle / APK**
- Select **APK**
- Choose your keystore
- Select **release** build variant
- Build

4. **Release APK location:**
   `android/app/build/outputs/apk/release/app-release.apk`

---

## Quick Build Commands

Add these scripts to `package.json`:

```json
"scripts": {
  "build:pwa": "npm run build",
  "cap:sync": "npx cap sync",
  "cap:android": "npx cap open android",
  "build:android": "npm run build && npx cap sync android && npx cap open android"
}
```

Then run:

```bash
npm run build:android
```

---

## APK Distribution

### Testing APK

1. **Transfer APK to Android device** (USB, email, cloud storage)
2. **Enable "Install from Unknown Sources"** in device settings
3. **Open APK file** on device
4. **Install** and launch

### Production Distribution

1. **Google Play Store:**
   - Create Google Play Developer account ($25 one-time fee)
   - Upload release APK/AAB
   - Complete store listing
   - Submit for review

2. **Direct Distribution:**
   - Host APK on your website
   - Share download link
   - Users install manually

---

## App Icons & Splash Screen

### Current Status

- ✅ PWA icons generated (placeholder SVGs)
- ✅ Manifest configured
- ⚠️ Replace with branded PNG icons for production

### Generating Production Icons

1. **Create 1024x1024 source icon** (PNG, transparent background)
2. **Use online tool:**
   - https://www.pwabuilder.com/imageGenerator
   - https://realfavicongenerator.net/
3. **Download generated icons**
4. **Replace files in `public/assets/icons/`**

### Android Splash Screen

Capacitor uses the app icon for splash screen. To customize:

1. Create splash screen images (various sizes)
2. Place in `android/app/src/main/res/drawable/`
3. Update `android/app/src/main/res/values/styles.xml`

---

## Troubleshooting

### PWA Not Installing

- ✅ Ensure HTTPS is enabled (required for PWA)
- ✅ Check manifest.json is accessible
- ✅ Verify service worker is registered
- ✅ Check browser console for errors

### Android Build Fails

- ✅ Ensure JDK 17+ is installed
- ✅ Check Android SDK is properly configured
- ✅ Run `npx cap sync android` before building
- ✅ Clean build: `cd android && ./gradlew clean`

### APK Won't Install

- ✅ Enable "Install from Unknown Sources"
- ✅ Check Android version compatibility (min SDK 22)
- ✅ Ensure APK is not corrupted
- ✅ Try uninstalling old version first

---

## File Structure

```
bank-mitro/
├── public/
│   ├── manifest.json          # PWA manifest
│   ├── sw.js                  # Service worker
│   └── assets/
│       └── icons/             # App icons (all sizes)
├── android/                   # Android native project (after cap add)
├── capacitor.config.json      # Capacitor configuration
├── dist/                      # Built web app (after npm run build)
└── docs/
    └── PWA_AND_ANDROID_BUILD_GUIDE.md  # This file
```

---

## Next Steps

1. ✅ **Test PWA installation** on your device
2. ✅ **Install Capacitor dependencies**
3. ✅ **Build and test Android APK**
4. ⚠️ **Replace placeholder icons** with branded icons
5. ⚠️ **Generate signing key** for production release
6. ⚠️ **Test on multiple devices**
7. ⚠️ **Submit to Google Play Store** (optional)

---

## Resources

- **PWA Documentation:** https://web.dev/progressive-web-apps/
- **Capacitor Docs:** https://capacitorjs.com/docs
- **Android Studio:** https://developer.android.com/studio
- **Google Play Console:** https://play.google.com/console

---

## Support

For issues or questions:
1. Check browser console for PWA errors
2. Check Android Studio build logs
3. Review Capacitor documentation
4. Test on multiple devices

---

**✅ Your app is now PWA-ready and can be built as an Android APK!**
