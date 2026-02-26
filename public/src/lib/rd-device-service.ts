/**
 * RD (Registered Device) Service for Biometric Capture
 * Supports all Eko-accepted RD devices:
 * - Mantra (MFS100, MFS110, L1, etc.)
 * - Morpho (MSO 1300, MSO 1350, etc.)
 * - Startek (FM220, FM220U, etc.)
 * - Precision (PB510, PB1000, etc.)
 * - Cogent (CSD200, etc.)
 * - SecuGen (Hamster Pro, etc.)
 */

export interface RDDeviceInfo {
  deviceId: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  status: 'READY' | 'NOT_READY' | 'BUSY' | 'ERROR';
  certificateExpiry?: string;
  firmwareVersion?: string;
}

export interface BiometricCapture {
  pidData: string; // PID block XML
  biometricType: 'FMR' | 'FIR'; // Fingerprint Minutiae Record or Finger Image Record
  deviceInfo: RDDeviceInfo;
  timestamp: number;
  quality: number; // 0-100
}

export interface RDDeviceConfig {
  manufacturer: string;
  ports: number[]; // HTTP ports to try
  endpoints: {
    deviceInfo: string;
    capture: string;
  };
}

// Eko-accepted RD device configurations
const RD_DEVICE_CONFIGS: RDDeviceConfig[] = [
  {
    manufacturer: 'Mantra',
    ports: [11100, 11101, 11200],
    endpoints: {
      deviceInfo: '/rd/info',
      capture: '/rd/capture',
    },
  },
  {
    manufacturer: 'Morpho',
    ports: [11100, 11101, 11200],
    endpoints: {
      deviceInfo: '/rd/info',
      capture: '/rd/capture',
    },
  },
  {
    manufacturer: 'Startek',
    ports: [11100, 11101, 11200],
    endpoints: {
      deviceInfo: '/rd/info',
      capture: '/rd/capture',
    },
  },
  {
    manufacturer: 'Precision',
    ports: [11100, 11101, 11200],
    endpoints: {
      deviceInfo: '/rd/info',
      capture: '/rd/capture',
    },
  },
  {
    manufacturer: 'Cogent',
    ports: [11100, 11101, 11200],
    endpoints: {
      deviceInfo: '/rd/info',
      capture: '/rd/capture',
    },
  },
  {
    manufacturer: 'SecuGen',
    ports: [11100, 11101, 11200],
    endpoints: {
      deviceInfo: '/rd/info',
      capture: '/rd/capture',
    },
  },
];

class RDDeviceService {
  private detectedDevices: RDDeviceInfo[] = [];
  private activeDevice: RDDeviceInfo | null = null;

  /**
   * Detect all connected RD devices
   */
  async detectDevices(): Promise<RDDeviceInfo[]> {
    this.detectedDevices = [];

    for (const config of RD_DEVICE_CONFIGS) {
      for (const port of config.ports) {
        try {
          const url = `http://127.0.0.1:${port}${config.endpoints.deviceInfo}`;
          const response = await fetch(url, {
            method: 'DEVICEINFO',
            headers: {
              'Content-Type': 'text/xml',
            },
          });

          if (response.ok) {
            const xmlText = await response.text();
            const deviceInfo = this.parseDeviceInfo(xmlText, config.manufacturer, port);
            if (deviceInfo) {
              this.detectedDevices.push(deviceInfo);
            }
          }
        } catch (error) {
          // Device not found on this port, continue
          console.debug(`No ${config.manufacturer} device on port ${port}`);
        }
      }
    }

    return this.detectedDevices;
  }

  /**
   * Parse device info XML response
   */
  private parseDeviceInfo(xmlText: string, manufacturer: string, port: number): RDDeviceInfo | null {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

      // Check for parsing errors
      const parserError = xmlDoc.querySelector('parsererror');
      if (parserError) {
        console.error('XML parsing error:', parserError.textContent);
        return null;
      }

      // Extract device information
      const deviceIdElement = xmlDoc.querySelector('DeviceInfo > additional_info > Param[name="srno"]');
      const modelElement = xmlDoc.querySelector('DeviceInfo > additional_info > Param[name="model"]');
      const statusElement = xmlDoc.querySelector('DeviceInfo > additional_info > Param[name="status"]');
      const certExpiryElement = xmlDoc.querySelector('DeviceInfo > additional_info > Param[name="certExpiry"]');
      const firmwareElement = xmlDoc.querySelector('DeviceInfo > additional_info > Param[name="fwVersion"]');

      const deviceId = deviceIdElement?.getAttribute('value') || `${manufacturer}-${port}`;
      const model = modelElement?.getAttribute('value') || 'Unknown Model';
      const status = statusElement?.getAttribute('value') || 'READY';
      const certExpiry = certExpiryElement?.getAttribute('value');
      const firmwareVersion = firmwareElement?.getAttribute('value');

      return {
        deviceId,
        model,
        manufacturer,
        serialNumber: deviceId,
        status: this.mapStatus(status),
        certificateExpiry: certExpiry || undefined,
        firmwareVersion: firmwareVersion || undefined,
      };
    } catch (error) {
      console.error('Error parsing device info:', error);
      return null;
    }
  }

  /**
   * Map device status string to enum
   */
  private mapStatus(status: string): 'READY' | 'NOT_READY' | 'BUSY' | 'ERROR' {
    const statusUpper = status.toUpperCase();
    if (statusUpper.includes('READY')) return 'READY';
    if (statusUpper.includes('BUSY')) return 'BUSY';
    if (statusUpper.includes('ERROR')) return 'ERROR';
    return 'NOT_READY';
  }

  /**
   * Select active device
   */
  selectDevice(deviceId: string): boolean {
    const device = this.detectedDevices.find((d) => d.deviceId === deviceId);
    if (device) {
      this.activeDevice = device;
      return true;
    }
    return false;
  }

  /**
   * Get active device
   */
  getActiveDevice(): RDDeviceInfo | null {
    return this.activeDevice;
  }

  /**
   * Capture biometric data
   */
  async captureBiometric(
    biometricType: 'FMR' | 'FIR' = 'FMR',
    timeout: number = 10000
  ): Promise<BiometricCapture> {
    if (!this.activeDevice) {
      throw new Error('No active device selected. Please detect and select a device first.');
    }

    // Find the port for this device
    const port = this.findDevicePort(this.activeDevice);
    if (!port) {
      throw new Error('Could not determine device port');
    }

    // Build capture request XML
    const captureXML = this.buildCaptureRequest(biometricType, timeout);

    try {
      const url = `http://127.0.0.1:${port}/rd/capture`;
      const response = await fetch(url, {
        method: 'CAPTURE',
        headers: {
          'Content-Type': 'text/xml',
        },
        body: captureXML,
      });

      if (!response.ok) {
        throw new Error(`Device capture failed: ${response.statusText}`);
      }

      const pidXML = await response.text();
      const quality = this.extractQuality(pidXML);

      return {
        pidData: pidXML,
        biometricType,
        deviceInfo: this.activeDevice,
        timestamp: Date.now(),
        quality,
      };
    } catch (error) {
      console.error('Biometric capture error:', error);
      throw new Error(`Failed to capture biometric: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Find port for a specific device
   */
  private findDevicePort(device: RDDeviceInfo): number | null {
    const config = RD_DEVICE_CONFIGS.find((c) => c.manufacturer === device.manufacturer);
    if (!config) return null;

    // Return first port (in production, you'd store the actual port during detection)
    return config.ports[0];
  }

  /**
   * Build capture request XML
   */
  private buildCaptureRequest(biometricType: 'FMR' | 'FIR', timeout: number): string {
    const pidOptions = `
      <PidOptions ver="1.0">
        <Opts fCount="1" fType="${biometricType === 'FMR' ? '2' : '0'}" iCount="0" pCount="0" format="0" pidVer="2.0" timeout="${timeout}" posh="UNKNOWN" env="P" />
        <CustOpts>
          <Param name="mantrakey" value="" />
        </CustOpts>
      </PidOptions>
    `;
    return pidOptions.trim();
  }

  /**
   * Extract quality score from PID XML
   */
  private extractQuality(pidXML: string): number {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(pidXML, 'text/xml');
      const qualityElement = xmlDoc.querySelector('Resp > qScore');
      if (qualityElement) {
        return parseInt(qualityElement.textContent || '0', 10);
      }
    } catch (error) {
      console.error('Error extracting quality:', error);
    }
    return 0;
  }

  /**
   * Get list of detected devices
   */
  getDetectedDevices(): RDDeviceInfo[] {
    return this.detectedDevices;
  }

  /**
   * Check if device is ready
   */
  isDeviceReady(): boolean {
    return this.activeDevice?.status === 'READY';
  }
}

// Export singleton instance
export const rdDeviceService = new RDDeviceService();
