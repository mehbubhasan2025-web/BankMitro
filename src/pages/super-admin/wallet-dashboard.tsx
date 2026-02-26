import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Wallet,
  Plus,
  Minus,
  Search,
  TrendingUp,
  TrendingDown,
  Users,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
} from 'lucide-react';

interface User {
  id: number;
  userId: string;
  fullName: string;
  mobile: string;
  walletBalance: string;
  role: string;
}

interface WalletStats {
  totalUsers: number;
  totalBalance: number;
  totalCredited: number;
  totalDebited: number;
}

export default function WalletDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<WalletStats>({
    totalUsers: 0,
    totalBalance: 0,
    totalCredited: 0,
    totalDebited: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [showAllUsers, setShowAllUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [actionType, setActionType] = useState<'credit' | 'debit'>('credit');
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [users]);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/super-admin/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const calculateStats = () => {
    const totalBalance = users.reduce(
      (sum, user) => sum + parseFloat(user.walletBalance || '0'),
      0
    );
    setStats({
      totalUsers: users.length,
      totalBalance,
      totalCredited: 0, // Will be calculated from transactions
      totalDebited: 0, // Will be calculated from transactions
    });
  };

  const handleOpenAction = (user: User, type: 'credit' | 'debit') => {
    setSelectedUser(user);
    setActionType(type);
    setShowActionDialog(true);
    setAmount('');
    setDescription('');
    setRemarks('');
  };

  const handleWalletAction = async () => {
    if (!selectedUser) return;

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    // For debit, check if user has sufficient balance
    if (actionType === 'debit') {
      const currentBalance = parseFloat(selectedUser.walletBalance);
      const debitAmount = parseFloat(amount);
      if (currentBalance < debitAmount) {
        toast.error(
          `Insufficient balance. Available: ₹${currentBalance.toFixed(2)}, Required: ₹${debitAmount.toFixed(2)}`
        );
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint =
        actionType === 'credit'
          ? '/api/super-admin/wallet/credit'
          : '/api/super-admin/wallet/debit';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
        setShowActionDialog(false);
        fetchUsers(); // Refresh user list
      } else {
        toast.error(data.message || `Failed to ${actionType} balance`);
      }
    } catch (error: any) {
      console.error(`${actionType} error:`, error);
      toast.error(error.message || `Failed to ${actionType} balance`);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.userId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.mobile.includes(searchQuery);

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const displayedUsers = showAllUsers ? filteredUsers : filteredUsers.slice(0, 12);

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Wallet Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Unlimited credit/debit facility for all downline users
            </p>
          </div>
          <Wallet className="h-10 w-10 text-primary" />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">Active wallet users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalBalance.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Across all users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Credited</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ₹{stats.totalCredited.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Lifetime credits</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Debited</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                ₹{stats.totalDebited.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Lifetime debits</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle>User Wallets</CardTitle>
            <CardDescription>Manage wallet balances for all users</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search */}
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search: Name, User ID, Mobile..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="retailer">Retailers</SelectItem>
                  <SelectItem value="distributor">Distributors</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* User Count */}
            <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                Showing {displayedUsers.length} of {filteredUsers.length} users
              </p>
              {filteredUsers.length > 12 && !showAllUsers && (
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

            {/* User Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedUsers.length === 0 ? (
                <div className="col-span-full text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No users found</p>
                </div>
              ) : (
                displayedUsers.map((user) => (
                  <Card key={user.id} className="hover:border-primary/50 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-base truncate">{user.fullName}</CardTitle>
                          <CardDescription className="text-xs">
                            {user.userId || user.mobile}
                          </CardDescription>
                        </div>
                        <Badge variant="outline" className="ml-2">
                          {user.role}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {/* Balance Display */}
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">Wallet Balance</p>
                        <p className="text-2xl font-bold text-primary">
                          ₹{parseFloat(user.walletBalance).toFixed(2)}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleOpenAction(user, 'credit')}
                          className="w-full"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Credit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleOpenAction(user, 'debit')}
                          className="w-full"
                        >
                          <Minus className="h-4 w-4 mr-1" />
                          Debit
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Credit/Debit Dialog */}
      <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {actionType === 'credit' ? (
                <>
                  <ArrowDownRight className="h-5 w-5 text-green-600" />
                  Credit Balance
                </>
              ) : (
                <>
                  <ArrowUpRight className="h-5 w-5 text-red-600" />
                  Debit Balance
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'credit' ? 'Add' : 'Deduct'} balance {actionType === 'credit' ? 'to' : 'from'}{' '}
              {selectedUser?.fullName}'s wallet
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Current Balance */}
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Current Balance</p>
              <p className="text-2xl font-bold text-primary">
                ₹{selectedUser ? parseFloat(selectedUser.walletBalance).toFixed(2) : '0.00'}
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

            {/* Quick Amounts */}
            <div className="grid grid-cols-4 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmount('500')}
                disabled={loading}
              >
                ₹500
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmount('1000')}
                disabled={loading}
              >
                ₹1K
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmount('5000')}
                disabled={loading}
              >
                ₹5K
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAmount('10000')}
                disabled={loading}
              >
                ₹10K
              </Button>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Input
                id="description"
                placeholder="e.g., Balance adjustment"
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
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowActionDialog(false)} disabled={loading}>
              Cancel
            </Button>
            <Button
              onClick={handleWalletAction}
              disabled={loading}
              variant={actionType === 'credit' ? 'default' : 'destructive'}
            >
              {loading ? 'Processing...' : actionType === 'credit' ? 'Credit Balance' : 'Debit Balance'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SuperAdminDashboard>
  );
}
