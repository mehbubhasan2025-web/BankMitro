import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Wallet,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  User,
  IndianRupee,
  Filter,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';

interface User {
  id: number;
  userId: string;
  fullName: string;
  mobile: string;
  walletBalance: string;
  role: string;
}

interface Transaction {
  id: number;
  transactionId: string;
  type: string;
  amount: number;
  commission: number;
  charge: number;
  netAmount: number;
  balanceBefore: number;
  balanceAfter: number;
  relatedUser: {
    id: number;
    name: string;
    mobile: string;
  } | null;
  description: string;
  remarks: string | null;
  reference: string | null;
  status: string;
  actionBy: {
    id: number;
    name: string;
  } | null;
  createdAt: string;
}

export default function WalletManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [validateQuery, setValidateQuery] = useState('');
  const [validatedUser, setValidatedUser] = useState<User | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [transactionType, setTransactionType] = useState<'credit' | 'debit'>('credit');

  // Fetch users
  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch transactions when user is selected
  useEffect(() => {
    if (selectedUser) {
      fetchUserTransactions(selectedUser.id);
    }
  }, [selectedUser, filterType]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setUsers(data.data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchUserTransactions = async (userId: number) => {
    setTransactionsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({
        page: '1',
        limit: '10',
      });
      if (filterType !== 'all') {
        params.append('type', filterType);
      }

      // Note: This endpoint needs to be created for super admin to view any user's transactions
      const response = await fetch(`/api/super-admin/wallet/transactions/${userId}?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setTransactions(data.data.transactions);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      setTransactions([]); // Clear transactions on error
    } finally {
      setTransactionsLoading(false);
    }
  };

  const handleValidateUser = async () => {
    if (!validateQuery) return;

    setIsValidating(true);
    try {
      const trimmedQuery = validateQuery.trim();
      
      // Determine if input is User ID or Mobile
      const isUserId = /^BM[SADR]\d+$/i.test(trimmedQuery);
      const isMobile = /^[6-9]\d{9}$/.test(trimmedQuery);

      if (!isUserId && !isMobile) {
        toast.error('Please enter a valid User ID (e.g., BMS001) or Mobile Number');
        return;
      }

      // Search for user in the existing users list
      const foundUser = users.find((user) => {
        if (isUserId) {
          return user.userId?.toUpperCase() === trimmedQuery.toUpperCase();
        } else {
          // Compare mobile numbers as strings, trimming any whitespace
          return user.mobile?.trim() === trimmedQuery;
        }
      });

      if (foundUser) {
        setValidatedUser(foundUser);
        toast.success(`User validated: ${foundUser.fullName}`);
      } else {
        // Show more helpful error message
        const searchType = isUserId ? 'User ID' : 'Mobile Number';
        toast.error(`User not found with ${searchType}: ${trimmedQuery}. Please verify and try again.`);
        setValidatedUser(null);
      }
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Failed to validate user');
    } finally {
      setIsValidating(false);
    }
  };

  const handleTransaction = async () => {
    if (!selectedUser) {
      toast.error('Please select a user');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    // For debit, check if user has sufficient balance
    if (transactionType === 'debit') {
      const currentBalance = parseFloat(selectedUser.walletBalance);
      const debitAmount = parseFloat(amount);
      if (debitAmount > currentBalance) {
        toast.error(`Insufficient balance. Current balance: ₹${currentBalance.toFixed(2)}`);
        return;
      }
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = transactionType === 'credit' ? '/api/super-admin/wallet/credit' : '/api/super-admin/wallet/debit';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          amount: parseFloat(amount),
          description: description.trim(),
          remarks: remarks.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        // Reset form
        setAmount('');
        setDescription('');
        setRemarks('');
        // Refresh user data
        fetchUsers();
        // Update selected user balance
        setSelectedUser({
          ...selectedUser,
          walletBalance: data.data.balanceAfter.toString(),
        });
        // Refresh transactions
        fetchUserTransactions(selectedUser.id);
      } else {
        toast.error(data.message || 'Failed to credit balance');
      }
    } catch (error: any) {
      console.error('Credit balance error:', error);
      toast.error(error.message || 'Failed to credit balance');
    } finally {
      setLoading(false);
    }
  };

  // Filter users by search query and role
  const filteredUsers = users.filter((user) => {
    // Only apply search filter if query has 3 or more characters
    const matchesSearch = searchQuery.length < 3 ? true : (
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.userId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.mobile.includes(searchQuery)
    );
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });
  
  // Get users to display (limited or all)
  // If search query is less than 3 characters, show first 10 users
  // If search query is 3+ characters, show filtered results
  const displayedUsers = searchQuery.length < 3 
    ? filteredUsers.slice(0, 10)
    : (showAllUsers ? filteredUsers : filteredUsers.slice(0, 10));

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'credit':
      case 'transfer_in':
      case 'commission_earned':
      case 'refund':
        return 'text-green-600';
      case 'debit':
      case 'transfer_out':
      case 'charge_deducted':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'credit':
      case 'transfer_in':
      case 'commission_earned':
      case 'refund':
        return <ArrowDownRight className="h-4 w-4 text-green-600" />;
      case 'debit':
      case 'transfer_out':
      case 'charge_deducted':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatTransactionType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Wallet Management</h1>
            <p className="text-muted-foreground mt-1">
              Credit balance to users and manage wallet transactions
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Wallet className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - User Selection & Credit Form */}
          <div className="lg:col-span-1 space-y-6">
            {/* User Selection Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Select User
                </CardTitle>
                <CardDescription>Search and select a user to credit balance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search with Quick Actions */}
                <div className="space-y-2">
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Enter User ID or Mobile to validate..."
                          value={validateQuery}
                          onChange={(e) => {
                            setValidateQuery(e.target.value);
                            setValidatedUser(null);
                          }}
                          className="pl-10"
                        />
                      </div>
                      <Button
                        onClick={handleValidateUser}
                        disabled={!validateQuery || isValidating}
                        variant="default"
                        className="shrink-0"
                      >
                        {isValidating ? (
                          <>
                            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                            Validating...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Validate
                          </>
                        )}
                      </Button>
                    </div>
                    
                    {/* Validated User Display */}
                    {validatedUser && (
                      <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                              <p className="font-semibold text-green-900 dark:text-green-100">
                                {validatedUser.fullName}
                              </p>
                            </div>
                            <p className="text-xs text-green-700 dark:text-green-300">
                              User ID: {validatedUser.userId}
                            </p>
                            <p className="text-xs text-green-700 dark:text-green-300">
                              Mobile: {validatedUser.mobile}
                            </p>
                            <p className="text-xs text-green-700 dark:text-green-300">
                              Role: {validatedUser.role.charAt(0).toUpperCase() + validatedUser.role.slice(1)}
                            </p>
                            <p className="text-xs font-semibold text-green-900 dark:text-green-100 mt-1">
                              Balance: ₹{parseFloat(validatedUser.walletBalance).toFixed(2)}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedUser(validatedUser);
                              setValidatedUser(null);
                              setValidateQuery('');
                            }}
                            className="text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100"
                          >
                            Select
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {/* Search Filter */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder={users.length > 0 ? `Search from ${users.length} users: Name, User ID, Mobile...` : "Loading users..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                      {searchQuery.length > 0 && searchQuery.length < 3 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Type {3 - searchQuery.length} more character{3 - searchQuery.length > 1 ? 's' : ''} to search
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Quick Filter Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    <Button
                      variant={roleFilter === 'all' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setRoleFilter('all')}
                      className="text-xs"
                    >
                      All
                    </Button>
                    <Button
                      variant={roleFilter === 'retailer' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setRoleFilter('retailer')}
                      className="text-xs"
                    >
                      Retailers
                    </Button>
                    <Button
                      variant={roleFilter === 'distributor' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setRoleFilter('distributor')}
                      className="text-xs"
                    >
                      Distributors
                    </Button>
                    <Button
                      variant={roleFilter === 'admin' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setRoleFilter('admin')}
                      className="text-xs"
                    >
                      Admins
                    </Button>
                  </div>
                </div>

                {/* User List with Stats */}
                <div className="mb-2 p-2 bg-muted/50 rounded-lg flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {searchQuery.length >= 3 ? (
                      <>Found {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} (showing {displayedUsers.length})</>
                    ) : (
                      <>Showing {displayedUsers.length} of {filteredUsers.length} users</>
                    )}
                  </p>
                  {filteredUsers.length > 10 && !showAllUsers && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => setShowAllUsers(true)}
                      className="text-xs h-auto p-0"
                    >
                      Show All ({filteredUsers.length})
                    </Button>
                  )}
                  {showAllUsers && (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => setShowAllUsers(false)}
                      className="text-xs h-auto p-0"
                    >
                      Show Less
                    </Button>
                  )}
                </div>
                
                <div className="max-h-[350px] overflow-y-auto space-y-2">
                  {displayedUsers.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No users found
                    </p>
                  ) : (
                    displayedUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => setSelectedUser(user)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                          selectedUser?.id === user.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50 hover:bg-muted/50'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{user.fullName}</p>
                            <p className="text-xs text-muted-foreground">
                              {user.userId || user.mobile}
                            </p>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {user.role}
                            </Badge>
                          </div>
                          <div className="text-right ml-2">
                            <p className="text-sm font-semibold text-primary">
                              ₹{parseFloat(user.walletBalance).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Credit/Debit Balance Form */}
            {selectedUser && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {transactionType === 'credit' ? (
                      <Plus className="h-5 w-5" />
                    ) : (
                      <ArrowUpRight className="h-5 w-5" />
                    )}
                    {transactionType === 'credit' ? 'Credit' : 'Debit'} Balance
                  </CardTitle>
                  <CardDescription>
                    {transactionType === 'credit' ? 'Add' : 'Deduct'} balance {transactionType === 'credit' ? 'to' : 'from'} {selectedUser.fullName}'s wallet
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Transaction Type Toggle */}
                  <div className="flex gap-2 p-1 bg-muted rounded-lg">
                    <Button
                      variant={transactionType === 'credit' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setTransactionType('credit')}
                      className="flex-1"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Credit
                    </Button>
                    <Button
                      variant={transactionType === 'debit' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setTransactionType('debit')}
                      className="flex-1"
                    >
                      <ArrowUpRight className="h-4 w-4 mr-2" />
                      Debit
                    </Button>
                  </div>

                  {/* Current Balance */}
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Current Balance</p>
                    <p className="text-2xl font-bold text-primary">
                      ₹{parseFloat(selectedUser.walletBalance).toFixed(2)}
                    </p>
                  </div>

                  {/* Amount */}
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount *</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Enter amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="pl-10"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Input
                      id="description"
                      placeholder="e.g., Initial balance credit"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  {/* Remarks */}
                  <div className="space-y-2">
                    <Label htmlFor="remarks">Remarks (Optional)</Label>
                    <Textarea
                      id="remarks"
                      placeholder="Additional notes..."
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <Button
                      onClick={handleTransaction}
                      disabled={loading}
                      className="w-full"
                      size="lg"
                      variant={transactionType === 'debit' ? 'destructive' : 'default'}
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          {transactionType === 'credit' ? (
                            <Plus className="mr-2 h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="mr-2 h-4 w-4" />
                          )}
                          {transactionType === 'credit' ? 'Credit' : 'Debit'} Balance
                        </>
                      )}
                    </Button>
                    
                    {/* Quick Amount Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAmount('1000')}
                        disabled={loading}
                      >
                        +₹1K
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAmount('5000')}
                        disabled={loading}
                      >
                        +₹5K
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setAmount('10000')}
                        disabled={loading}
                      >
                        +₹10K
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Transaction History */}
          <div className="lg:col-span-2">
            {selectedUser ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Transaction History</CardTitle>
                      <CardDescription>
                        Recent transactions for {selectedUser.fullName}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="w-[180px]">
                          <Filter className="h-4 w-4 mr-2" />
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="credit">Credit</SelectItem>
                          <SelectItem value="debit">Debit</SelectItem>
                          <SelectItem value="transfer_in">Transfer In</SelectItem>
                          <SelectItem value="transfer_out">Transfer Out</SelectItem>
                          <SelectItem value="commission_earned">Commission</SelectItem>
                          <SelectItem value="charge_deducted">Charges</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => fetchUserTransactions(selectedUser.id)}
                        disabled={transactionsLoading}
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${transactionsLoading ? 'animate-spin' : ''}`}
                        />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {transactionsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : transactions.length === 0 ? (
                    <div className="text-center py-8">
                      <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">No transactions found</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="text-right">Balance</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {transactions.map((txn) => (
                            <TableRow key={txn.id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {getTransactionIcon(txn.type)}
                                  <span className={`text-sm font-medium ${getTransactionTypeColor(txn.type)}`}>
                                    {formatTransactionType(txn.type)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <p className="text-sm font-medium">{txn.description}</p>
                                  {txn.relatedUser && (
                                    <p className="text-xs text-muted-foreground">
                                      {txn.relatedUser.name}
                                    </p>
                                  )}
                                  {txn.actionBy && (
                                    <p className="text-xs text-muted-foreground">
                                      By: {txn.actionBy.name}
                                    </p>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div>
                                  <p className={`font-semibold ${getTransactionTypeColor(txn.type)}`}>
                                    {txn.type.includes('in') || txn.type === 'credit' || txn.type === 'commission_earned' || txn.type === 'refund' ? '+' : '-'}
                                    ₹{txn.amount.toFixed(2)}
                                  </p>
                                  {(txn.commission > 0 || txn.charge > 0) && (
                                    <p className="text-xs text-muted-foreground">
                                      {txn.commission > 0 && `Comm: ₹${txn.commission.toFixed(2)}`}
                                      {txn.charge > 0 && ` Charge: ₹${txn.charge.toFixed(2)}`}
                                    </p>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div>
                                  <p className="text-sm font-medium">₹{txn.balanceAfter.toFixed(2)}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Was: ₹{txn.balanceBefore.toFixed(2)}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell>
                                <p className="text-sm">
                                  {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(txn.createdAt).toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={txn.status === 'completed' ? 'default' : 'secondary'}
                                >
                                  {txn.status}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Wallet className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium text-muted-foreground">
                    Select a user to view transactions
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Choose a user from the list to credit balance and view transaction history
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </SuperAdminDashboard>
  );
}
