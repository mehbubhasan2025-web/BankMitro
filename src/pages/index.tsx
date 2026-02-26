import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Banknote, 
  Wallet, 
  FileText, 
  ArrowRightLeft, 
  PiggyBank,
  TrendingUp,
  IndianRupee,
  Award,
  Wifi,
  WifiOff,
  CheckCircle2,
  AlertCircle,
  Download,
  Receipt,
  MessageSquare
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import RetailerDashboard from '@/layouts/RetailerDashboard';

export default function Dashboard() {
  const [deviceConnected] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    todayTransactions: 0,
    todayAmount: 0,
    walletBalance: 0,
    commission: 0
  });
  const [_loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchDashboardData(parsedUser.id);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchDashboardData = async (userId: number) => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch wallet balance
      const walletResponse = await fetch('/api/wallet/transactions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (walletResponse.ok) {
        const walletData = await walletResponse.json();
        const balance = walletData.balance || 0;
        
        // Calculate today's stats from transactions
        const today = new Date().toISOString().split('T')[0];
        const todayTransactions = walletData.transactions?.filter((t: any) => 
          t.createdAt?.startsWith(today)
        ) || [];
        
        const todayAmount = todayTransactions.reduce((sum: number, t: any) => 
          sum + (t.type === 'debit' ? parseFloat(t.amount) : 0), 0
        );
        
        const todayCommission = todayTransactions.reduce((sum: number, t: any) => 
          sum + (t.type === 'credit' && t.description?.includes('commission') ? parseFloat(t.amount) : 0), 0
        );
        
        setStats({
          todayTransactions: todayTransactions.length,
          todayAmount: todayAmount,
          walletBalance: balance,
          commission: todayCommission
        });
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const transactions: any[] = [];

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Remove old header - now in RetailerDashboard layout */}
        {/* <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Banknote className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Bank Mitro</h1>
                <p className="text-xs text-muted-foreground">AEPS Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {userRole === 'Admin' && (
                <Button variant="outline" asChild>
                  <a href="/admin/users">Admin Panel</a>
                </Button>
              )}
              <Badge variant="secondary" className="text-sm">{userRole}</Badge>
              <div className="text-right">
                <p className="text-sm font-medium">Rajesh Kumar</p>
                <p className="text-xs text-muted-foreground">ID: RM12345</p>
              </div>
            </div>
        </div> */}

        {/* Dashboard Content */}
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Today's Transactions</CardDescription>
              <CardTitle className="text-3xl font-bold">{stats.todayTransactions}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-success" />
                <span>+12% from yesterday</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Today's Amount</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center">
                <IndianRupee className="h-6 w-6" />
                {stats.todayAmount.toLocaleString('en-IN')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-success" />
                <span>+8% from yesterday</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary text-primary-foreground">
            <CardHeader className="pb-3">
              <CardDescription className="text-primary-foreground/80">Wallet Balance</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center">
                <IndianRupee className="h-6 w-6" />
                {stats.walletBalance.toLocaleString('en-IN')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" className="flex-1">
                  Top-Up
                </Button>
                <Button size="sm" variant="secondary" className="flex-1">
                  Settlement
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Commission Earned</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center text-success">
                <IndianRupee className="h-6 w-6" />
                {stats.commission.toLocaleString('en-IN')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Award className="h-4 w-4 text-success" />
                <span>This month</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AEPS Transaction Buttons - Varied Sizes */}
        <div>
          <h2 className="text-lg font-semibold mb-4">AEPS Transactions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Primary Actions - Larger Cards */}
            <Card className="md:col-span-2 hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Banknote className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl">Cash Withdrawal</CardTitle>
                    <CardDescription className="mt-1">
                      Withdraw cash using Aadhaar authentication. Most commonly used AEPS service.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Daily Limit: ₹10,000</span>
                  <Button>Start Transaction</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Balance Enquiry</CardTitle>
                    <CardDescription className="mt-1 text-sm">
                      Check account balance instantly
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">Check Balance</Button>
              </CardContent>
            </Card>

            {/* Secondary Actions - Smaller Cards */}
            <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">Mini Statement</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" size="sm" variant="outline">Get Statement</Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <ArrowRightLeft className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">Aadhaar Pay</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" size="sm" variant="outline">Transfer</Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer hover:border-primary">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <PiggyBank className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">Cash Deposit</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Button className="w-full" size="sm" variant="outline">Deposit</Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Transaction History & Device Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transaction History - Takes 2 columns */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Your latest AEPS transactions</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell className="font-mono text-sm">{txn.id}</TableCell>
                      <TableCell>{txn.type}</TableCell>
                      <TableCell>
                        {txn.amount > 0 ? `₹${txn.amount.toLocaleString('en-IN')}` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={txn.status === 'success' ? 'default' : txn.status === 'pending' ? 'secondary' : 'destructive'}
                          className={txn.status === 'success' ? 'bg-success text-success-foreground' : ''}
                        >
                          {txn.status === 'success' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                          {txn.status === 'failed' && <AlertCircle className="h-3 w-3 mr-1" />}
                          {txn.status.charAt(0).toUpperCase() + txn.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{txn.time}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Receipt className="h-4 w-4" />
                          </Button>
                          {txn.status === 'failed' && (
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Device & KYC Status - Takes 1 column */}
          <div className="space-y-4">
            {/* Device Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Device Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {deviceConnected ? (
                      <Wifi className="h-5 w-5 text-success" />
                    ) : (
                      <WifiOff className="h-5 w-5 text-destructive" />
                    )}
                    <span className="font-medium">
                      {deviceConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <Badge variant={deviceConnected ? 'default' : 'destructive'} className={deviceConnected ? 'bg-success' : ''}>
                    {deviceConnected ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Device: Mantra MFS100</p>
                  <p className="font-mono text-xs">SN: MFS100-2024-12345</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Test Device
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Register
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* KYC Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">KYC Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Verification Level</span>
                  <Badge className="bg-success text-success-foreground">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Aadhaar</span>
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">PAN Card</span>
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Bank Account</span>
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full">
                  Update Profile
                </Button>
              </CardContent>
            </Card>

            {/* Commission Info */}
            <Card className="bg-muted">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Commission Rates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cash Withdrawal</span>
                  <span className="font-medium">₹5 per txn</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Balance Enquiry</span>
                  <span className="font-medium">₹2 per txn</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Mini Statement</span>
                  <span className="font-medium">₹3 per txn</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </RetailerDashboard>
  );
}