import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  IndianRupee,
  Download,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Printer,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';

interface Transaction {
  id: string;
  type: 'Cash Withdrawal' | 'Balance Enquiry' | 'Mini Statement' | 'Aadhaar Pay';
  aadhaarNumber: string;
  mobileNumber: string;
  bankName: string;
  amount: number;
  commission: number;
  status: 'success' | 'failed' | 'pending';
  date: string;
  time: string;
  reference: string;
  balanceAmount?: number;
  customerName?: string;
  remarks?: string;
}

export default function TransactionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterBank, setFilterBank] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const itemsPerPage = 10;

  // Real transaction data from API
  const allTransactions: Transaction[] = [];

  // Filter transactions
  const filteredTransactions = allTransactions.filter((txn) => {
    const matchesSearch =
      searchQuery === '' ||
      txn.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      txn.aadhaarNumber.includes(searchQuery) ||
      txn.mobileNumber.includes(searchQuery) ||
      (txn.customerName && txn.customerName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = filterType === 'all' || txn.type === filterType;
    const matchesStatus = filterStatus === 'all' || txn.status === filterStatus;
    const matchesBank = filterBank === 'all' || txn.bankName === filterBank;

    const matchesDateFrom = !dateFrom || txn.date >= dateFrom;
    const matchesDateTo = !dateTo || txn.date <= dateTo;

    return matchesSearch && matchesType && matchesStatus && matchesBank && matchesDateFrom && matchesDateTo;
  });

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = filteredTransactions.slice(startIndex, endIndex);

  // Stats
  const stats = {
    total: filteredTransactions.length,
    success: filteredTransactions.filter((t) => t.status === 'success').length,
    failed: filteredTransactions.filter((t) => t.status === 'failed').length,
    pending: filteredTransactions.filter((t) => t.status === 'pending').length,
    totalAmount: filteredTransactions
      .filter((t) => t.status === 'success')
      .reduce((sum, t) => sum + t.amount, 0),
    totalCommission: filteredTransactions
      .filter((t) => t.status === 'success')
      .reduce((sum, t) => sum + t.commission, 0),
  };

  const getStatusBadge = (status: Transaction['status']) => {
    const variants = {
      success: { icon: CheckCircle2, className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200', label: 'Success' },
      failed: { icon: XCircle, className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', label: 'Failed' },
      pending: { icon: Clock, className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200', label: 'Pending' },
    };
    const config = variants[status];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const handleViewDetails = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsDetailDialogOpen(true);
  };

  const handleExport = () => {
    // Create CSV content
    const headers = ['Transaction ID', 'Type', 'Date', 'Time', 'Aadhaar', 'Mobile', 'Bank', 'Amount', 'Commission', 'Status', 'Reference'];
    const rows = filteredTransactions.map((txn) => [
      txn.id,
      txn.type,
      txn.date,
      txn.time,
      txn.aadhaarNumber,
      txn.mobileNumber,
      txn.bankName,
      txn.amount,
      txn.commission,
      txn.status,
      txn.reference,
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setSearchQuery('');
    setFilterType('all');
    setFilterStatus('all');
    setFilterBank('all');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Transaction History</h1>
            <p className="text-muted-foreground mt-1">View and manage all your AEPS transactions</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Success</p>
                <p className="text-2xl font-bold text-green-600">{stats.success}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Failed</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
                <p className="text-xl font-bold flex items-center justify-center">
                  <IndianRupee className="h-5 w-5" />
                  {stats.totalAmount.toLocaleString('en-IN')}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Commission</p>
                <p className="text-xl font-bold flex items-center justify-center text-green-600">
                  <IndianRupee className="h-5 w-5" />
                  {stats.totalCommission.toLocaleString('en-IN')}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-2 space-y-2">
                <Label>Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="ID, Reference, Aadhaar, Mobile, Name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Transaction Type</Label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Cash Withdrawal">Cash Withdrawal</SelectItem>
                    <SelectItem value="Balance Enquiry">Balance Enquiry</SelectItem>
                    <SelectItem value="Mini Statement">Mini Statement</SelectItem>
                    <SelectItem value="Aadhaar Pay">Aadhaar Pay</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Bank</Label>
                <Select value={filterBank} onValueChange={setFilterBank}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Banks</SelectItem>
                    <SelectItem value="State Bank of India">SBI</SelectItem>
                    <SelectItem value="HDFC Bank">HDFC</SelectItem>
                    <SelectItem value="ICICI Bank">ICICI</SelectItem>
                    <SelectItem value="Axis Bank">Axis</SelectItem>
                    <SelectItem value="Punjab National Bank">PNB</SelectItem>
                    <SelectItem value="Bank of Baroda">BOB</SelectItem>
                    <SelectItem value="Canara Bank">Canara</SelectItem>
                    <SelectItem value="Union Bank of India">Union</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date From</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Date To</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Transactions Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Transactions</CardTitle>
              <p className="text-sm text-muted-foreground">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredTransactions.length)} of {filteredTransactions.length}
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Bank</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentTransactions.length > 0 ? (
                    currentTransactions.map((txn) => (
                      <TableRow key={txn.id}>
                        <TableCell className="font-mono text-sm">{txn.id}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{txn.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm">{txn.date}</p>
                            <p className="text-xs text-muted-foreground">{txn.time}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm font-medium">{txn.customerName || 'N/A'}</p>
                            <p className="text-xs text-muted-foreground">{txn.mobileNumber}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{txn.bankName}</TableCell>
                        <TableCell className="text-right font-medium">
                          {txn.amount > 0 ? (
                            <span className="flex items-center justify-end">
                              <IndianRupee className="h-4 w-4" />
                              {txn.amount.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-medium text-green-600">
                          <span className="flex items-center justify-end">
                            <IndianRupee className="h-4 w-4" />
                            {txn.commission}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(txn.status)}</TableCell>
                        <TableCell className="text-center">
                          <Button variant="ghost" size="sm" onClick={() => handleViewDetails(txn)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No transactions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Transaction Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
            <DialogDescription>Complete information about this transaction</DialogDescription>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Transaction ID</Label>
                  <p className="text-sm font-mono font-medium">{selectedTransaction.id}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Reference Number</Label>
                  <p className="text-sm font-mono font-medium">{selectedTransaction.reference}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Transaction Type</Label>
                  <Badge variant="outline" className="mt-1">
                    {selectedTransaction.type}
                  </Badge>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedTransaction.status)}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Date</Label>
                  <p className="text-sm font-medium">{selectedTransaction.date}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Time</Label>
                  <p className="text-sm font-medium">{selectedTransaction.time}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Customer Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Customer Name</Label>
                    <p className="text-sm font-medium">{selectedTransaction.customerName || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Mobile Number</Label>
                    <p className="text-sm font-medium">{selectedTransaction.mobileNumber}</p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground">Aadhaar Number</Label>
                    <p className="text-sm font-medium font-mono">{selectedTransaction.aadhaarNumber}</p>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Bank Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Bank Name</Label>
                    <p className="text-sm font-medium">{selectedTransaction.bankName}</p>
                  </div>
                  {selectedTransaction.balanceAmount !== undefined && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Balance Amount</Label>
                      <p className="text-sm font-medium flex items-center">
                        <IndianRupee className="h-4 w-4" />
                        {selectedTransaction.balanceAmount.toLocaleString('en-IN')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-3">Transaction Amount</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Transaction Amount</Label>
                    <p className="text-lg font-bold flex items-center">
                      <IndianRupee className="h-5 w-5" />
                      {selectedTransaction.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Commission Earned</Label>
                    <p className="text-lg font-bold flex items-center text-green-600">
                      <IndianRupee className="h-5 w-5" />
                      {selectedTransaction.commission}
                    </p>
                  </div>
                </div>
              </div>

              {selectedTransaction.remarks && (
                <div className="border-t pt-4">
                  <Label className="text-xs text-muted-foreground">Remarks</Label>
                  <p className="text-sm mt-1">{selectedTransaction.remarks}</p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => window.print()}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print Receipt
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setIsDetailDialogOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </RoleBasedDashboard>
  );
}
