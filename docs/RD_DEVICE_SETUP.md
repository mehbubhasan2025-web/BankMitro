# RD Device Setup Guide for Bank Mitro AEPS

## Overview

Bank Mitro supports **all Eko-accepted RD (Registered Device) biometric devices** for AEPS transactions. This guide covers device setup, configuration, and troubleshooting.

---

## Supported RD Devices

### ✅ Eko-Accepted Manufacturers

1. **Mantra**
   - MFS100 (Fingerprint Scanner)
   - MFS110 (Fingerprint Scanner)
   - L1 (Iris Scanner)
   - MIS100V2 (Iris Scanner)

2. **Morpho**
   - MSO 1300 (Fingerprint Scanner)
   - MSO 1350 (Fingerprint Scanner)
   - SIGMA (Iris Scanner)

3. **Startek**
   - FM220 (Fingerprint Scanner)
   - FM220U (Fingerprint Scanner)

4. **Precision**
   - PB510 (Fingerprint Scanner)
   - PB1000 (Fingerprint Scanner)

5. **Cogent**
   - CSD200 (Fingerprint Scanner)

6. **SecuGen**
   - Hamster Pro (Fingerprint Scanner)

---

## Device Requirements

### Hardware Requirements
- USB 2.0 or higher port
- Windows 7/8/10/11 (for RD service)
- 2GB RAM minimum
- 100MB free disk space

### Software Requirements
- RD Service software (provided by device manufacturer)
- Device drivers (auto-installed with RD service)
- Valid device certificate (pre-installed)

---

## Installation Steps

### Step 1: Install RD Service

1. **Download RD Service** from your device manufacturer:
   - Mantra: [https://www.mantratec.com/downloads](https://www.mantratec.com/downloads)
   - Morpho: [https://www.morpho.com/downloads](https://www.morpho.com/downloads)
   - Startek: [https://www.startek.com/downloads](https://www.startek.com/downloads)
   - Precision: [https://www.precisionbiometric.com/downloads](https://www.precisionbiometric.com/downloads)

2. **Run the installer** as Administrator
3. **Follow installation wizard** (default settings recommended)
4. **Restart computer** after installation

### Step 2: Connect Device

1. **Plug device** into USB port
2. **Wait for driver installation** (automatic)
3. **Check device LED** (should be solid green/blue)
4. **Verify in Device Manager** (Windows):
   - Open Device Manager
   - Look for "Biometric Devices" or "USB Devices"
   - Device should appear without yellow warning icon

### Step 3: Verify RD Service

1. **Check service status**:
   - Open Services (Windows + R → `services.msc`)
   - Look for "RD Service" or manufacturer name
   - Status should be "Running"

2. **Test device connection**:
   - Open browser
   - Navigate to: `http://127.0.0.1:11100/rd/info`
   - Should see XML response with device info

---

## Bank Mitro Configuration

### Step 1: Open AEPS Page

1. Login to Bank Mitro
2. Navigate to **AEPS Transactions** page
3. Look for device selection buttons in top-right corner

### Step 2: Select Capture Mode

- **📱 RD Device** (Default): Uses connected RD device
- **📷 Camera**: Fallback to mobile camera capture

Click the mode button to toggle between modes.

### Step 3: Select Device

1. Click **"Select Device"** button
2. Click **"Refresh"** to scan for devices
3. **Select your device** from the list
4. Verify device shows as **"Ready"** status
5. Click outside dialog to close

### Step 4: Capture Biometric

1. Fill in transaction details (Aadhaar, Mobile, Bank, Amount)
2. Click **"Capture"** button on Fingerprint Scanner
3. **Place finger** on device when prompted
4. Wait for capture (green checkmark appears)
5. Proceed with transaction

---

## Device Ports

RD services typically run on these ports:

- **Primary**: `11100`
- **Secondary**: `11101`
- **Tertiary**: `11200`

Bank Mitro automatically scans all ports to detect devices.

---

## Troubleshooting

### Device Not Detected

**Problem**: "No RD devices detected" error

**Solutions**:
1. ✅ Check USB connection (try different port)
2. ✅ Verify RD service is running (Services → RD Service)
3. ✅ Restart RD service:
   - Open Services
   - Right-click RD Service
   - Click "Restart"
4. ✅ Reinstall RD service software
5. ✅ Check firewall (allow ports 11100-11200)

### Device Shows "Not Ready"

**Problem**: Device detected but status is "Not Ready"

**Solutions**:
1. ✅ Unplug and replug device
2. ✅ Clean device sensor (use soft cloth)
3. ✅ Update device firmware (check manufacturer website)
4. ✅ Check device certificate expiry

### Capture Fails

**Problem**: "Failed to capture biometric" error

**Solutions**:
1. ✅ Clean finger (dry, no moisture)
2. ✅ Press finger firmly on sensor
3. ✅ Try different finger
4. ✅ Check device LED (should be active during capture)
5. ✅ Increase capture timeout (default: 10 seconds)

### Certificate Expired

**Problem**: Device certificate has expired

**Solutions**:
1. ✅ Contact device manufacturer for certificate renewal
2. ✅ Download updated RD service with new certificate
3. ✅ Reinstall RD service

### Port Already in Use

**Problem**: RD service fails to start (port conflict)

**Solutions**:
1. ✅ Close other biometric applications
2. ✅ Check for multiple RD services running
3. ✅ Restart computer
4. ✅ Change RD service port (advanced users)

---

## Testing Device

### Manual Test via Browser

1. **Get Device Info**:
   ```
   http://127.0.0.1:11100/rd/info
   ```
   Should return XML with device details.

2. **Test Capture** (using Postman or similar):
   ```
   POST http://127.0.0.1:11100/rd/capture
   Content-Type: text/xml
   
   <PidOptions ver="1.0">
     <Opts fCount="1" fType="2" iCount="0" pCount="0" format="0" pidVer="2.0" timeout="10000" posh="UNKNOWN" env="P" />
   </PidOptions>
   ```
   Should return PID block XML with biometric data.

### Test in Bank Mitro

1. Open AEPS page
2. Select device
3. Try Balance Enquiry transaction (no amount required)
4. Use test Aadhaar: `999999990019`
5. Capture fingerprint
6. Verify transaction processes successfully

---

## Best Practices

### Device Maintenance
- ✅ Clean sensor daily with soft, lint-free cloth
- ✅ Keep device away from direct sunlight
- ✅ Avoid liquid contact
- ✅ Store in protective case when not in use

### Capture Quality
- ✅ Ensure dry, clean fingers
- ✅ Press firmly but not too hard
- ✅ Center finger on sensor
- ✅ Avoid movement during capture
- ✅ Use different finger if capture fails repeatedly

### Security
- ✅ Keep RD service updated
- ✅ Monitor certificate expiry dates
- ✅ Use only manufacturer-provided software
- ✅ Don't share device with unauthorized users

---

## Camera Fallback

If RD device is unavailable, Bank Mitro supports **camera capture** as fallback:

1. Click **"📷 Camera"** mode button
2. Use mobile device camera to capture fingerprint/iris
3. System validates image quality automatically
4. Proceed with transaction

**Note**: RD device capture is recommended for production use. Camera capture is for backup/testing only.

---

## Technical Details

### PID Block Format

RD devices return biometric data in PID (Personal Identity Data) XML format:

```xml
<PidData>
  <Resp errCode="0" errInfo="Success" fCount="1" fType="0" nmPoints="0" qScore="75" />
  <DeviceInfo dpId="MANTRA.MSIPL" rdsId="MANTRA.WIN.001" rdsVer="1.0.0" mi="MFS100" mc="MIIEGDCCAwCg..." />
  <Skey ci="20250101">encrypted_session_key</Skey>
  <Hmac>hmac_value</Hmac>
  <Data type="X">encrypted_biometric_data</Data>
</PidData>
```

### Biometric Types

- **FMR (Fingerprint Minutiae Record)**: `fType="2"` - Recommended
- **FIR (Finger Image Record)**: `fType="0"` - Image-based
- **IIR (Iris Image Record)**: `iType="0"` - Iris scan

### Quality Score

- **0-40**: Poor quality (retry recommended)
- **41-60**: Fair quality (acceptable)
- **61-80**: Good quality (recommended)
- **81-100**: Excellent quality (ideal)

---

## Support

### Device Issues
Contact your device manufacturer's support team:
- Mantra: support@mantratec.com
- Morpho: support@morpho.com
- Startek: support@startek.com
- Precision: support@precisionbiometric.com

### Bank Mitro Issues
Contact Bank Mitro support:
- Email: support@bankmitro.com
- Phone: 1800-123-4567
- Live Chat: Available 9 AM - 9 PM

---

## FAQ

**Q: Can I use multiple devices simultaneously?**
A: No, select one device at a time. You can switch devices anytime.

**Q: Do I need internet for RD device?**
A: No, RD service runs locally. Internet is only needed for transaction submission.

**Q: How often should I update RD service?**
A: Check for updates monthly. Critical security updates should be installed immediately.

**Q: Can I use RD device on mobile?**
A: RD devices require Windows PC. Use camera capture on mobile devices.

**Q: What if my device certificate expires?**
A: Contact manufacturer for renewal. Device won't work with expired certificate.

**Q: Is camera capture as secure as RD device?**
A: RD devices provide higher security with encrypted PID blocks. Camera capture is for backup only.

---

## Conclusion

Bank Mitro's RD device integration provides professional-grade biometric capture for AEPS transactions. Follow this guide for smooth setup and operation. For additional help, contact support.
