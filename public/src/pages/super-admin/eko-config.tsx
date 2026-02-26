import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Loader2, RefreshCw, Activity } from 'lucide-react';
import { toast } from 'sonner';

interface Brand {
  id: number;
  brandName: string;
  businessName: string;
  ekoDeveloperKey: string | null;
  ekoSecretKey: string | null;
  ekoInitiatorId: string | null;
  ekoUserCode: string | null;
  isActive: boolean;
}

interface ConnectionStatus {
  brandId: number;
  status: 'testing' | 'success' | 'failed' | 'idle';
  message?: string;
  timestamp?: string;
}

export default function EkoConfigPage() {
  const navigate = useNavigate();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectionStatuses, setConnectionStatuses] = useState<Record<number, ConnectionStatus>>({});

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await fetch('/api/super-admin/brands', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.status === 403) {
        toast.error('Access denied');
        navigate('/login');
        return;
      }

      if (!response.ok) {
        throw new Error('Failed to fetch brands');
      }

      const data = await response.json();
      setBrands(data.brands || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
      toast.error('Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async (brandId: number) => {
    setConnectionStatuses((prev) => ({
      ...prev,
      [brandId]: { brandId, status: 'testing' },
    }));

    try {
      const response = await fetch(`/api/super-admin/eko/test-connection/${brandId}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setConnectionStatuses((prev) => ({
          ...prev,
          [brandId]: {
            brandId,
            status: 'success',
            message: data.message || 'Connection successful',
            timestamp: new Date().toISOString(),
          },
        }));
        toast.success(`Eko API connection successful for ${brands.find((b) => b.id === brandId)?.brandName}`);
      } else {
        setConnectionStatuses((prev) => ({
          ...prev,
          [brandId]: {
            brandId,
            status: 'failed',
            message: data.error || 'Connection failed',
            timestamp: new Date().toISOString(),
          },
        }));
        toast.error(data.error || 'Connection test failed');
      }
    } catch (error) {
      console.error('Connection test error:', error);
      setConnectionStatuses((prev) => ({
        ...prev,
        [brandId]: {
          brandId,
          status: 'failed',
          message: 'Network error',
          timestamp: new Date().toISOString(),
        },
      }));
      toast.error('Failed to test connection');
    }
  };

  const hasEkoConfig = (brand: Brand) => {
    return (
      brand.ekoDeveloperKey &&
      brand.ekoSecretKey &&
      brand.ekoInitiatorId &&
      brand.ekoUserCode
    );
  };

  const getStatusBadge = (brandId: number) => {
    const status = connectionStatuses[brandId];
    if (!status || status.status === 'idle') {
      return <Badge variant="outline">Not Tested</Badge>;
    }

    switch (status.status) {
      case 'testing':
        return (
          <Badge variant="outline" className="gap-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            Testing...
          </Badge>
        );
      case 'success':
        return (
          <Badge variant="default" className="gap-1 bg-green-500">
            <CheckCircle2 className="h-3 w-3" />
            Connected
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Failed
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  if (loading) {
    return (
      <SuperAdminDashboard>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </SuperAdminDashboard>
    );
  }

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Eko API Configuration</h1>
          <p className="text-muted-foreground mt-2">
            Test Eko API connections and monitor integration status for each brand
          </p>
        </div>

        {brands.length === 0 ? (
          <Alert>
            <Activity className="h-4 w-4" />
            <AlertDescription>
              No brands configured yet. Create a brand first to manage Eko API settings.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="grid gap-6">
            {brands.map((brand) => {
              const status = connectionStatuses[brand.id];
              const configured = hasEkoConfig(brand);

              return (
                <Card key={brand.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {brand.brandName}
                          {brand.isActive ? (
                            <Badge variant="default">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </CardTitle>
                        <CardDescription>{brand.businessName}</CardDescription>
                      </div>
                      {getStatusBadge(brand.id)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!configured ? (
                      <Alert>
                        <XCircle className="h-4 w-4" />
                        <AlertDescription>
                          Eko API credentials not configured for this brand. Please update brand settings.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Developer Key:</span>
                            <p className="font-mono text-xs mt-1">
                              {brand.ekoDeveloperKey?.substring(0, 20)}...
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">User Code:</span>
                            <p className="font-mono text-xs mt-1">{brand.ekoUserCode}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Initiator ID:</span>
                            <p className="font-mono text-xs mt-1">{brand.ekoInitiatorId}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Secret Key:</span>
                            <p className="font-mono text-xs mt-1">
                              {brand.ekoSecretKey?.substring(0, 20)}...
                            </p>
                          </div>
                        </div>

                        {status && status.message && (
                          <Alert variant={status.status === 'success' ? 'default' : 'destructive'}>
                            <AlertDescription>
                              <div className="flex items-start justify-between">
                                <span>{status.message}</span>
                                {status.timestamp && (
                                  <span className="text-xs text-muted-foreground">
                                    {formatTimestamp(status.timestamp)}
                                  </span>
                                )}
                              </div>
                            </AlertDescription>
                          </Alert>
                        )}

                        <div className="flex gap-2">
                          <Button
                            onClick={() => testConnection(brand.id)}
                            disabled={status?.status === 'testing'}
                            className="gap-2"
                          >
                            {status?.status === 'testing' ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Testing...
                              </>
                            ) : (
                              <>
                                <RefreshCw className="h-4 w-4" />
                                Test Connection
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => navigate('/super-admin/brands')}
                          >
                            Edit Credentials
                          </Button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </SuperAdminDashboard>
  );
}
