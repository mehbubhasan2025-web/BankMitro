import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Globe,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';

interface Domain {
  id: number;
  domain: string;
  brandId: number;
  brandName: string;
  status: 'pending' | 'active' | 'failed';
  sslEnabled: boolean;
  verifiedAt: string | null;
  dnsRecords: string | null;
  createdAt: string;
  updatedAt: string;
}

interface DNSRecord {
  type: string;
  name: string;
  value: string;
  ttl: string;
  purpose?: string;
}

export default function DomainManagementPage() {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showDNSDialog, setShowDNSDialog] = useState(false);
  const [showSSLDialog, setShowSSLDialog] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [verifying, setVerifying] = useState<number | null>(null);
  const [enablingSSL, setEnablingSSL] = useState<number | null>(null);
  const [sslInstructions, setSSLInstructions] = useState<any>(null);
  const [formData, setFormData] = useState({
    domain: '',
    brandId: '',
  });

  // Static IP for DNS configuration
  const STATIC_IP = '160.153.0.194';

  // DNS records template
  const getDNSRecords = (domainData: Domain): DNSRecord[] => {
    const records: DNSRecord[] = [];
    
    // Parse DNS records from domain data
    let dnsRecordsData = null;
    try {
      dnsRecordsData = domainData.dnsRecords ? JSON.parse(domainData.dnsRecords) : null;
    } catch (e) {
      console.error('Failed to parse DNS records:', e);
    }

    // Add TXT verification record (REQUIRED - First priority)
    if (dnsRecordsData?.verificationToken) {
      records.push({
        type: 'TXT',
        name: '_bankmitro-verification',
        value: dnsRecordsData.verificationToken,
        ttl: '3600',
        purpose: '✅ REQUIRED - Domain ownership verification',
      });
    }

    // Add A records
    records.push(
      {
        type: 'A',
        name: '@',
        value: STATIC_IP,
        ttl: '3600',
        purpose: 'Point root domain to server',
      },
      {
        type: 'A',
        name: 'www',
        value: STATIC_IP,
        ttl: '3600',
        purpose: 'Point www subdomain to server',
      }
    );

    return records;
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  const fetchDomains = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/super-admin/domains');
      if (!response.ok) {
        throw new Error('Failed to fetch domains');
      }
      const data = await response.json();
      setDomains(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch domains:', error);
      toast.error('Failed to load domains');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/super-admin/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.id) {
        toast.success('Domain Added', {
          description: 'Domain has been added. Please configure DNS records.',
        });
        setShowAddDialog(false);
        setFormData({ domain: '', brandId: '' });
        fetchDomains();
      } else {
        toast.error('Failed to add domain', {
          description: data.message || data.error || 'Please try again',
        });
      }
    } catch (error) {
      console.error('Add domain error:', error);
      toast.error('Failed to add domain');
    }
  };

  const handleVerifyDomain = async (domainId: number) => {
    try {
      setVerifying(domainId);
      const response = await fetch(`/api/super-admin/domains/${domainId}/verify`, {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success('Domain Verified', {
          description: data.message || 'DNS records are configured correctly.',
        });
        
        // Show next steps
        if (data.nextSteps && data.nextSteps.length > 0) {
          console.log('Next steps:', data.nextSteps);
        }
        
        fetchDomains();
      } else {
        // Show detailed error with troubleshooting
        const errorMessage = data.message || 'DNS records not found';
        const troubleshooting = data.details?.troubleshooting || [];
        
        toast.error('Verification Failed', {
          description: errorMessage,
          duration: 5000,
        });
        
        if (troubleshooting.length > 0) {
          console.log('Troubleshooting steps:', troubleshooting);
        }
        
        fetchDomains();
      }
    } catch (error) {
      console.error('Verify domain error:', error);
      toast.error('Failed to verify domain');
    } finally {
      setVerifying(null);
    }
  };

  const handleEnableSSL = async (domain: Domain) => {
    try {
      setEnablingSSL(domain.id);
      const response = await fetch(`/api/super-admin/domains/${domain.id}/enable-ssl`, {
        method: 'POST',
      });

      const data = await response.json();

      if (data.manualSteps) {
        // Show manual instructions
        setSSLInstructions(data);
        setSelectedDomain(domain);
        setShowSSLDialog(true);
      } else if (data.success) {
        toast.success('SSL Enabled', {
          description: 'SSL certificate has been installed successfully.',
        });
        fetchDomains();
      } else {
        toast.error('SSL Setup Required', {
          description: data.message || 'Manual SSL configuration needed.',
        });
      }
    } catch (error) {
      console.error('Enable SSL error:', error);
      toast.error('Failed to enable SSL');
    } finally {
      setEnablingSSL(null);
    }
  };

  const handleMarkSSLEnabled = async (domainId: number) => {
    try {
      const response = await fetch(`/api/super-admin/domains/${domainId}/mark-ssl-enabled`, {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success('SSL Verified', {
          description: 'SSL certificate is active and working.',
        });
        setShowSSLDialog(false);
        fetchDomains();
      } else {
        toast.error('SSL Verification Failed', {
          description: data.message || 'Unable to verify SSL certificate.',
        });
        
        if (data.details?.troubleshooting) {
          console.log('SSL Troubleshooting:', data.details.troubleshooting);
        }
      }
    } catch (error) {
      console.error('Mark SSL enabled error:', error);
      toast.error('Failed to verify SSL');
    }
  };

  const handleDeleteDomain = async (domainId: number) => {
    if (!confirm('Are you sure you want to delete this domain?')) return;

    try {
      const response = await fetch(`/api/super-admin/domains/${domainId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Domain deleted successfully');
        fetchDomains();
      } else {
        const data = await response.json();
        toast.error('Failed to delete domain', {
          description: data.message || data.error,
        });
      }
    } catch (error) {
      console.error('Delete domain error:', error);
      toast.error('Failed to delete domain');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const showDNSInstructions = (domain: Domain) => {
    setSelectedDomain(domain);
    setShowDNSDialog(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-green-500">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="secondary">
            <AlertCircle className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Domain Management</h1>
            <p className="text-muted-foreground mt-2">
              Manage white-label custom domains and DNS configuration
            </p>
          </div>
          <Button onClick={() => setShowAddDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Domain
          </Button>
        </div>

        {/* Static IP Info */}
        <Alert>
          <Globe className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div>
                <strong>Static IP Address:</strong> {STATIC_IP}
                <p className="text-sm text-muted-foreground mt-1">
                  Point your domain's A records to this IP address
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(STATIC_IP)}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy IP
              </Button>
            </div>
          </AlertDescription>
        </Alert>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Domains ({domains.length})</TabsTrigger>
            <TabsTrigger value="active">
              Active ({domains.filter((d) => d.status === 'active').length})
            </TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({domains.filter((d) => d.status === 'pending').length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Domains</CardTitle>
                <CardDescription>
                  Manage all custom domains for white-label brands
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : domains.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No domains configured yet. Add your first domain to get started.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Domain</TableHead>
                          <TableHead>Brand</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>SSL</TableHead>
                          <TableHead>Verified</TableHead>
                          <TableHead>Added</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {domains.map((domain) => (
                          <TableRow key={domain.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4 text-muted-foreground" />
                                {domain.domain}
                              </div>
                            </TableCell>
                            <TableCell>{domain.brandName}</TableCell>
                            <TableCell>{getStatusBadge(domain.status)}</TableCell>
                            <TableCell>
                              {domain.sslEnabled ? (
                                <Badge variant="outline" className="bg-green-50 text-green-700">
                                  <ShieldCheck className="h-3 w-3 mr-1" />
                                  Enabled
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-gray-500">
                                  <Shield className="h-3 w-3 mr-1" />
                                  Disabled
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {domain.verifiedAt ? (
                                <span className="text-sm text-green-600">
                                  {new Date(domain.verifiedAt).toLocaleDateString()}
                                </span>
                              ) : (
                                <span className="text-sm text-muted-foreground">Not verified</span>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(domain.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => showDNSInstructions(domain)}
                                  title="View DNS Records"
                                >
                                  <ExternalLink className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleVerifyDomain(domain.id)}
                                  disabled={verifying === domain.id}
                                  title="Verify DNS"
                                >
                                  {verifying === domain.id ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <RefreshCw className="h-4 w-4" />
                                  )}
                                </Button>
                                {domain.status === 'active' && !domain.sslEnabled && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEnableSSL(domain)}
                                    disabled={enablingSSL === domain.id}
                                    title="Enable SSL"
                                    className="text-blue-600 hover:text-blue-700"
                                  >
                                    {enablingSSL === domain.id ? (
                                      <RefreshCw className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Shield className="h-4 w-4" />
                                    )}
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteDomain(domain.id)}
                                  title="Delete Domain"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="active">
            <Card>
              <CardHeader>
                <CardTitle>Active Domains</CardTitle>
                <CardDescription>Domains with verified DNS and active SSL</CardDescription>
              </CardHeader>
              <CardContent>
                {domains.filter((d) => d.status === 'active').length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No active domains yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {domains
                      .filter((d) => d.status === 'active')
                      .map((domain) => (
                        <div
                          key={domain.id}
                          className="flex items-center justify-between p-4 border rounded-lg"
                        >
                          <div>
                            <div className="font-medium">{domain.domain}</div>
                            <div className="text-sm text-muted-foreground">{domain.brandName}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(domain.status)}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`https://${domain.domain}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Visit
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle>Pending Domains</CardTitle>
                <CardDescription>Domains awaiting DNS verification</CardDescription>
              </CardHeader>
              <CardContent>
                {domains.filter((d) => d.status === 'pending').length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No pending domains.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {domains
                      .filter((d) => d.status === 'pending')
                      .map((domain) => (
                        <div
                          key={domain.id}
                          className="flex items-center justify-between p-4 border rounded-lg bg-yellow-50/50"
                        >
                          <div>
                            <div className="font-medium">{domain.domain}</div>
                            <div className="text-sm text-muted-foreground">{domain.brandName}</div>
                            <div className="text-sm text-yellow-600 mt-1">
                              Configure DNS records to activate
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => showDNSInstructions(domain)}
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              DNS Setup
                            </Button>
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleVerifyDomain(domain.id)}
                              disabled={verifying === domain.id}
                            >
                              {verifying === domain.id ? (
                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                              ) : (
                                <RefreshCw className="h-4 w-4 mr-2" />
                              )}
                              Verify
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Add Domain Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Custom Domain</DialogTitle>
              <DialogDescription>
                Add a custom domain for white-label branding. You'll need to configure DNS records
                after adding.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddDomain}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="domain">Domain Name *</Label>
                  <Input
                    id="domain"
                    placeholder="example.com"
                    value={formData.domain}
                    onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter domain without http:// or https://
                  </p>
                </div>
                <div>
                  <Label htmlFor="brandId">Brand ID *</Label>
                  <Input
                    id="brandId"
                    type="number"
                    placeholder="1"
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    The brand ID to associate with this domain
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Domain</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* DNS Instructions Dialog */}
        <Dialog open={showDNSDialog} onOpenChange={setShowDNSDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>DNS Configuration for {selectedDomain?.domain}</DialogTitle>
              <DialogDescription>
                Add these DNS records to your domain registrar to point your domain to Bank Mitro.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Alert className="border-blue-500 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-900">
                  <strong>Important:</strong> The TXT verification record is REQUIRED for domain ownership verification.
                  Add this record first before proceeding with A records.
                </AlertDescription>
              </Alert>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  DNS changes can take 24-48 hours to propagate globally. After adding these records,
                  click the Verify button to check if they're configured correctly.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Step 1: Login to your domain registrar</h4>
                  <p className="text-sm text-muted-foreground">
                    Go to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.) and find the
                    DNS management section.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Step 2: Add these DNS records</h4>
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Value</TableHead>
                          <TableHead>TTL</TableHead>
                          <TableHead>Purpose</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedDomain &&
                          getDNSRecords(selectedDomain).map((record, index) => (
                            <TableRow key={index} className={record.type === 'TXT' ? 'bg-blue-50' : ''}>
                              <TableCell className="font-mono text-sm font-semibold">{record.type}</TableCell>
                              <TableCell className="font-mono text-sm">{record.name}</TableCell>
                              <TableCell className="font-mono text-xs break-all max-w-xs">{record.value}</TableCell>
                              <TableCell className="font-mono text-sm">{record.ttl}</TableCell>
                              <TableCell className="text-sm">{record.purpose || '-'}</TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => copyToClipboard(record.value)}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Step 3: Wait for DNS propagation</h4>
                  <p className="text-sm text-muted-foreground">
                    DNS changes typically take 1-2 hours but can take up to 48 hours. You can check
                    the status using online DNS lookup tools.
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Step 4: Verify configuration</h4>
                  <p className="text-sm text-muted-foreground">
                    Once DNS records are added, click the Verify button in the domain list to check
                    if everything is configured correctly.
                  </p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDNSDialog(false)}>
                Close
              </Button>
              {selectedDomain && (
                <Button onClick={() => handleVerifyDomain(selectedDomain.id)}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Verify Now
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* SSL Instructions Dialog */}
        <Dialog open={showSSLDialog} onOpenChange={setShowSSLDialog}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Enable SSL Certificate for {selectedDomain?.domain}
              </DialogTitle>
              <DialogDescription>
                Follow these steps to enable HTTPS for your domain
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {sslInstructions && (
                <>
                  <Alert className="border-blue-500 bg-blue-50">
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-900">
                      <strong>Manual Setup Required:</strong> SSL certificates require server access.
                      Follow the instructions below to enable HTTPS.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Option 1: Let's Encrypt (Recommended)</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Free SSL certificate with automatic renewal
                      </p>
                      
                      <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                        <div className="mb-2 text-gray-400"># SSH into your server and run:</div>
                        <div className="text-green-400">{sslInstructions.command}</div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <p className="font-medium text-sm">Step-by-step:</p>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                          {sslInstructions.instructions
                            .filter((i: string) => i.trim().match(/^\d+\./))
                            .map((instruction: string, index: number) => (
                              <li key={index} className="ml-4">
                                {instruction.replace(/^\d+\.\s*/, '')}
                              </li>
                            ))}
                        </ol>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-lg mb-2">Option 2: Cloudflare SSL (Easiest)</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        No server configuration needed, instant activation
                      </p>
                      
                      <ol className="list-decimal list-inside space-y-2 text-sm">
                        <li className="ml-4">
                          <strong>Add domain to Cloudflare:</strong>
                          <br />
                          <span className="text-muted-foreground">Sign up at cloudflare.com and add your domain</span>
                        </li>
                        <li className="ml-4">
                          <strong>Update nameservers:</strong>
                          <br />
                          <span className="text-muted-foreground">Change nameservers at your registrar to Cloudflare's</span>
                        </li>
                        <li className="ml-4">
                          <strong>Enable SSL:</strong>
                          <br />
                          <span className="text-muted-foreground">Go to SSL/TLS → Overview → Select "Full" or "Flexible"</span>
                        </li>
                        <li className="ml-4">
                          <strong>Wait for activation:</strong>
                          <br />
                          <span className="text-muted-foreground">SSL will be active within 24 hours</span>
                        </li>
                      </ol>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-lg mb-2">After SSL Setup</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Once SSL is installed, verify it's working:
                      </p>
                      
                      <div className="space-y-2">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                          <div className="text-sm">
                            <strong>Test in browser:</strong> Visit https://{selectedDomain?.domain}
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                          <div className="text-sm">
                            <strong>Check certificate:</strong> Look for padlock icon in address bar
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                          <div className="text-sm">
                            <strong>Verify auto-renewal:</strong> Run <code className="bg-gray-100 px-1 rounded">sudo certbot renew --dry-run</code>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Alert className="border-green-500 bg-green-50">
                      <ShieldCheck className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-900">
                        <strong>After SSL is working:</strong> Click the "Verify & Enable SSL" button below to mark it as enabled in the system.
                      </AlertDescription>
                    </Alert>
                  </div>
                </>
              )}
            </div>
            <DialogFooter className="flex justify-between items-center">
              <Button variant="outline" onClick={() => setShowSSLDialog(false)}>
                Close
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (sslInstructions?.command) {
                      copyToClipboard(sslInstructions.command);
                    }
                  }}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Command
                </Button>
                {selectedDomain && (
                  <Button
                    onClick={() => handleMarkSSLEnabled(selectedDomain.id)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <ShieldCheck className="h-4 w-4 mr-2" />
                    Verify & Enable SSL
                  </Button>
                )}
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </SuperAdminDashboard>
  );
}
