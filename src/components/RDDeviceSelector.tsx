import { useState, useEffect } from 'react';
import { rdDeviceService, type RDDeviceInfo } from '@/lib/rd-device-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Usb, RefreshCw, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface RDDeviceSelectorProps {
  onDeviceSelected?: (device: RDDeviceInfo) => void;
}

export default function RDDeviceSelector({ onDeviceSelected }: RDDeviceSelectorProps) {
  const [devices, setDevices] = useState<RDDeviceInfo[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<RDDeviceInfo | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    detectDevices();
  }, []);

  const detectDevices = async () => {
    setIsDetecting(true);
    setError(null);

    try {
      const detectedDevices = await rdDeviceService.detectDevices();
      setDevices(detectedDevices);

      if (detectedDevices.length === 0) {
        setError('No RD devices detected. Please ensure your device is connected and the RD service is running.');
      } else if (detectedDevices.length === 1) {
        // Auto-select if only one device
        handleSelectDevice(detectedDevices[0]);
      }
    } catch (err) {
      setError('Failed to detect devices. Please check your device connection.');
      console.error('Device detection error:', err);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleSelectDevice = (device: RDDeviceInfo) => {
    rdDeviceService.selectDevice(device.deviceId);
    setSelectedDevice(device);
    onDeviceSelected?.(device);
  };

  const getStatusBadge = (status: RDDeviceInfo['status']) => {
    switch (status) {
      case 'READY':
        return (
          <Badge variant="default" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Ready
          </Badge>
        );
      case 'BUSY':
        return (
          <Badge variant="secondary" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Busy
          </Badge>
        );
      case 'ERROR':
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Error
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="gap-1">
            <XCircle className="h-3 w-3" />
            Not Ready
          </Badge>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Usb className="h-5 w-5" />
              RD Device Selection
            </CardTitle>
            <CardDescription>Select your biometric device for AEPS transactions</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={detectDevices}
            disabled={isDetecting}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isDetecting ? 'animate-spin' : ''}`} />
            {isDetecting ? 'Detecting...' : 'Refresh'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {devices.length === 0 && !isDetecting && !error && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No devices detected. Click "Refresh" to scan for connected RD devices.
            </AlertDescription>
          </Alert>
        )}

        {devices.length > 0 && (
          <div className="space-y-3">
            {devices.map((device) => (
              <Card
                key={device.deviceId}
                className={`cursor-pointer transition-all ${
                  selectedDevice?.deviceId === device.deviceId
                    ? 'border-primary bg-primary/5'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => handleSelectDevice(device)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{device.manufacturer}</h4>
                        {getStatusBadge(device.status)}
                        {selectedDevice?.deviceId === device.deviceId && (
                          <Badge variant="default" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Selected
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{device.model}</p>
                      <div className="text-xs text-muted-foreground space-y-1 mt-2">
                        <div>Serial: {device.serialNumber}</div>
                        {device.firmwareVersion && <div>Firmware: {device.firmwareVersion}</div>}
                        {device.certificateExpiry && (
                          <div>Certificate Expiry: {device.certificateExpiry}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {selectedDevice && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>
              <strong>{selectedDevice.manufacturer} {selectedDevice.model}</strong> is ready for biometric capture.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
