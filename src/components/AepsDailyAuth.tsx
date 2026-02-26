import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Fingerprint, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface AepsDailyAuthProps {
  userId: number;
  onAuthSuccess: () => void;
  onAuthSkip?: () => void;
}

export default function AepsDailyAuth({ userId, onAuthSuccess, onAuthSkip }: AepsDailyAuthProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [error, setError] = useState('');

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, [userId]);

  const checkAuthStatus = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/aeps/daily-auth?userId=${userId}`);
      const result = await response.json();

      if (result.success && result.data) {
        if (result.data.needsOnboarding) {
          setNeedsOnboarding(true);
          setOpen(true);
        } else if (!result.data.authenticated) {
          setOpen(true);
        } else {
          // Already authenticated
          onAuthSuccess();
        }
      }
    } catch (error) {
      console.error('Failed to check auth status:', error);
      toast.error('Failed to check authentication status');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthenticate = async () => {
    try {
      setAuthenticating(true);
      setError('');

      // For now, use mock biometric data
      // In production, this would capture from RD device
      const mockBiometricData = 'MOCK_BIOMETRIC_DATA_' + Date.now();

      const response = await fetch('/api/aeps/daily-auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          biometricData: mockBiometricData,
          biometricType: 'FMR',
          latitude: '0.0',
          longitude: '0.0',
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('Daily authentication successful!');
        setOpen(false);
        onAuthSuccess();
      } else {
        setError(result.error || result.message || 'Authentication failed');
        toast.error(result.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setError('Failed to authenticate. Please try again.');
      toast.error('Authentication failed');
    } finally {
      setAuthenticating(false);
    }
  };

  const handleSkip = () => {
    setOpen(false);
    if (onAuthSkip) {
      onAuthSkip();
    }
  };

  if (loading) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Fingerprint className="h-5 w-5 text-primary" />
            {needsOnboarding ? 'AEPS Service Not Activated' : 'Daily Authentication Required'}
          </DialogTitle>
          <DialogDescription>
            {needsOnboarding
              ? 'Please complete AEPS onboarding before performing transactions.'
              : 'For security, AEPS requires daily biometric authentication before transactions.'}
          </DialogDescription>
        </DialogHeader>

        {needsOnboarding ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              AEPS service is not activated for your account. Please complete the onboarding process
              first by clicking the "Activate AEPS" button on the AEPS page.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4">
            {/* Info */}
            <Alert>
              <Fingerprint className="h-4 w-4" />
              <AlertDescription>
                Click "Authenticate Now" to complete your daily biometric authentication. This
                authentication is valid for today only.
              </AlertDescription>
            </Alert>

            {/* Error Message */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Note:</strong> In production, this will capture your fingerprint using an RD
                device. For testing, a mock authentication is used.
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          {needsOnboarding ? (
            <Button onClick={handleSkip} variant="outline">
              Go to Onboarding
            </Button>
          ) : (
            <>
              <Button onClick={handleSkip} variant="outline" disabled={authenticating}>
                Skip for Now
              </Button>
              <Button onClick={handleAuthenticate} disabled={authenticating}>
                {authenticating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {authenticating ? 'Authenticating...' : 'Authenticate Now'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
