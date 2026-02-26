import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * PAN Card Page - Redirects to Digital Service Point
 * Opens https://digitalservicepoint.in/ in a new tab and redirects back to dashboard
 */
export default function PanCardPage() {
  useEffect(() => {
    // Open Digital Service Point in new tab
    window.open('https://digitalservicepoint.in/', '_blank');
    
    // Redirect back to dashboard after a short delay
    const timer = setTimeout(() => {
      window.location.href = '/dashboard';
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground">Opening PAN Card Service...</p>
      </div>
    </div>
  );
}
