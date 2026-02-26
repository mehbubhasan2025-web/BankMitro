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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  ArrowLeftRight,
  Search,
  User,
  Wallet,
  IndianRupee,
  Send,
  History,
  Filter,
  Download,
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
  fromUserId: number;
  toUserId: number;
  amount: string;
  description: string;
  remarks: string | null;
  createdAt: string;
  fromUser: {
    fullName: string;
    userId: string;
  };
  toUser: {
    fullName: string;
    userId: string;
  };
}

export default function WalletTransfer() {
  const [users, setUsers] = useState<User[]>([]);
  const [fromUser, setFromUser] = useState<User | null>(null);
  const [toUser, setToUser] = useState<User | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [validateFromQuery, setValidateFromQuery] = useState('');
  const [validateToQuery, setValidateToQuery] = useState('');
  const [validatedFromUser, setValidatedFromUser] = useState<User | null>(null);
  const [validatedToUser, setValidatedToUser] = useState<User | null>(null);
  const [isValidatingFrom, setIsValidatingFrom] = useState(false);
  const [isValidatingTo, setIsValidatingTo] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchTransactions();
  }, []);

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

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/super-admin/wallet/transfers');
      const data = await response.json();
      if (data.success) {
        setTransactions(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    }
  };

  const handleTransfer = async () => {
    if (!fromUser) {
      toast.error('Please select sender');
      return;
    }

    if (!toUser) {
      toast.error('Please select receiver');
      return;
    }

    if (fromUser.id === toUser.id) {
      toast.error('Sender and receiver cannot be the same');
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

    // Check if sender has sufficient balance
    const senderBalance = parseFloat(fromUser.walletBalance);
    const transferAmount = parseFloat(amount);
    if (senderBalance < transferAmount) {
      toast.error(
        `Insufficient balance. Available: ₹${senderBalance.toFixed(2)}, Required: ₹${transferAmount.toFixed(2)}`
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/super-admin/wallet/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromUserId: fromUser.id,
          toUserId: toUser.id,
          amount: parseFloat(amount),
          description: description.trim(),
          remarks: remarks.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        // Reset form
        setFromUser(null);
        setToUser(null);
        setAmount('');
        setDescription('');
        setRemarks('');
        setSearchFrom('');
        setSearchTo('');
        // Refresh data
        fetchUsers();
        fetchTransactions();
      } else {
        toast.error(data.message || 'Transfer failed');
      }
    } catch (error: any) {
      console.error('Transfer error:', error);
      toast.error(error.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  const handleValidateFromUser = async () => {
    if (!validateFromQuery) return;

    setIsValidatingFrom(true);
    try {
      const isUserId = /^BM[SADR]\d+$/i.test(validateFromQuery);
      const isMobile = /^[6-9]\d{9}$/.test(validateFromQuery);

      if (!isUserId && !isMobile) {
        toast.error('Please enter a valid User ID (e.g., BMS001) or Mobile Number');
        return;
      }

      const foundUser = users.find((user) => {
        if (isUserId) {
          return user.userId?.toUpperCase() === validateFromQuery.toUpperCase();
        } else {
          return user.mobile === validateFromQuery;
        }
      });

      if (foundUser) {
        setValidatedFromUser(foundUser);
        toast.success(`Sender validated: ${foundUser.fullName}`);
      } else {
        toast.error('User not found. Please check the User ID or Mobile Number.');
        setValidatedFromUser(null);
      }
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Failed to validate user');
    } finally {
      setIsValidatingFrom(false);
    }
  };

  const handleValidateToUser = async () => {
    if (!validateToQuery) return;

    setIsValidatingTo(true);
    try {
      const isUserId = /^BM[SADR]\d+$/i.test(validateToQuery);
      const isMobile = /^[6-9]\d{9}$/.test(validateToQuery);

      if (!isUserId && !isMobile) {
        toast.error('Please enter a valid User ID (e.g., BMS001) or Mobile Number');
        return;
      }

      const foundUser = users.find((user) => {
        if (isUserId) {
          return user.userId?.toUpperCase() === validateToQuery.toUpperCase();
        } else {
          return user.mobile === validateToQuery;
        }
      });

      if (foundUser) {
        if (fromUser && foundUser.id === fromUser.id) {
          toast.error('Sender and receiver cannot be the same');
          setValidatedToUser(null);
          return;
        }
        setValidatedToUser(foundUser);
        toast.success(`Receiver validated: ${foundUser.fullName}`);
      } else {
        toast.error('User not found. Please check the User ID or Mobile Number.');
        setValidatedToUser(null);
      }
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Failed to validate user');
    } finally {
      setIsValidatingTo(false);
    }
  };

  const filteredFromUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName.toLowerCase().includes(searchFrom.toLowerCase()) ||
      user.userId?.toLowerCase().includes(searchFrom.toLowerCase()) ||
      user.mobile.includes(searchFrom);

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesRole && user.id !== toUser?.id;
  });

  const filteredToUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName.toLowerCase().includes(searchTo.toLowerCase()) ||
      user.userId?.toLowerCase().includes(searchTo.toLowerCase()) ||
      user.mobile.includes(searchTo);

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;

    return matchesSearch && matchesRole && user.id !== fromUser?.id;
  });

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Wallet Transfer</h1>
            <p className="text-muted-foreground mt-1">
              Transfer balance between users with full control
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
            >
              <History className="h-4 w-4 mr-2" />
              {showHistory ? 'Hide' : 'Show'} History
            </Button>
            <Button variant="outline" size="sm" onClick={fetchTransactions}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Transfer Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowLeftRight className="h-5 w-5" />
              Transfer Balance
            </CardTitle>
            <CardDescription>
              Transfer wallet balance from one user to another
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Role Filter */}
            <div className="flex items-center gap-4">
              <Label>Filter by Role:</Label>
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* From User */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <Label className="text-base font-semibold">From (Sender)</Label>
                </div>

                {/* Validate From User */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Enter User ID or Mobile to validate..."
                        value={validateFromQuery}
                        onChange={(e) => {
                          setValidateFromQuery(e.target.value);
                          setValidatedFromUser(null);
                        }}
                        className="pl-10"
                      />
                    </div>
                    <Button
                      onClick={handleValidateFromUser}
                      disabled={!validateFromQuery || isValidatingFrom}
                      variant="default"
                      size="sm"
                      className="shrink-0"
                    >
                      {isValidatingFrom ? (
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
                  
                  {/* Validated From User Display */}
                  {validatedFromUser && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <p className="font-semibold text-blue-900 dark:text-blue-100">
                              {validatedFromUser.fullName}
                            </p>
                          </div>
                          <p className="text-xs text-blue-700 dark:text-blue-300">
                            User ID: {validatedFromUser.userId}
                          </p>
                          <p className="text-xs text-blue-700 dark:text-blue-300">
                            Mobile: {validatedFromUser.mobile}
                          </p>
                          <p className="text-xs text-blue-700 dark:text-blue-300">
                            Role: {validatedFromUser.role.charAt(0).toUpperCase() + validatedFromUser.role.slice(1)}
                          </p>
                          <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mt-1">
                            Balance: ₹{parseFloat(validatedFromUser.walletBalance).toFixed(2)}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setFromUser(validatedFromUser);
                            setValidatedFromUser(null);
                            setValidateFromQuery('');
                          }}
                          className="text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-100"
                        >
                          Select
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Search From */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Or search: Name, User ID, Mobile..."
                    value={searchFrom}
                    onChange={(e) => setSearchFrom(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Selected From User */}
                {fromUser ? (
                  <Card className="border-primary">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <p className="font-semibold">{fromUser.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            {fromUser.userId || fromUser.mobile}
                          </p>
                        </div>
                        <Badge>{fromUser.role}</Badge>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">Available Balance</p>
                        <p className="text-xl font-bold text-primary">
                          ₹{parseFloat(fromUser.walletBalance).toFixed(2)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFromUser(null);
                          setSearchFrom('');
                        }}
                        className="w-full mt-3"
                      >
                        Change Sender
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="border rounded-lg p-4 max-h-[300px] overflow-y-auto space-y-2">
                    {filteredFromUsers.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">No users found</p>
                    ) : (
                      filteredFromUsers.slice(0, 10).map((user) => (
                        <button
                          key={user.id}
                          onClick={() => setFromUser(user)}
                          className="w-full text-left p-3 hover:bg-accent rounded-lg transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium">{user.fullName}</p>
                              <p className="text-sm text-muted-foreground">
                                {user.userId || user.mobile}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className="mb-1">
                                {user.role}
                              </Badge>
                              <p className="text-sm font-semibold text-primary">
                                ₹{parseFloat(user.walletBalance).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                    {filteredFromUsers.length > 10 && (
                      <p className="text-center text-sm text-muted-foreground py-2">
                        Showing 10 of {filteredFromUsers.length} users. Refine your search.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* To User */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <Label className="text-base font-semibold">To (Receiver)</Label>
                </div>

                {/* Validate To User */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Enter User ID or Mobile to validate..."
                        value={validateToQuery}
                        onChange={(e) => {
                          setValidateToQuery(e.target.value);
                          setValidatedToUser(null);
                        }}
                        className="pl-10"
                      />
                    </div>
                    <Button
                      onClick={handleValidateToUser}
                      disabled={!validateToQuery || isValidatingTo}
                      variant="default"
                      size="sm"
                      className="shrink-0"
                    >
                      {isValidatingTo ? (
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
                  
                  {/* Validated To User Display */}
                  {validatedToUser && (
                    <div className="p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                            <p className="font-semibold text-green-900 dark:text-green-100">
                              {validatedToUser.fullName}
                            </p>
                          </div>
                          <p className="text-xs text-green-700 dark:text-green-300">
                            User ID: {validatedToUser.userId}
                          </p>
                          <p className="text-xs text-green-700 dark:text-green-300">
                            Mobile: {validatedToUser.mobile}
                          </p>
                          <p className="text-xs text-green-700 dark:text-green-300">
                            Role: {validatedToUser.role.charAt(0).toUpperCase() + validatedToUser.role.slice(1)}
                          </p>
                          <p className="text-xs font-semibold text-green-900 dark:text-green-100 mt-1">
                            Balance: ₹{parseFloat(validatedToUser.walletBalance).toFixed(2)}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setToUser(validatedToUser);
                            setValidatedToUser(null);
                            setValidateToQuery('');
                          }}
                          className="text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100"
                        >
                          Select
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Search To */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Or search: Name, User ID, Mobile..."
                    value={searchTo}
                    onChange={(e) => setSearchTo(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Selected To User */}
                {toUser ? (
                  <Card className="border-green-600">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <p className="font-semibold">{toUser.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            {toUser.userId || toUser.mobile}
                          </p>
                        </div>
                        <Badge>{toUser.role}</Badge>
                      </div>
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">Current Balance</p>
                        <p className="text-xl font-bold text-green-600">
                          ₹{parseFloat(toUser.walletBalance).toFixed(2)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setToUser(null);
                          setSearchTo('');
                        }}
                        className="w-full mt-3"
                      >
                        Change Receiver
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="border rounded-lg p-4 max-h-[300px] overflow-y-auto space-y-2">
                    {filteredToUsers.length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">No users found</p>
                    ) : (
                      filteredToUsers.slice(0, 10).map((user) => (
                        <button
                          key={user.id}
                          onClick={() => setToUser(user)}
                          className="w-full text-left p-3 hover:bg-accent rounded-lg transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="font-medium">{user.fullName}</p>
                              <p className="text-sm text-muted-foreground">
                                {user.userId || user.mobile}
                              </p>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className="mb-1">
                                {user.role}
                              </Badge>
                              <p className="text-sm font-semibold text-green-600">
                                ₹{parseFloat(user.walletBalance).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))
                    )}
                    {filteredToUsers.length > 10 && (
                      <p className="text-center text-sm text-muted-foreground py-2">
                        Showing 10 of {filteredToUsers.length} users. Refine your search.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Transfer Details */}
            {fromUser && toUser && (
              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Transfer Details
                </h3>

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
                <div className="grid grid-cols-5 gap-2">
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
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(fromUser.walletBalance)}
                    disabled={loading}
                  >
                    Max
                  </Button>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Input
                    id="description"
                    placeholder="e.g., Balance transfer"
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

                {/* Transfer Summary */}
                {amount && parseFloat(amount) > 0 && (
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-3">Transfer Summary</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">From:</span>
                          <span className="font-medium">{fromUser.fullName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">To:</span>
                          <span className="font-medium">{toUser.fullName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Amount:</span>
                          <span className="font-bold text-primary">
                            ₹{parseFloat(amount).toFixed(2)}
                          </span>
                        </div>
                        <div className="border-t pt-2 mt-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Sender New Balance:</span>
                            <span className="font-medium">
                              ₹
                              {(
                                parseFloat(fromUser.walletBalance) - parseFloat(amount)
                              ).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Receiver New Balance:</span>
                            <span className="font-medium text-green-600">
                              ₹
                              {(
                                parseFloat(toUser.walletBalance) + parseFloat(amount)
                              ).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Transfer Button */}
                <Button
                  onClick={handleTransfer}
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? (
                    'Processing...'
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Transfer ₹{amount || '0.00'}
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transaction History */}
        {showHistory && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Transfer History
              </CardTitle>
              <CardDescription>
                Recent wallet transfers ({transactions.length} total)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-8">
                  <History className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No transfers yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.slice(0, 20).map((txn) => (
                    <div
                      key={txn.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{txn.fromUser.fullName}</span>
                          <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{txn.toUser.fullName}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{txn.description}</p>
                        {txn.remarks && (
                          <p className="text-xs text-muted-foreground mt-1">Note: {txn.remarks}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(txn.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">
                          ₹{parseFloat(txn.amount).toFixed(2)}
                        </p>
                        <Badge variant="outline" className="mt-1">
                          Transfer
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {transactions.length > 20 && (
                    <p className="text-center text-sm text-muted-foreground py-2">
                      Showing 20 of {transactions.length} transfers
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </SuperAdminDashboard>
  );
}
