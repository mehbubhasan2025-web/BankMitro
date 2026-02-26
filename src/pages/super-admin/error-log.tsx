import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Download, RefreshCw, AlertTriangle, XCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface ErrorLog {
  id: number;
  errorType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  service: string;
  errorMessage: string;
  stackTrace?: string;
  userId?: number;
  userName?: string;
  endpoint: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export default function ErrorLog() {
  const [errors, setErrors] = useState<ErrorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchErrors();
  }, [currentPage, severityFilter, serviceFilter]);

  const fetchErrors = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '50',
        ...(severityFilter !== 'all' && { severity: severityFilter }),
        ...(serviceFilter !== 'all' && { service: serviceFilter }),
        ...(searchTerm && { search: searchTerm })
      });

      const response = await fetch(`/api/super-admin/logs/errors?${params}`);
      if (!response.ok) throw new Error('Failed to fetch errors');
      
      const data = await response.json();
      setErrors(data.errors);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Error fetching error logs:', error);
      toast.error('Failed to load error log');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    const config = {
      low: { variant: 'outline' as const, icon: AlertCircle, color: 'text-blue-500' },
      medium: { variant: 'secondary' as const, icon: AlertTriangle, color: 'text-yellow-500' },
      high: { variant: 'default' as const, icon: AlertTriangle, color: 'text-orange-500' },
      critical: { variant: 'destructive' as const, icon: XCircle, color: 'text-red-500' }
    };
    const { variant, icon: Icon, color } = config[severity as keyof typeof config] || config.low;
    return (
      <Badge variant={variant} className="gap-1">
        <Icon className={`h-3 w-3 ${color}`} />
        {severity.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Error Log</h1>
          <p className="text-muted-foreground">System errors and exceptions tracking</p>
        </div>
        <Button onClick={fetchErrors} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search errors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>

            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                <SelectItem value="aeps">AEPS</SelectItem>
                <SelectItem value="dmt">DMT</SelectItem>
                <SelectItem value="bbps">BBPS</SelectItem>
                <SelectItem value="auth">Authentication</SelectItem>
                <SelectItem value="wallet">Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Error Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Error Type</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      Loading error logs...
                    </TableCell>
                  </TableRow>
                ) : errors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No errors found
                    </TableCell>
                  </TableRow>
                ) : (
                  errors.map((error) => (
                    <TableRow key={error.id}>
                      <TableCell className="font-mono text-sm">
                        {format(new Date(error.createdAt), 'dd MMM HH:mm:ss')}
                      </TableCell>
                      <TableCell>{getSeverityBadge(error.severity)}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{error.service.toUpperCase()}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{error.errorType}</TableCell>
                      <TableCell className="max-w-xs truncate" title={error.errorMessage}>
                        {error.errorMessage}
                      </TableCell>
                      <TableCell>
                        {error.userName || <span className="text-muted-foreground">System</span>}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{error.endpoint}</TableCell>
                      <TableCell className="font-mono text-xs">{error.ipAddress}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="flex items-center text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
