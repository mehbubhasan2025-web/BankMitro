# Build Android APK Locally - Bank Mitro

**Date:** January 25, 2026
**Status:** 📋 INSTRUCTIONS READY
**Platform:** Android APK Build Guide

---

## 🎯 Overview

This guide will help you build the Bank Mitro Android APK on your local machine. The APK build process requires Android Studio and cannot be completed in the cloud environment.

**What you'll build:**
- Native Android app (APK file)
- Installable on any Android device
- Full offline functionality
- Native performance

---

## 📋 Prerequisites

### Required Software

1. **Node.js v18 or higher**
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Java Development Kit (JDK) 17**
   - Download: https://adoptium.net/
   - Verify: `java --version`
   - Set JAVA_HOME environment variable

3. **Android Studio**
   - Download: https://developer.android.com/studio
   - Install Android SDK
   - Install Android SDK Build-Tools
   - Install Android Emulator (optional)

4. **Git**
   - Download: https://git-scm.com/
   - Verify: `git --version`

### System Requirements
- **OS:** Windows 10/11, macOS 10.14+, or Linux
- **RAM:** 8GB minimum (16GB recommended)
- **Disk Space:** 10GB free space
- **Internet:** Required for initial setup

---

## 🚀 Step-by-Step Build Process

### Step 1: Clone the Repository

```bash
# Clone from your repository
git clone <your-repo-url>
cd bank-mitro

# Or download the project files directly
```

### Step 2: Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Install Capacitor dependencies (if not already installed)
npm install @capacitor/cli @capacitor/core @capacitor/android --save-dev
```

### Step 3: Build the Web App

```bash
# Build production web app
npm run build:pwa

# This creates optimized files in the dist/ folder
```

**Expected output:**
- ✅ `dist/client/` - Frontend assets
- ✅ `dist/bin/` - API routes
- ✅ `dist/server.bundle.cjs` - Server bundle

### Step 4: Add Android Platform

```bash
# Add Android platform to Capacitor
npx cap add android
```

**What this does:**
- Creates `android/` folder
- Generates Android project structure
- Configures Gradle build files
- Sets up app icons and splash screens

**Expected output:**
```
✔ Adding native android project in android in 2.50s
✔ add in 2.51s
✔ Copying web assets from dist to android/app/src/main/assets/public in 156.48ms
✔ Creating capacitor.config.json in android/app/src/main/assets in 1.33ms
✔ copy android in 176.36ms
✔ Updating Android plugins in 2.03ms
✔ update android in 13.47ms
```

### Step 5: Sync Web Assets

```bash
# Sync web assets to Android project
npx cap sync android
```

**What this does:**
- Copies `dist/` files to Android assets
- Updates Capacitor plugins
- Syncs configuration changes

### Step 6: Open in Android Studio

```bash
# Open Android project in Android Studio
npx cap open android
```

**Alternative:** Manually open Android Studio and select:
- File → Open → Navigate to `android/` folder

### Step 7: Configure Android Studio

#### First Time Setup:

1. **Wait for Gradle Sync**
   - Android Studio will automatically sync Gradle
   - This may take 5-10 minutes on first run
   - Download dependencies as needed

2. **Accept SDK Licenses**
   - If prompted, accept Android SDK licenses
   - Tools → SDK Manager → SDK Tools

3. **Configure Build Variant**
   - Build → Select Build Variant
   - Choose: **debug** (for testing) or **release** (for production)

#### Update App Configuration (Optional):

**File:** `android/app/build.gradle`

```gradle
android {
    namespace "com.bankmitro.app"
    compileSdk 34
    
    defaultConfig {
        applicationId "com.bankmitro.app"
        minSdk 22
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

**Update version for new releases:**
- `versionCode`: Increment by 1 for each release (1, 2, 3...)
- `versionName`: Semantic version ("1.0.0", "1.0.1", "1.1.0"...)

### Step 8: Build APK

#### Option A: Debug APK (for testing)

**In Android Studio:**
1. Build → Build Bundle(s) / APK(s) → **Build APK(s)**
2. Wait for build to complete (2-5 minutes)
3. Click "locate" in notification to find APK

**Via Command Line:**
```bash
cd android
./gradlew assembleDebug
```

**APK Location:**
```
android/app/build/outputs/apk/debug/app-debug.apk
```

**File Size:** ~50-80 MB

#### Option B: Release APK (for production)

**Requirements:**
- Keystore file for signing
- Keystore password
- Key alias and password

**Create Keystore (first time only):**
```bash
keytool -genkey -v -keystore bank-mitro.keystore -alias bankmitro -keyalg RSA -keysize 2048 -validity 10000
```

**Answer prompts:**
- Password: (choose strong password)
- Name: Bank Mitro
- Organization: Your Company
- City, State, Country: Your location

**Configure Signing in `android/app/build.gradle`:**
```gradle
android {
    signingConfigs {
        release {
            storeFile file('../../bank-mitro.keystore')
            storePassword 'your-keystore-password'
            keyAlias 'bankmitro'
            keyPassword 'your-key-password'
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

**Build Release APK:**
```bash
cd android
./gradlew assembleRelease
```

**APK Location:**
```
android/app/build/outputs/apk/release/app-release.apk
```

**File Size:** ~30-50 MB (smaller due to optimization)

### Step 9: Copy APK to Public Folder

```bash
# From project root
cp android/app/build/outputs/apk/debug/app-debug.apk public/BankMitro.apk

# Or for release build
cp android/app/build/outputs/apk/release/app-release.apk public/BankMitro.apk
```

### Step 10: Test APK Download

```bash
# Start development server
npm run dev

# Or start production server
node dist/server.bundle.cjs
```

**Test in browser:**
1. Login to any dashboard (Retailer, Distributor, Admin)
2. Click "Install App" button in header
3. Select "Download APK"
4. Verify APK downloads successfully
5. Check file size (should be 30-80 MB)

---

## 📱 Install APK on Android Device

### Method 1: Direct Install (USB)

1. **Enable USB Debugging:**
   - Settings → About Phone → Tap "Build Number" 7 times
   - Settings → Developer Options → Enable USB Debugging

2. **Connect Device:**
   - Connect Android device via USB
   - Allow USB debugging when prompted

3. **Install via ADB:**
   ```bash
   adb install android/app/build/outputs/apk/debug/app-debug.apk
   ```

### Method 2: Download from Server

1. **Enable Unknown Sources:**
   - Settings → Security → Enable "Unknown Sources"
   - Or Settings → Apps → Special Access → Install Unknown Apps

2. **Download APK:**
   - Open browser on Android device
   - Navigate to your server URL
   - Login to dashboard
   - Click "Install App" → "Download APK"

3. **Install APK:**
   - Open downloaded APK file
   - Tap "Install"
   - Wait for installation
   - Tap "Open" to launch app

### Method 3: Transfer via File Sharing

1. **Copy APK to device:**
   - Email attachment
   - Google Drive / Dropbox
   - WhatsApp / Telegram
   - USB file transfer

2. **Install from file manager:**
   - Open file manager app
   - Navigate to Downloads or shared folder
   - Tap APK file
   - Follow installation prompts

---

## 🔧 Troubleshooting

### Build Errors

#### Error: "SDK location not found"
**Solution:**
```bash
# Create local.properties file in android/
echo "sdk.dir=/path/to/Android/Sdk" > android/local.properties

# Windows example:
echo "sdk.dir=C:\\Users\\YourName\\AppData\\Local\\Android\\Sdk" > android/local.properties

# macOS example:
echo "sdk.dir=/Users/YourName/Library/Android/sdk" > android/local.properties

# Linux example:
echo "sdk.dir=/home/YourName/Android/Sdk" > android/local.properties
```

#### Error: "Gradle sync failed"
**Solution:**
1. File → Invalidate Caches → Invalidate and Restart
2. Delete `android/.gradle` folder
3. Rebuild project

#### Error: "Java version mismatch"
**Solution:**
```bash
# Check Java version
java --version

# Should be Java 17
# If not, install JDK 17 and set JAVA_HOME
```

#### Error: "Out of memory"
**Solution:**
Edit `android/gradle.properties`:
```properties
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=512m
```

### Installation Errors

#### Error: "App not installed"
**Causes:**
- Insufficient storage space
- Conflicting app signature
- Corrupted APK file

**Solution:**
1. Free up storage space (need 100-200 MB)
2. Uninstall old version first
3. Rebuild APK

#### Error: "Installation blocked"
**Solution:**
- Enable "Install from Unknown Sources"
- Settings → Security → Unknown Sources
- Or per-app permission in Android 8+

### Runtime Errors

#### Error: "White screen on launch"
**Solution:**
1. Check if web assets were synced: `npx cap sync android`
2. Verify `dist/` folder exists and has content
3. Rebuild web app: `npm run build:pwa`
4. Rebuild APK

#### Error: "Network requests failing"
**Solution:**
1. Check internet permission in `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   ```
2. Verify API URLs are correct
3. Check CORS settings on server

---

## 🎨 Customization

### App Icon

**Location:** `android/app/src/main/res/`

**Required sizes:**
- `mipmap-mdpi/ic_launcher.png` - 48x48
- `mipmap-hdpi/ic_launcher.png` - 72x72
- `mipmap-xhdpi/ic_launcher.png` - 96x96
- `mipmap-xxhdpi/ic_launcher.png` - 144x144
- `mipmap-xxxhdpi/ic_launcher.png` - 192x192

**Generate icons:**
```bash
# Use online tool:
https://romannurik.github.io/AndroidAssetStudio/icons-launcher.html

# Or use Capacitor assets:
npx capacitor-assets generate --android
```

### Splash Screen

**Location:** `android/app/src/main/res/drawable/splash.png`

**Configuration:** `capacitor.config.json`
```json
{
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 2000,
      "backgroundColor": "#2563eb",
      "showSpinner": true,
      "spinnerColor": "#ffffff"
    }
  }
}
```

### App Name

**Location:** `android/app/src/main/res/values/strings.xml`
```xml
<resources>
    <string name="app_name">Bank Mitro</string>
    <string name="title_activity_main">Bank Mitro</string>
</resources>
```

### Theme Colors

**Location:** `android/app/src/main/res/values/styles.xml`
```xml
<style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
    <item name="colorPrimary">#2563eb</item>
    <item name="colorPrimaryDark">#1e40af</item>
    <item name="colorAccent">#3b82f6</item>
</style>
```

---

## 📊 Build Variants

### Debug Build
- **Purpose:** Testing and development
- **Signing:** Debug keystore (auto-generated)
- **Optimization:** None (larger file size)
- **Debugging:** Enabled
- **ProGuard:** Disabled
- **File Size:** 50-80 MB

### Release Build
- **Purpose:** Production distribution
- **Signing:** Custom keystore (required)
- **Optimization:** Full (smaller file size)
- **Debugging:** Disabled
- **ProGuard:** Enabled (code obfuscation)
- **File Size:** 30-50 MB

---

## 🚀 Distribution Options

### Option 1: Direct Download (Current)
- ✅ Immediate availability
- ✅ No approval process
- ✅ Full control
- ❌ Manual updates
- ❌ "Unknown sources" warning

### Option 2: Google Play Store
- ✅ Official distribution
- ✅ Automatic updates
- ✅ User trust
- ✅ Better discoverability
- ❌ $25 one-time fee
- ❌ Review process (1-3 days)
- ❌ Requires signed release APK

**Steps for Play Store:**
1. Create Google Play Developer account ($25)
2. Build signed release APK
3. Create app listing (screenshots, description)
4. Upload APK to Play Console
5. Submit for review
6. Wait for approval (1-3 days)

### Option 3: Alternative App Stores
- **Amazon Appstore:** Free, easier approval
- **Samsung Galaxy Store:** For Samsung devices
- **APKPure / APKMirror:** Third-party stores

---

## 📝 Checklist

### Before Building
- [ ] Node.js v18+ installed
- [ ] JDK 17 installed
- [ ] Android Studio installed
- [ ] Android SDK configured
- [ ] Project dependencies installed (`npm install`)
- [ ] Web app built (`npm run build:pwa`)

### During Build
- [ ] Android platform added (`npx cap add android`)
- [ ] Web assets synced (`npx cap sync android`)
- [ ] Gradle sync completed
- [ ] Build variant selected (debug/release)
- [ ] APK built successfully

### After Building
- [ ] APK file exists
- [ ] APK file size reasonable (30-80 MB)
- [ ] APK copied to `public/BankMitro.apk`
- [ ] Download endpoint tested
- [ ] APK installs on Android device
- [ ] App launches successfully
- [ ] All features working

### For Production
- [ ] Release APK built with signing
- [ ] Version code incremented
- [ ] Version name updated
- [ ] App tested on multiple devices
- [ ] Performance optimized
- [ ] ProGuard rules configured
- [ ] Release notes prepared

---

## 🔄 Update Process

When you make changes to the app:

```bash
# 1. Make code changes
# 2. Build web app
npm run build:pwa

# 3. Sync to Android
npx cap sync android

# 4. Rebuild APK in Android Studio
# Build → Build Bundle(s) / APK(s) → Build APK(s)

# 5. Copy new APK
cp android/app/build/outputs/apk/debug/app-debug.apk public/BankMitro.apk

# 6. Increment version in android/app/build.gradle
# versionCode 2
# versionName "1.0.1"
```

---

## 📚 Additional Resources

- **Capacitor Docs:** https://capacitorjs.com/docs
- **Android Developer Guide:** https://developer.android.com/guide
- **Gradle Build Guide:** https://developer.android.com/build
- **Android Studio Guide:** https://developer.android.com/studio/intro
- **APK Signing:** https://developer.android.com/studio/publish/app-signing

---

## 💡 Tips

1. **Use Debug Build for Testing**
   - Faster build times
   - Easier debugging
   - No signing required

2. **Keep Keystore Safe**
   - Backup keystore file
   - Store passwords securely
   - Never commit to git

3. **Test on Real Devices**
   - Emulators don't show all issues
   - Test on different Android versions
   - Test on different screen sizes

4. **Monitor APK Size**
   - Keep under 100 MB if possible
   - Use ProGuard for release builds
   - Remove unused dependencies

5. **Version Consistently**
   - Increment versionCode for every release
   - Use semantic versioning for versionName
   - Keep changelog updated

---

## 🎉 Success!

Once you complete these steps, you'll have:
- ✅ Native Android APK
- ✅ Downloadable from your server
- ✅ Installable on any Android device
- ✅ Full offline functionality
- ✅ Native performance

**Next Steps:**
1. Test APK on multiple devices
2. Gather user feedback
3. Iterate and improve
4. Consider Play Store distribution

---

**Created:** January 25, 2026, 9:20 AM IST
**Last Updated:** January 25, 2026, 9:20 AM IST
**Status:** 📋 READY TO USE
