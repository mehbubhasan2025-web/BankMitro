import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Smartphone, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ApkDownloadButtonProps {
  variant?: 'default' | 'ghost' | 'outline';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  showText?: boolean;
  className?: string;
}

export function ApkDownloadButton({
  variant = 'outline',
  size = 'default',
  showText = true,
  className = '',
}: ApkDownloadButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [_isPWAInstallable, setIsPWAInstallable] = useState(false);

  useEffect(() => {
    // Listen for the beforeinstallprompt event
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsPWAInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      
      // Check if running on mobile
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );

      if (!isMobile) {
        toast.info('APK is for Android devices', {
          description: 'Please open this link on your Android device to download the app.',
        });
      }

      // Trigger APK download
      const response = await fetch('/api/download/apk');
      
      if (response.status === 404) {
        await response.json();
        toast.error('APK Not Available', {
          description: 'The APK file needs to be built first. Please contact support or use Quick Install instead.',
          duration: 6000,
        });
        setIsDownloading(false);
        return;
      }
      
      if (!response.ok) {
        throw new Error('Failed to download APK');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'BankMitro.apk';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('APK Download Started', {
        description: 'Bank Mitro app is downloading. Check your downloads folder.',
      });

      setIsDialogOpen(false);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Download Failed', {
        description: 'Unable to download APK. Please try again later.',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      // Show the install prompt
      deferredPrompt.prompt();
      
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        toast.success('App Installing', {
          description: 'Bank Mitro is being installed on your device.',
        });
      } else {
        toast.info('Installation Cancelled', {
          description: 'You can install the app later from the menu.',
        });
      }
      
      // Clear the deferredPrompt
      setDeferredPrompt(null);
      setIsPWAInstallable(false);
    } else {
      // Fallback for browsers that don't support beforeinstallprompt
      toast.info('Install Bank Mitro', {
        description: 'Tap the menu button (⋮) and select "Add to Home Screen" or "Install App" to install.',
        duration: 6000,
      });
    }
    setIsDialogOpen(false);
  };

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsDialogOpen(true)}
        className={className}
      >
        <Smartphone className="h-4 w-4" />
        {showText && <span className="ml-2">Install App</span>}
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Install Bank Mitro App
            </DialogTitle>
            <DialogDescription>
              Choose how you want to install Bank Mitro on your device
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-4">
            {/* PWA Installation */}
            <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm mb-1">Quick Install (Recommended)</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Install directly from your browser. No download needed. Works on all devices.
                  </p>
                  <Button
                    size="sm"
                    onClick={handleInstallPWA}
                    className="w-full"
                  >
                    Install Now
                  </Button>
                </div>
              </div>
            </div>

            {/* APK Download */}
            <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-orange-500/10 flex items-center justify-center flex-shrink-0">
                  <Download className="h-5 w-5 text-orange-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm mb-1">Download APK</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Download the Android app package. Requires enabling "Install from Unknown Sources".
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="w-full"
                  >
                    {isDownloading ? (
                      <>
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download APK
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
            <p className="font-medium mb-1">Installation Steps:</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Download the APK file</li>
              <li>Open the downloaded file</li>
              <li>Enable "Install from Unknown Sources" if prompted</li>
              <li>Tap "Install" and wait for completion</li>
              <li>Open Bank Mitro from your app drawer</li>
            </ol>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
