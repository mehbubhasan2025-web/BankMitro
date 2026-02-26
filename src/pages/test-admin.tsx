import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function TestAdminPage() {
  const navigate = useNavigate();
  const [tests, setTests] = useState({
    reactLoaded: false,
    routerLoaded: false,
    apiReachable: false,
    authToken: false,
  });

  useEffect(() => {
    // Test 1: React loaded
    setTests(prev => ({ ...prev, reactLoaded: true }));

    // Test 2: Router loaded
    setTests(prev => ({ ...prev, routerLoaded: true }));

    // Test 3: API reachable
    fetch('/api/super-admin/brands', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    })
      .then(r => {
        setTests(prev => ({ ...prev, apiReachable: r.ok }));
      })
      .catch(() => {
        setTests(prev => ({ ...prev, apiReachable: false }));
      });

    // Test 4: Auth token
    const token = localStorage.getItem('token');
    setTests(prev => ({ ...prev, authToken: !!token }));
  }, []);

  return (
    <div className="min-h-screen bg-background p-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Admin Page Diagnostics</CardTitle>
          <CardDescription>Testing if all components are working</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">System Tests:</h3>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={tests.reactLoaded ? 'text-green-600' : 'text-red-600'}>
                  {tests.reactLoaded ? '✓' : '✗'}
                </span>
                <span>React Loaded</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={tests.routerLoaded ? 'text-green-600' : 'text-red-600'}>
                  {tests.routerLoaded ? '✓' : '✗'}
                </span>
                <span>Router Loaded</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={tests.apiReachable ? 'text-green-600' : 'text-red-600'}>
                  {tests.apiReachable ? '✓' : '✗'}
                </span>
                <span>API Reachable</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={tests.authToken ? 'text-green-600' : 'text-red-600'}>
                  {tests.authToken ? '✓' : '✗'}
                </span>
                <span>Auth Token Present</span>
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-2">
            <h3 className="font-semibold">Navigation Tests:</h3>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => navigate('/super-admin/admins')} size="sm">
                Go to Admin Management
              </Button>
              <Button onClick={() => navigate('/super-admin/brands')} size="sm" variant="outline">
                Go to Brands
              </Button>
              <Button onClick={() => navigate('/dashboard')} size="sm" variant="outline">
                Go to Dashboard
              </Button>
            </div>
          </div>

          <div className="pt-4">
            <h3 className="font-semibold mb-2">Browser Info:</h3>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>User Agent: {navigator.userAgent}</p>
              <p>Window Size: {window.innerWidth} x {window.innerHeight}</p>
              <p>Current URL: {window.location.href}</p>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="font-semibold mb-2 text-yellow-600">If you see this page:</h3>
            <p className="text-sm text-muted-foreground">
              ✓ React is working<br />
              ✓ Routing is working<br />
              ✓ The app is loading correctly<br />
              <br />
              If the Admin Management page shows white screen, try:
              <br />
              1. Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)<br />
              2. Clear browser cache<br />
              3. Open in incognito/private window<br />
              4. Check browser console for errors (F12)
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
