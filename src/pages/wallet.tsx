import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,

  Plus,
  Send,

  TrendingUp,
  Download,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';

interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  category: 'topup' | 'settlement' | 'commission' | 'refund' | 'fee';
  amount: number;
  balance: number;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  time: string;
  reference?: string;
}

interface BankAccount {
  id: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branchName: string;
  isPrimary: boolean;
  addedDate: string;
}

export default function WalletPage() {
  const [isTopUpDialogOpen, setIsTopUpDialogOpen] = useState(false);
  const [isSettlementDialogOpen, setIsSettlementDialogOpen] = useState(false);
  const [isAddAccountDialogOpen, setIsAddAccountDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [settlementAmount, setSettlementAmount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferMobile, setTransferMobile] = useState('');
  const [transferDescription, setTransferDescription] = useState('');
  const [validatedUser, setValidatedUser] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  
  // Bank account form state
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [branchName, setBranchName] = useState('');
  
  // Bank accounts state
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      id: 'BA001',
      accountHolder: 'Rajesh Kumar',
      accountNumber: '1234567890',
      ifscCode: 'SBIN0001234',
      bankName: 'State Bank of India',
      branchName: 'Main Branch, Delhi',
      isPrimary: true,
      addedDate: '2024-01-15'
    }
  ]);

  // Real data from API
  const walletBalance = 0;
  const availableBalance = 0;
  const lockedBalance = 0;
  const totalTopUp = 0;
  const totalSettlement = 0;
  const totalCommission = 0;

  const transactions: WalletTransaction[] = [];

  const filteredTransactions = transactions.filter(txn => {
    const matchesType = filterType === 'all' || txn.type === filterType;
    const matchesStatus = filterStatus === 'all' || txn.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const getStatusBadge = (status: WalletTransaction['status']) => {
    const variants = {
      completed: { icon: CheckCircle2, className: 'bg-success text-success-foreground', label: 'Completed' },
      pending: { icon: Clock, className: 'bg-secondary', label: 'Pending' },
      failed: { icon: XCircle, className: 'bg-destructive text-destructive-foreground', label: 'Failed' }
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

  const getCategoryLabel = (category: WalletTransaction['category']) => {
    const labels = {
      topup: 'Top-up',
      settlement: 'Settlement',
      commission: 'Commission',
      refund: 'Refund',
      fee: 'Fee'
    };
    return labels[category];
  };

  const handleAddBankAccount = () => {
    if (!accountHolder || !accountNumber || !confirmAccountNumber || !ifscCode || !bankName || !branchName) {
      alert('Please fill all fields');
      return;
    }
    
    if (accountNumber !== confirmAccountNumber) {
      alert('Account numbers do not match');
      return;
    }
    
    const newAccount: BankAccount = {
      id: `BA${String(bankAccounts.length + 1).padStart(3, '0')}`,
      accountHolder,
      accountNumber,
      ifscCode: ifscCode.toUpperCase(),
      bankName,
      branchName,
      isPrimary: bankAccounts.length === 0,
      addedDate: new Date().toISOString().split('T')[0]
    };
    
    setBankAccounts([...bankAccounts, newAccount]);
    
    // Reset form
    setAccountHolder('');
    setAccountNumber('');
    setConfirmAccountNumber('');
    setIfscCode('');
    setBankName('');
    setBranchName('');
    setIsAddAccountDialogOpen(false);
  };

  const handleDeleteBankAccount = (accountId: string) => {
    if (bankAccounts.find(acc => acc.id === accountId)?.isPrimary && bankAccounts.length > 1) {
      alert('Cannot delete primary account. Please set another account as primary first.');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this bank account?')) {
      setBankAccounts(bankAccounts.filter(acc => acc.id !== accountId));
    }
  };

  const handleSetPrimaryAccount = (accountId: string) => {
    setBankAccounts(bankAccounts.map(acc => ({
      ...acc,
      isPrimary: acc.id === accountId
    })));
  };

  const handleValidateMobile = async () => {
    if (!transferMobile || transferMobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    setIsValidating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/wallet/validate-mobile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ mobileNumber: transferMobile }),
      });

      const data = await response.json();

      if (response.ok && data.found) {
        setValidatedUser(data.user);
        toast.success(`User found: ${data.user.name}`);
      } else {
        setValidatedUser(null);
        toast.error(data.error || 'User not found');
      }
    } catch (error) {
      toast.error('Failed to validate mobile number');
      setValidatedUser(null);
    } finally {
      setIsValidating(false);
    }
  };

  const handleTransfer = async () => {
    if (!validatedUser) {
      toast.error('Please validate the mobile number first');
      return;
    }

    if (!transferAmount || parseFloat(transferAmount) < 100) {
      toast.error('Minimum transfer amount is ₹100');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/wallet/transfer-by-mobile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mobileNumber: transferMobile,
          amount: parseFloat(transferAmount),
          description: transferDescription,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);
        setIsTransferDialogOpen(false);
        setTransferAmount('');
        setTransferMobile('');
        setTransferDescription('');
        setValidatedUser(null);
        // Refresh page to update balance
        window.location.reload();
      } else {
        toast.error(data.error || 'Transfer failed');
      }
    } catch (error) {
      toast.error('Failed to process transfer');
    }
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        {/* Wallet Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardDescription>Total Wallet Balance</CardDescription>
              <CardTitle className="text-4xl font-bold flex items-center text-primary">
                <IndianRupee className="h-8 w-8" />
                {walletBalance.toLocaleString('en-IN')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
                  <p className="text-xl font-semibold flex items-center">
                    <IndianRupee className="h-5 w-5" />
                    {availableBalance.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Locked Balance</p>
                  <p className="text-xl font-semibold flex items-center">
                    <IndianRupee className="h-5 w-5" />
                    {lockedBalance.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button className="flex-1" onClick={() => setIsTopUpDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Top-Up Wallet
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setIsTransferDialogOpen(true)}>
                  <Send className="h-4 w-4 mr-2" />
                  Transfer Balance
                </Button>
              </div>
              <div className="mt-2">
                <Button variant="outline" className="w-full" onClick={() => setIsSettlementDialogOpen(true)}>
                  <ArrowDownRight className="h-4 w-4 mr-2" />
                  Settle to Bank
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm text-muted-foreground">Total Top-up</p>
                  <ArrowUpRight className="h-4 w-4 text-success" />
                </div>
                <p className="text-lg font-semibold flex items-center">
                  <IndianRupee className="h-4 w-4" />
                  {(totalTopUp / 1000).toFixed(0)}K
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm text-muted-foreground">Total Settlement</p>
                  <ArrowDownRight className="h-4 w-4 text-destructive" />
                </div>
                <p className="text-lg font-semibold flex items-center">
                  <IndianRupee className="h-4 w-4" />
                  {(totalSettlement / 1000).toFixed(0)}K
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm text-muted-foreground">Total Commission</p>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <p className="text-lg font-semibold flex items-center">
                  <IndianRupee className="h-4 w-4" />
                  {(totalCommission / 1000).toFixed(0)}K
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Wallet Transactions */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle>Wallet Transactions</CardTitle>
                <CardDescription>View all wallet transactions and history</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="credit">Credit</SelectItem>
                  <SelectItem value="debit">Debit</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Transactions Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date & Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="font-mono text-sm">{txn.id}</TableCell>
                    <TableCell>
                      {txn.type === 'credit' ? (
                        <Badge variant="default" className="bg-success text-success-foreground">
                          <ArrowUpRight className="h-3 w-3 mr-1" />
                          Credit
                        </Badge>
                      ) : (
                        <Badge variant="default" className="bg-destructive text-destructive-foreground">
                          <ArrowDownRight className="h-3 w-3 mr-1" />
                          Debit
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{getCategoryLabel(txn.category)}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{txn.description}</p>
                        {txn.reference && (
                          <p className="text-xs text-muted-foreground font-mono">{txn.reference}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`font-semibold flex items-center ${
                        txn.type === 'credit' ? 'text-success' : 'text-destructive'
                      }`}>
                        {txn.type === 'credit' ? '+' : '-'}
                        <IndianRupee className="h-4 w-4" />
                        {txn.amount.toLocaleString('en-IN')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono flex items-center">
                        <IndianRupee className="h-3 w-3" />
                        {txn.balance.toLocaleString('en-IN')}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(txn.status)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>{txn.date}</p>
                        <p className="text-xs text-muted-foreground">{txn.time}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Top-Up Dialog */}
      <Dialog open={isTopUpDialogOpen} onOpenChange={setIsTopUpDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Top-Up Wallet</DialogTitle>
            <DialogDescription>
              Add funds to your wallet to continue AEPS transactions
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setTopUpAmount('1000')}>
                ₹1,000
              </Button>
              <Button variant="outline" size="sm" onClick={() => setTopUpAmount('5000')}>
                ₹5,000
              </Button>
              <Button variant="outline" size="sm" onClick={() => setTopUpAmount('10000')}>
                ₹10,000
              </Button>
              <Button variant="outline" size="sm" onClick={() => setTopUpAmount('25000')}>
                ₹25,000
              </Button>
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select defaultValue="upi">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="netbanking">Net Banking</SelectItem>
                  <SelectItem value="card">Debit/Credit Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTopUpDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => setIsTopUpDialogOpen(false)}>
              <Plus className="h-4 w-4 mr-2" />
              Proceed to Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settlement Dialog */}
      <Dialog open={isSettlementDialogOpen} onOpenChange={setIsSettlementDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settle to Bank Account</DialogTitle>
            <DialogDescription>
              Transfer funds from wallet to your registered bank account
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
              <p className="text-2xl font-bold flex items-center text-primary">
                <IndianRupee className="h-6 w-6" />
                {availableBalance.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Settlement Amount</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={settlementAmount}
                  onChange={(e) => setSettlementAmount(e.target.value)}
                  className="pl-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">Minimum: ₹1,000 | Maximum: ₹{availableBalance.toLocaleString('en-IN')}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Bank Account</Label>
                <Button 
                  type="button"
                  variant="ghost" 
                  size="sm" 
                  className="h-8 text-xs"
                  onClick={() => {
                    setIsSettlementDialogOpen(false);
                    setIsAddAccountDialogOpen(true);
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add New
                </Button>
              </div>
              {bankAccounts.length > 0 ? (
                <Select value={selectedBankAccount} onValueChange={setSelectedBankAccount}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select bank account" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankAccounts.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.bankName} - ****{account.accountNumber.slice(-4)}
                        {account.isPrimary && ' (Primary)'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="p-4 border border-dashed rounded-lg text-center">
                  <p className="text-sm text-muted-foreground mb-2">No bank accounts added</p>
                  <Button 
                    type="button"
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setIsSettlementDialogOpen(false);
                      setIsAddAccountDialogOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Bank Account
                  </Button>
                </div>
              )}
              
              {/* Bank Account Management Section */}
              {bankAccounts.length > 0 && (
                <div className="mt-4 space-y-2">
                  <Label className="text-xs text-muted-foreground">Saved Accounts</Label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {bankAccounts.map((account) => (
                      <div key={account.id} className="p-3 border rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">{account.accountHolder}</p>
                              {account.isPrimary && (
                                <Badge variant="secondary" className="text-xs">Primary</Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {account.bankName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              A/C: ****{account.accountNumber.slice(-4)} | IFSC: {account.ifscCode}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            {!account.isPrimary && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2"
                                onClick={() => handleSetPrimaryAccount(account.id)}
                              >
                                Set Primary
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 text-destructive hover:text-destructive"
                              onClick={() => handleDeleteBankAccount(account.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSettlementDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => setIsSettlementDialogOpen(false)}>
              <Send className="h-4 w-4 mr-2" />
              Confirm Settlement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Bank Account Dialog */}
      <Dialog open={isAddAccountDialogOpen} onOpenChange={setIsAddAccountDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Bank Account</DialogTitle>
            <DialogDescription>
              Add a bank account for settlements and withdrawals
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-2">
                <Label>Account Holder Name *</Label>
                <Input
                  placeholder="Enter account holder name"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Account Number *</Label>
                <Input
                  type="text"
                  placeholder="Enter account number"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                  maxLength={18}
                />
              </div>
              
              <div className="space-y-2">
                <Label>Confirm Account Number *</Label>
                <Input
                  type="text"
                  placeholder="Re-enter account number"
                  value={confirmAccountNumber}
                  onChange={(e) => setConfirmAccountNumber(e.target.value.replace(/\D/g, ''))}
                  maxLength={18}
                />
                {confirmAccountNumber && accountNumber !== confirmAccountNumber && (
                  <p className="text-xs text-destructive">Account numbers do not match</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label>IFSC Code *</Label>
                <Input
                  placeholder="Enter IFSC code"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  maxLength={11}
                />
                <p className="text-xs text-muted-foreground">11-character code (e.g., SBIN0001234)</p>
              </div>
              
              <div className="space-y-2">
                <Label>Bank Name *</Label>
                <Input
                  placeholder="Enter bank name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                />
              </div>
              
              <div className="col-span-2 space-y-2">
                <Label>Branch Name *</Label>
                <Input
                  placeholder="Enter branch name and location"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                />
              </div>
            </div>
            
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-2">Important Notes:</p>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                <li>Ensure all details match your bank records exactly</li>
                <li>Account holder name should match your registered name</li>
                <li>IFSC code can be found on your cheque book or bank statement</li>
                <li>Settlements will be processed to this account within 24-48 hours</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsAddAccountDialogOpen(false);
                // Reset form
                setAccountHolder('');
                setAccountNumber('');
                setConfirmAccountNumber('');
                setIfscCode('');
                setBankName('');
                setBranchName('');
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAddBankAccount}
              disabled={!accountHolder || !accountNumber || !confirmAccountNumber || !ifscCode || !bankName || !branchName || accountNumber !== confirmAccountNumber}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Transfer Balance Dialog */}
      <Dialog open={isTransferDialogOpen} onOpenChange={(open) => {
        setIsTransferDialogOpen(open);
        if (!open) {
          setTransferAmount('');
          setTransferMobile('');
          setTransferDescription('');
          setValidatedUser(null);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transfer Balance</DialogTitle>
            <DialogDescription>
              Transfer funds to another user by mobile number
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Recipient Mobile Number *</Label>
              <div className="flex gap-2">
                <Input
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={transferMobile}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 10) {
                      setTransferMobile(value);
                      setValidatedUser(null);
                    }
                  }}
                  maxLength={10}
                  disabled={isValidating}
                />
                <Button
                  type="button"
                  onClick={handleValidateMobile}
                  disabled={transferMobile.length !== 10 || isValidating}
                >
                  {isValidating ? 'Validating...' : 'Validate'}
                </Button>
              </div>
            </div>

            {validatedUser && (
              <div className="p-3 bg-success/10 border border-success rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <p className="font-medium text-success">User Verified</p>
                </div>
                <div className="space-y-1 text-sm">
                  <p><span className="text-muted-foreground">Name:</span> <span className="font-medium">{validatedUser.name}</span></p>
                  <p><span className="text-muted-foreground">Mobile:</span> <span className="font-medium">{validatedUser.mobile}</span></p>
                  <p><span className="text-muted-foreground">Role:</span> <Badge variant="secondary" className="ml-1">{validatedUser.role}</Badge></p>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Transfer Amount *</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Enter amount (min ₹100)"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  className="pl-9"
                  min="100"
                  disabled={!validatedUser}
                />
              </div>
              <p className="text-xs text-muted-foreground">Minimum transfer amount: ₹100</p>
            </div>

            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input
                placeholder="Add a note for this transfer"
                value={transferDescription}
                onChange={(e) => setTransferDescription(e.target.value)}
                disabled={!validatedUser}
              />
            </div>

            <div className="p-3 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">
                <strong>Note:</strong> Please verify the recipient details before confirming the transfer. This action cannot be undone.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsTransferDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleTransfer}
              disabled={!validatedUser || !transferAmount || parseFloat(transferAmount) < 100}
            >
              <Send className="h-4 w-4 mr-2" />
              Transfer ₹{transferAmount || '0'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RoleBasedDashboard>
  );
}
