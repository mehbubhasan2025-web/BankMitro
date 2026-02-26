# PWA Testing Guide - Bank Mitro

**Date:** January 25, 2026
**Status:** ✅ PWA FULLY CONFIGURED
**Testing URL:** https://a7oe12i1t4.preview.c24.airoapp.ai

---

## 🎯 Overview

Bank Mitro is configured as a Progressive Web App (PWA) with full offline support, installability, and native app-like experience. This guide will help you test all PWA features.

**PWA Benefits:**
- ✅ Install directly from browser (no app store needed)
- ✅ Works offline with cached content
- ✅ Fast loading with service worker
- ✅ Native app experience
- ✅ Automatic updates
- ✅ Works on Android, iOS, Desktop
- ✅ Smaller than APK (no download needed)

---

## 📋 PWA Configuration Status

### ✅ Manifest Configuration
**File:** `public/manifest.json`

```json
{
  "name": "Bank Mitro - Banking Services Platform",
  "short_name": "Bank Mitro",
  "description": "Complete banking services platform for AEPS, DMT, BBPS, and more",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "orientation": "portrait"
}
```

**Features:**
- ✅ 8 icon sizes (72x72 to 512x512)
- ✅ App shortcuts (AEPS, DMT, BBPS)
- ✅ Categories (finance, business, productivity)
- ✅ Screenshots configured
- ✅ Maskable icons support

### ✅ Service Worker
**File:** `public/sw.js`

**Features:**
- ✅ Cache-first strategy for assets
- ✅ Network-first for API calls
- ✅ Offline fallback
- ✅ Background sync for transactions
- ✅ Push notifications support
- ✅ Automatic cache updates

**Cached Resources:**
- `/` - Home page
- `/index.html` - Main HTML
- `/manifest.json` - PWA manifest
- `/assets/icons/*` - App icons

### ✅ Service Worker Registration
**File:** `src/main.tsx`

```typescript
// Register Service Worker for PWA
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('Service Worker registered:', registration.scope);
        // Check for updates every hour
        setInterval(() => {
          registration.update();
        }, 1000 * 60 * 60);
      })
      .catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
  });
}
```

**Features:**
- ✅ Only registers in production
- ✅ Automatic update checks (hourly)
- ✅ Install prompt handling
- ✅ Installation tracking

### ✅ HTML Meta Tags
**File:** `index.html`

```html
<!-- PWA Meta Tags -->
<meta name="theme-color" content="#2563eb" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Bank Mitro" />

<!-- PWA Manifest -->
<link rel="manifest" href="/manifest.json" />

<!-- Apple Touch Icons (9 sizes) -->
<link rel="apple-touch-icon" href="/assets/icons/icon-152x152.png" />
<!-- ... more sizes ... -->
```

**Features:**
- ✅ iOS support (Apple meta tags)
- ✅ Android support (mobile-web-app-capable)
- ✅ Windows support (Microsoft tiles)
- ✅ Theme color for status bar

### ✅ Install Button Component
**File:** `src/components/ApkDownloadButton.tsx`

**Features:**
- ✅ Two installation options (PWA + APK)
- ✅ Beautiful dialog UI
- ✅ Mobile detection
- ✅ Toast notifications
- ✅ Loading states
- ✅ Error handling

**Locations:**
- ✅ Retailer Dashboard header
- ✅ Distributor Dashboard header
- ✅ Admin Dashboard header

---

## 🧪 Testing Checklist

### 1. PWA Installability Test

#### Desktop (Chrome/Edge)

**Steps:**
1. Open https://a7oe12i1t4.preview.c24.airoapp.ai in Chrome/Edge
2. Login to any dashboard (Retailer/Distributor/Admin)
3. Look for install icon in address bar (⊕ or computer icon)
4. Click install icon OR click "Install App" button in header
5. Click "Install" in browser prompt
6. App should open in standalone window
7. Check Start Menu/Desktop for Bank Mitro icon

**Expected Results:**
- ✅ Install prompt appears
- ✅ App installs successfully
- ✅ Opens in standalone window (no browser UI)
- ✅ Icon appears in Start Menu/Desktop
- ✅ Can launch from icon

#### Android (Chrome)

**Steps:**
1. Open https://a7oe12i1t4.preview.c24.airoapp.ai in Chrome
2. Login to any dashboard
3. Tap "Install App" button in header
4. Select "Quick Install (Recommended)"
5. Tap "Install Now"
6. Browser shows "Add to Home Screen" prompt
7. Tap "Add" or "Install"
8. App icon appears on home screen
9. Tap icon to launch app

**Expected Results:**
- ✅ Install prompt appears
- ✅ App installs to home screen
- ✅ Icon visible on home screen
- ✅ Opens in fullscreen (no browser UI)
- ✅ Splash screen shows on launch
- ✅ Status bar matches theme color (#2563eb)

#### iOS (Safari)

**Steps:**
1. Open https://a7oe12i1t4.preview.c24.airoapp.ai in Safari
2. Login to any dashboard
3. Tap Share button (square with arrow)
4. Scroll down and tap "Add to Home Screen"
5. Edit name if desired (default: "Bank Mitro")
6. Tap "Add"
7. App icon appears on home screen
8. Tap icon to launch app

**Expected Results:**
- ✅ Share menu shows "Add to Home Screen"
- ✅ Icon preview shows correct image
- ✅ App installs to home screen
- ✅ Opens in fullscreen
- ✅ Status bar styled correctly

### 2. Offline Functionality Test

**Steps:**
1. Install PWA (any platform)
2. Open app and login
3. Navigate to different pages (Dashboard, AEPS, DMT, BBPS)
4. Enable Airplane Mode or disconnect internet
5. Close and reopen app
6. Try navigating to previously visited pages
7. Try accessing new pages
8. Reconnect internet
9. Refresh app

**Expected Results:**
- ✅ App opens without internet
- ✅ Previously visited pages load from cache
- ✅ Static assets (CSS, JS, images) load
- ✅ API calls show "Network unavailable" message
- ✅ App doesn't crash or show blank screen
- ✅ When back online, API calls work again

### 3. Service Worker Test

**Steps:**
1. Open app in browser (not installed)
2. Open DevTools (F12)
3. Go to Application tab → Service Workers
4. Verify service worker is registered
5. Check status (should be "activated and running")
6. Go to Cache Storage
7. Verify "bank-mitro-v1" cache exists
8. Check cached files

**Expected Results:**
- ✅ Service worker registered at `/sw.js`
- ✅ Status: "activated and running"
- ✅ Scope: `/`
- ✅ Cache "bank-mitro-v1" exists
- ✅ Cached files include:
  - `/`
  - `/index.html`
  - `/manifest.json`
  - `/assets/icons/icon-192x192.png`
  - `/assets/icons/icon-512x512.png`

### 4. Manifest Validation Test

**Steps:**
1. Open https://a7oe12i1t4.preview.c24.airoapp.ai
2. Open DevTools (F12)
3. Go to Application tab → Manifest
4. Review manifest properties
5. Check for errors or warnings

**Expected Results:**
- ✅ Manifest loads successfully
- ✅ Name: "Bank Mitro - Banking Services Platform"
- ✅ Short name: "Bank Mitro"
- ✅ Start URL: `/`
- ✅ Display: "standalone"
- ✅ Theme color: `#2563eb`
- ✅ All 8 icons load correctly
- ✅ No errors or warnings

### 5. Install Button Test

**Steps:**
1. Login to Retailer Dashboard
2. Look for "Install App" button in header
3. Click "Install App" button
4. Verify dialog opens
5. Check "Quick Install" option
6. Check "Download APK" option
7. Click "Quick Install" → "Install Now"
8. Verify browser install prompt appears
9. Close dialog and reopen
10. Try "Download APK" option

**Expected Results:**
- ✅ Button visible in header (all dashboards)
- ✅ Dialog opens on click
- ✅ Two options displayed clearly
- ✅ "Quick Install" recommended
- ✅ "Download APK" available
- ✅ Clicking "Install Now" triggers browser prompt
- ✅ Clicking "Download APK" starts download (or shows instructions)
- ✅ Toast notifications show appropriate messages

### 6. App Shortcuts Test (Android)

**Steps:**
1. Install PWA on Android
2. Long-press the Bank Mitro icon
3. Verify shortcuts menu appears
4. Check for shortcuts:
   - AEPS Services
   - Money Transfer (DMT)
   - Bill Payments (BBPS)
5. Tap each shortcut
6. Verify it opens the correct page

**Expected Results:**
- ✅ Long-press shows shortcuts menu
- ✅ 3 shortcuts visible
- ✅ Each shortcut has icon
- ✅ Tapping shortcut opens correct page
- ✅ App opens in standalone mode

### 7. Theme Color Test

**Steps:**
1. Install PWA on mobile device
2. Open app
3. Check status bar color
4. Navigate to different pages
5. Verify status bar color remains consistent

**Expected Results:**
- ✅ Status bar color matches theme (#2563eb - blue)
- ✅ Color consistent across all pages
- ✅ Color matches brand identity
- ✅ Good contrast with status bar icons

### 8. Splash Screen Test (Android)

**Steps:**
1. Install PWA on Android
2. Close app completely
3. Tap app icon to launch
4. Observe splash screen
5. Wait for app to load

**Expected Results:**
- ✅ Splash screen appears on launch
- ✅ Shows Bank Mitro icon
- ✅ Background color: white (#ffffff)
- ✅ Smooth transition to app
- ✅ Duration: 1-2 seconds

### 9. Update Test

**Steps:**
1. Install PWA
2. Make a code change (e.g., update version in manifest)
3. Deploy updated version
4. Open installed PWA
5. Wait 1 hour (or manually trigger update)
6. Refresh app
7. Verify new version loads

**Expected Results:**
- ✅ Service worker detects update
- ✅ New version downloads in background
- ✅ User sees update notification (if implemented)
- ✅ Refresh loads new version
- ✅ No data loss

### 10. Cross-Platform Test

**Platforms to test:**
- ✅ Windows (Chrome/Edge)
- ✅ macOS (Chrome/Safari)
- ✅ Linux (Chrome/Firefox)
- ✅ Android (Chrome)
- ✅ iOS (Safari)

**For each platform:**
1. Open app in browser
2. Verify installability
3. Install app
4. Test offline functionality
5. Test navigation
6. Test all features
7. Uninstall app

**Expected Results:**
- ✅ Works on all platforms
- ✅ Consistent experience
- ✅ Platform-specific features work (shortcuts, splash, etc.)
- ✅ No platform-specific bugs

---

## 🔧 Troubleshooting

### Issue: Install prompt doesn't appear

**Possible causes:**
- Not using HTTPS (PWA requires HTTPS)
- Manifest errors
- Service worker not registered
- Already installed
- Browser doesn't support PWA

**Solutions:**
1. Check DevTools Console for errors
2. Verify manifest loads: DevTools → Application → Manifest
3. Check service worker: DevTools → Application → Service Workers
4. Try incognito/private mode
5. Clear browser cache and reload
6. Uninstall existing PWA and try again

### Issue: Service worker not registering

**Possible causes:**
- Not in production mode
- HTTPS not enabled
- Service worker file not found
- Browser doesn't support service workers

**Solutions:**
1. Verify production mode: `import.meta.env.PROD` should be true
2. Check HTTPS is enabled
3. Verify `/sw.js` exists and loads
4. Check browser compatibility
5. Look for errors in DevTools Console

### Issue: Offline mode not working

**Possible causes:**
- Service worker not activated
- Cache not populated
- Network-first strategy for all requests
- Cache storage disabled

**Solutions:**
1. Verify service worker is activated
2. Check Cache Storage in DevTools
3. Visit pages while online first (to cache them)
4. Check service worker fetch event handler
5. Clear cache and reload

### Issue: Icons not showing

**Possible causes:**
- Icon files missing
- Wrong icon paths in manifest
- Icon sizes incorrect
- CORS issues

**Solutions:**
1. Verify icon files exist in `/public/assets/icons/`
2. Check manifest icon paths
3. Verify icon sizes match manifest
4. Check DevTools Network tab for 404 errors
5. Regenerate icons if needed

### Issue: App opens in browser instead of standalone

**Possible causes:**
- Display mode not set to "standalone"
- Manifest not linked correctly
- Browser doesn't support standalone mode
- App not installed properly

**Solutions:**
1. Check manifest: `"display": "standalone"`
2. Verify manifest link in HTML: `<link rel="manifest" href="/manifest.json" />`
3. Uninstall and reinstall app
4. Try different browser
5. Check DevTools Application tab for manifest errors

---

## 📊 PWA Audit

### Using Lighthouse

**Steps:**
1. Open https://a7oe12i1t4.preview.c24.airoapp.ai in Chrome
2. Open DevTools (F12)
3. Go to Lighthouse tab
4. Select "Progressive Web App" category
5. Click "Analyze page load"
6. Review results

**Target Scores:**
- ✅ PWA Score: 90+ (out of 100)
- ✅ Installable: Pass
- ✅ PWA Optimized: Pass
- ✅ Service Worker: Registered
- ✅ Offline: Works
- ✅ HTTPS: Enabled
- ✅ Viewport: Configured
- ✅ Icons: All sizes present

### Manual Checklist

**Core PWA Requirements:**
- ✅ Served over HTTPS
- ✅ Responsive design (works on all screen sizes)
- ✅ All app URLs load while offline
- ✅ Metadata for Add to Home Screen
- ✅ First load fast (even on 3G)
- ✅ Works cross-browser
- ✅ Page transitions don't feel like they block on network
- ✅ Each page has a URL

**Enhanced PWA Features:**
- ✅ Site works cross-browser
- ✅ Page transitions feel smooth
- ✅ Each page has a unique URL
- ✅ Content is indexed by search engines
- ✅ Schema.org metadata provided
- ✅ Social metadata provided
- ✅ Canonical URLs provided
- ✅ Pages use History API

---

## 🎨 PWA Customization

### Change App Name

**File:** `public/manifest.json`
```json
{
  "name": "Your New Name - Full Title",
  "short_name": "Short Name"
}
```

**File:** `index.html`
```html
<title>Your New Name</title>
<meta name="apple-mobile-web-app-title" content="Short Name" />
```

### Change Theme Color

**File:** `public/manifest.json`
```json
{
  "theme_color": "#your-color",
  "background_color": "#your-bg-color"
}
```

**File:** `index.html`
```html
<meta name="theme-color" content="#your-color" />
```

### Change App Icons

1. Create icons in required sizes (72x72 to 512x512)
2. Save to `/public/assets/icons/`
3. Update paths in `manifest.json`
4. Update Apple touch icons in `index.html`

### Add App Shortcuts

**File:** `public/manifest.json`
```json
{
  "shortcuts": [
    {
      "name": "Shortcut Name",
      "short_name": "Short",
      "description": "Description",
      "url": "/path",
      "icons": [{ "src": "/icon.png", "sizes": "96x96" }]
    }
  ]
}
```

---

## 📱 User Instructions

### How to Install (Android)

1. **Open Bank Mitro in Chrome**
   - Visit: https://a7oe12i1t4.preview.c24.airoapp.ai
   - Login to your account

2. **Click Install Button**
   - Tap "Install App" in the header
   - Select "Quick Install (Recommended)"
   - Tap "Install Now"

3. **Add to Home Screen**
   - Browser shows "Add Bank Mitro to Home screen?"
   - Tap "Add" or "Install"
   - Wait for installation

4. **Launch App**
   - Find Bank Mitro icon on home screen
   - Tap to open
   - Enjoy native app experience!

### How to Install (iOS)

1. **Open Bank Mitro in Safari**
   - Visit: https://a7oe12i1t4.preview.c24.airoapp.ai
   - Login to your account

2. **Open Share Menu**
   - Tap Share button (square with arrow up)
   - Scroll down in share menu

3. **Add to Home Screen**
   - Tap "Add to Home Screen"
   - Edit name if desired
   - Tap "Add" in top right

4. **Launch App**
   - Find Bank Mitro icon on home screen
   - Tap to open
   - Enjoy app experience!

### How to Install (Desktop)

1. **Open Bank Mitro in Chrome/Edge**
   - Visit: https://a7oe12i1t4.preview.c24.airoapp.ai
   - Login to your account

2. **Install from Browser**
   - Look for install icon in address bar (⊕)
   - Click the icon
   - OR click "Install App" button in header

3. **Confirm Installation**
   - Click "Install" in browser prompt
   - Wait for installation

4. **Launch App**
   - Find Bank Mitro in Start Menu (Windows)
   - Or Applications folder (Mac)
   - Or click desktop shortcut
   - Opens in standalone window!

---

## 🎉 PWA Benefits Summary

### For Users
- ✅ **No App Store Required** - Install directly from browser
- ✅ **Instant Installation** - No download, no waiting
- ✅ **Always Up-to-Date** - Automatic updates
- ✅ **Works Offline** - Access even without internet
- ✅ **Fast Loading** - Cached content loads instantly
- ✅ **Native Feel** - Fullscreen, no browser UI
- ✅ **Small Size** - No large APK download
- ✅ **Cross-Platform** - Works on Android, iOS, Desktop

### For Developers
- ✅ **Single Codebase** - One app for all platforms
- ✅ **Easy Updates** - Push updates instantly
- ✅ **No App Store Approval** - Deploy immediately
- ✅ **Lower Costs** - No app store fees
- ✅ **Better SEO** - Indexed by search engines
- ✅ **Analytics** - Standard web analytics work
- ✅ **Debugging** - Use browser DevTools
- ✅ **Progressive Enhancement** - Works everywhere

---

## 📚 Additional Resources

- **PWA Documentation:** https://web.dev/progressive-web-apps/
- **Service Worker API:** https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API
- **Web App Manifest:** https://developer.mozilla.org/en-US/docs/Web/Manifest
- **Lighthouse:** https://developers.google.com/web/tools/lighthouse
- **PWA Builder:** https://www.pwabuilder.com/

---

**Created:** January 25, 2026, 9:27 AM IST
**Last Updated:** January 25, 2026, 9:27 AM IST
**Status:** ✅ READY FOR TESTING
**Test URL:** https://a7oe12i1t4.preview.c24.airoapp.ai
