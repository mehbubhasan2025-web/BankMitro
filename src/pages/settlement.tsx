import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Download,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Wallet,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
} from 'lucide-react';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import { toast } from 'sonner';

interface SettlementReport {
  id: string;
  date: string;
  service: string;
  transactions: number;
  amount: number;
  commission: number;
  charges: number;
  netAmount: number;
  status: 'settled' | 'pending' | 'processing';
}

interface BalanceSummary {
  availableBalance: number;
  pendingSettlement: number;
  totalCommission: number;
  totalCharges: number;
  lastSettlement: string;
}

export default function SettlementPage() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedService, setSelectedService] = useState<string>('all');
  const [loadingReport, setLoadingReport] = useState(false);
  const [refreshingBalance, setRefreshingBalance] = useState(false);

  const [balanceSummary] = useState<BalanceSummary>({
    availableBalance: 0,
    pendingSettlement: 0,
    totalCommission: 0,
    totalCharges: 0,
    lastSettlement: '',
  });

  const [settlements] = useState<SettlementReport[]>([
    {
      id: 'SET001',
      date: '2026-01-08',
      service: 'AEPS',
      transactions: 45,
      amount: 125000,
      commission: 1250,
      charges: 225,
      netAmount: 1025,
      status: 'settled',
    },
    {
      id: 'SET002',
      date: '2026-01-08',
      service: 'DMT',
      transactions: 28,
      amount: 350000,
      commission: 1750,
      charges: 140,
      netAmount: 1610,
      status: 'settled',
    },
    {
      id: 'SET003',
      date: '2026-01-07',
      service: 'BBPS',
      transactions: 62,
      amount: 85000,
      commission: 850,
      charges: 310,
      netAmount: 540,
      status: 'settled',
    },
    {
      id: 'SET004',
      date: '2026-01-07',
      service: 'Recharge',
      transactions: 120,
      amount: 45000,
      commission: 900,
      charges: 120,
      netAmount: 780,
      status: 'settled',
    },
    {
      id: 'SET005',
      date: '2026-01-09',
      service: 'AEPS',
      transactions: 18,
      amount: 52000,
      commission: 520,
      charges: 90,
      netAmount: 430,
      status: 'pending',
    },
  ]);

  const handleGenerateReport = async () => {
    if (!dateFrom || !dateTo) {
      toast.error('Please select date range');
      return;
    }

    setLoadingReport(true);
    try {
      const response = await fetch('/api/settlement/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date_from: dateFrom,
          date_to: dateTo,
          service: selectedService === 'all' ? undefined : selectedService,
        }),
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Report generated successfully');
      } else {
        toast.error(result.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setLoadingReport(false);
    }
  };

  const handleRefreshBalance = async () => {
    setRefreshingBalance(true);
    try {
      const response = await fetch('/api/settlement/balance', {
        method: 'GET',
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Balance refreshed');
      } else {
        toast.error(result.error || 'Failed to refresh balance');
      }
    } catch (error) {
      console.error('Error refreshing balance:', error);
      toast.error('Failed to refresh balance');
    } finally {
      setRefreshingBalance(false);
    }
  };

  const handleDownloadReport = (settlementId: string) => {
    toast.success('Downloading report...');
    // Implement download logic
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'settled':
        return 'bg-green-500';
      case 'processing':
        return 'bg-yellow-500';
      case 'pending':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'settled':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      default:
        return null;
    }
  };

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Settlement & Reports</h1>
            <p className="text-muted-foreground">View settlement reports and balance reconciliation</p>
          </div>
          <Button
            onClick={handleRefreshBalance}
            disabled={refreshingBalance}
            variant="outline"
          >
            {refreshingBalance ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh Balance
              </>
            )}
          </Button>
        </div>

        {/* Balance Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Available Balance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                <p className="text-2xl font-bold">₹{balanceSummary.availableBalance.toLocaleString('en-IN')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Pending Settlement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-orange-500" />
                <p className="text-2xl font-bold">₹{balanceSummary.pendingSettlement.toLocaleString('en-IN')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Commission</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <p className="text-2xl font-bold">₹{balanceSummary.totalCommission.toLocaleString('en-IN')}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Charges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-500" />
                <p className="text-2xl font-bold">₹{balanceSummary.totalCharges.toLocaleString('en-IN')}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="settlements" className="space-y-6">
          <TabsList>
            <TabsTrigger value="settlements">
              <FileText className="mr-2 h-4 w-4" />
              Settlements
            </TabsTrigger>
            <TabsTrigger value="reports">
              <Calendar className="mr-2 h-4 w-4" />
              Generate Report
            </TabsTrigger>
          </TabsList>

          {/* Settlements Tab */}
          <TabsContent value="settlements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Settlement History</CardTitle>
                <CardDescription>View your settlement transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {settlements.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No settlements yet</p>
                  ) : (
                    settlements.map((settlement) => (
                      <div
                        key={settlement.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-full ${getStatusColor(settlement.status)}`}>
                            {getStatusIcon(settlement.status)}
                          </div>
                          <div>
                            <p className="font-medium">{settlement.service}</p>
                            <p className="text-sm text-muted-foreground">
                              {settlement.transactions} transactions • {settlement.date}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Amount: ₹{settlement.amount.toLocaleString('en-IN')} | Commission: ₹{settlement.commission.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Net Amount</p>
                            <p className="text-xl font-bold text-green-600">
                              +₹{settlement.netAmount.toLocaleString('en-IN')}
                            </p>
                            <Badge
                              variant={
                                settlement.status === 'settled'
                                  ? 'default'
                                  : settlement.status === 'processing'
                                  ? 'secondary'
                                  : 'outline'
                              }
                            >
                              {settlement.status}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDownloadReport(settlement.id)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Generate Report Tab */}
          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generate Settlement Report</CardTitle>
                <CardDescription>Create custom settlement reports for specific date ranges</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>From Date</Label>
                    <Input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>To Date</Label>
                    <Input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Service Type</Label>
                  <Select value={selectedService} onValueChange={setSelectedService}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Services</SelectItem>
                      <SelectItem value="aeps">AEPS</SelectItem>
                      <SelectItem value="dmt">DMT</SelectItem>
                      <SelectItem value="bbps">BBPS</SelectItem>
                      <SelectItem value="recharge">Recharge</SelectItem>
                      <SelectItem value="cms">CMS</SelectItem>
                      <SelectItem value="pancard">PAN Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleGenerateReport}
                  disabled={loadingReport}
                  className="w-full"
                  size="lg"
                >
                  {loadingReport ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating Report...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-4 w-4" />
                      Generate Report
                    </>
                  )}
                </Button>

                {/* Report Preview */}
                <div className="border rounded-lg p-4 space-y-3 bg-muted/50">
                  <h3 className="font-semibold">Report Summary</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Transactions</p>
                      <p className="text-2xl font-bold">253</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Amount</p>
                      <p className="text-2xl font-bold">₹657,000</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Commission</p>
                      <p className="text-2xl font-bold text-green-600">₹5,270</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Charges</p>
                      <p className="text-2xl font-bold text-red-600">₹885</p>
                    </div>
                    <div className="col-span-2 border-t pt-2">
                      <p className="text-muted-foreground">Net Settlement</p>
                      <p className="text-3xl font-bold text-primary">₹4,385</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RetailerDashboard>
  );
}
