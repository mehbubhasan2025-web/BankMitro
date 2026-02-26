import RetailerDashboard from '@/layouts/RetailerDashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Fingerprint } from 'lucide-react';

export default function AepsTestPage() {
  return (
    <RetailerDashboard>
      <div className="p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fingerprint className="h-6 w-6" />
              AEPS Test Page
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-lg">✅ AEPS page is loading successfully!</p>
              <p className="text-muted-foreground">
                This is a simplified test version to verify routing is working.
              </p>
              <Button onClick={() => alert('Button clicked!')}>Test Button</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </RetailerDashboard>
  );
}
