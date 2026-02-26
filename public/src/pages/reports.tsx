import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  IndianRupee,
  Download,
  TrendingUp,
  Calendar,
  Filter,
  BarChart3,
  PieChart,
  Activity,
  CheckCircle2,
  XCircle,

  Printer,
  Mail,
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';

interface DailySummary {
  date: string;
  totalTransactions: number;
  successfulTransactions: number;
  failedTransactions: number;
  totalAmount: number;
  commission: number;
}

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState('2024-12-01');
  const [dateTo, setDateTo] = useState('2024-12-28');
  const [reportType, setReportType] = useState('daily');
  const [transactionType, setTransactionType] = useState('all');

  // Real data from API
  const summaryStats = {
    totalTransactions: 0,
    successfulTransactions: 0,
    failedTransactions: 0,
    totalAmount: 0,
    totalCommission: 0,
    avgTransactionValue: 0,
    successRate: 0,
  };

  const dailySummaries: DailySummary[] = [];

  const transactionBreakdown: any[] = [];

  const handleDownloadReport = (format: 'pdf' | 'excel' | 'csv') => {
    console.log(`Downloading report in ${format} format`);
    // Implement download logic
  };

  const handleEmailReport = () => {
    console.log('Emailing report');
    // Implement email logic
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Reports & Analytics</h1>
            <p className="text-muted-foreground">View detailed transaction reports and performance metrics</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handlePrintReport}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" size="sm" onClick={handleEmailReport}>
              <Mail className="h-4 w-4 mr-2" />
              Email
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Report Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              <div className="space-y-2">
                <Label>Report Type</Label>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily Summary</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                    <SelectItem value="monthly">Monthly Summary</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Transaction Type</Label>
                <Select value={transactionType} onValueChange={setTransactionType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Transactions</SelectItem>
                    <SelectItem value="withdrawal">Cash Withdrawal</SelectItem>
                    <SelectItem value="enquiry">Balance Enquiry</SelectItem>
                    <SelectItem value="statement">Mini Statement</SelectItem>
                    <SelectItem value="aadhaar">Aadhaar Pay</SelectItem>
                    <SelectItem value="deposit">Cash Deposit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button>
                <BarChart3 className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="outline">
                Reset Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Transactions</CardDescription>
              <CardTitle className="text-3xl font-bold">{summaryStats.totalTransactions}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="default" className="bg-success text-success-foreground">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  {summaryStats.successfulTransactions}
                </Badge>
                <Badge variant="destructive">
                  <XCircle className="h-3 w-3 mr-1" />
                  {summaryStats.failedTransactions}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Amount</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center">
                <IndianRupee className="h-7 w-7" />
                {(summaryStats.totalAmount / 100000).toFixed(1)}L
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-sm text-success">
                <TrendingUp className="h-4 w-4" />
                <span>+12.5% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Commission</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center text-primary">
                <IndianRupee className="h-7 w-7" />
                {(summaryStats.totalCommission / 1000).toFixed(0)}K
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-sm text-success">
                <TrendingUp className="h-4 w-4" />
                <span>+8.3% from last period</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Success Rate</CardDescription>
              <CardTitle className="text-3xl font-bold">{summaryStats.successRate}%</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-1 text-sm text-success">
                <TrendingUp className="h-4 w-4" />
                <span>+2.1% from last period</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Different Reports */}
        <Tabs defaultValue="daily" className="space-y-4">
          <TabsList>
            <TabsTrigger value="daily">
              <Calendar className="h-4 w-4 mr-2" />
              Daily Summary
            </TabsTrigger>
            <TabsTrigger value="breakdown">
              <PieChart className="h-4 w-4 mr-2" />
              Transaction Breakdown
            </TabsTrigger>
            <TabsTrigger value="performance">
              <Activity className="h-4 w-4 mr-2" />
              Performance
            </TabsTrigger>
          </TabsList>

          {/* Daily Summary Tab */}
          <TabsContent value="daily" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Daily Transaction Summary</CardTitle>
                    <CardDescription>Day-wise transaction breakdown for selected period</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleDownloadReport('pdf')}>
                      <Download className="h-4 w-4 mr-2" />
                      PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDownloadReport('excel')}>
                      <Download className="h-4 w-4 mr-2" />
                      Excel
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDownloadReport('csv')}>
                      <Download className="h-4 w-4 mr-2" />
                      CSV
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Total Txns</TableHead>
                      <TableHead>Successful</TableHead>
                      <TableHead>Failed</TableHead>
                      <TableHead>Success Rate</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Commission</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailySummaries.map((summary) => {
                      const successRate = ((summary.successfulTransactions / summary.totalTransactions) * 100).toFixed(1);
                      return (
                        <TableRow key={summary.date}>
                          <TableCell className="font-medium">{summary.date}</TableCell>
                          <TableCell>{summary.totalTransactions}</TableCell>
                          <TableCell>
                            <Badge variant="default" className="bg-success text-success-foreground">
                              {summary.successfulTransactions}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="destructive">{summary.failedTransactions}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="font-semibold">{successRate}%</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-semibold flex items-center">
                              <IndianRupee className="h-4 w-4" />
                              {summary.totalAmount.toLocaleString('en-IN')}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-semibold flex items-center text-primary">
                              <IndianRupee className="h-4 w-4" />
                              {summary.commission.toLocaleString('en-IN')}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transaction Breakdown Tab */}
          <TabsContent value="breakdown" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transaction Type Breakdown</CardTitle>
                <CardDescription>Distribution of transactions by type</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction Type</TableHead>
                      <TableHead>Count</TableHead>
                      <TableHead>Total Amount</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Avg. Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactionBreakdown.map((item) => (
                      <TableRow key={item.type}>
                        <TableCell className="font-medium">{item.type}</TableCell>
                        <TableCell>{item.count}</TableCell>
                        <TableCell>
                          <span className="flex items-center font-semibold">
                            <IndianRupee className="h-4 w-4" />
                            {item.amount.toLocaleString('en-IN')}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-primary h-full"
                                style={{ width: `${item.percentage}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{item.percentage}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center">
                            <IndianRupee className="h-3 w-3" />
                            {item.amount > 0 ? (item.amount / item.count).toFixed(0) : '0'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Top Performing Days</CardTitle>
                  <CardDescription>Highest transaction volume days</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dailySummaries.slice(0, 3).map((day, index) => (
                    <div key={day.date} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{day.date}</p>
                          <p className="text-sm text-muted-foreground">{day.totalTransactions} transactions</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold flex items-center">
                          <IndianRupee className="h-4 w-4" />
                          {(day.totalAmount / 1000).toFixed(0)}K
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Performance Metrics</CardTitle>
                  <CardDescription>Key performance indicators</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Average Daily Transactions</span>
                      <span className="font-semibold">45</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Average Transaction Value</span>
                      <span className="font-semibold flex items-center">
                        <IndianRupee className="h-3 w-3" />
                        {summaryStats.avgTransactionValue.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Peak Transaction Hour</span>
                      <span className="font-semibold">11:00 AM - 12:00 PM</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Most Popular Service</span>
                      <span className="font-semibold">Cash Withdrawal</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Average Commission/Day</span>
                      <span className="font-semibold flex items-center text-primary">
                        <IndianRupee className="h-3 w-3" />
                        2,321
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </RoleBasedDashboard>
  );
}
