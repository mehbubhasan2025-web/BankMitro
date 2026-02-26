import { useState } from 'react';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Network, 
  Users, 
  TrendingUp,
  IndianRupee,
  Search,
  ChevronDown,
  ChevronRight,
  UserPlus,
  ArrowRightLeft,
  BarChart3,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,

  MoreVertical,
  Edit,
  Ban,
  Trash2,
  Activity
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,

  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type UserStatus = 'active' | 'inactive' | 'suspended';
type KYCStatus = 'verified' | 'pending' | 'rejected';

interface Retailer {
  id: string;
  name: string;
  phone: string;
  status: UserStatus;
  kycStatus: KYCStatus;
  walletBalance: number;
  totalTransactions: number;
  commissionEarned: number;
  lastActive: string;
}

interface Distributor {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: UserStatus;
  kycStatus: KYCStatus;
  walletBalance: number;
  totalRetailers: number;
  activeRetailers: number;
  totalTransactions: number;
  commissionEarned: number;
  registrationDate: string;
  lastActive: string;
  retailers: Retailer[];
}

export default function DistributorNetworkPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const [expandedDistributors, setExpandedDistributors] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'tree'>('list');
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [selectedRetailer, setSelectedRetailer] = useState<Retailer | null>(null);

  // Mock data
  const distributors: Distributor[] = [
    {
      id: 'DM10001',
      name: 'Priya Sharma',
      phone: '+91 98765 43211',
      email: 'priya@example.com',
      status: 'active',
      kycStatus: 'verified',
      walletBalance: 0,
      totalRetailers: 8,
      activeRetailers: 7,
      totalTransactions: 5600,
      commissionEarned: 125000,
      registrationDate: '2023-11-20',
      lastActive: '1 hour ago',
      retailers: [
        {
          id: 'RM12345',
          name: 'Rajesh Kumar',
          phone: '+91 98765 43210',
          status: 'active',
          kycStatus: 'verified',
          walletBalance: 0,
          totalTransactions: 1250,
          commissionEarned: 25000,
          lastActive: '2 hours ago'
        },
        {
          id: 'RM12346',
          name: 'Amit Patel',
          phone: '+91 98765 43212',
          status: 'active',
          kycStatus: 'pending',
          walletBalance: 0,
          totalTransactions: 45,
          commissionEarned: 900,
          lastActive: '5 hours ago'
        },
        {
          id: 'RM12348',
          name: 'Neha Gupta',
          phone: '+91 98765 43215',
          status: 'inactive',
          kycStatus: 'rejected',
          walletBalance: 0,
          totalTransactions: 0,
          commissionEarned: 0,
          lastActive: '1 week ago'
        },
      ]
    },
    {
      id: 'DM10002',
      name: 'Vikram Singh',
      phone: '+91 98765 43214',
      email: 'vikram@example.com',
      status: 'active',
      kycStatus: 'verified',
      walletBalance: 0,
      totalRetailers: 5,
      activeRetailers: 4,
      totalTransactions: 3200,
      commissionEarned: 85000,
      registrationDate: '2024-02-05',
      lastActive: '30 minutes ago',
      retailers: [
        {
          id: 'RM12347',
          name: 'Sunita Verma',
          phone: '+91 98765 43213',
          status: 'suspended',
          kycStatus: 'verified',
          walletBalance: 0,
          totalTransactions: 320,
          commissionEarned: 6400,
          lastActive: '2 days ago'
        },
      ]
    },
    {
      id: 'DM10003',
      name: 'Anjali Reddy',
      phone: '+91 98765 43216',
      email: 'anjali@example.com',
      status: 'active',
      kycStatus: 'verified',
      walletBalance: 0,
      totalRetailers: 12,
      activeRetailers: 11,
      totalTransactions: 8900,
      commissionEarned: 195000,
      registrationDate: '2023-08-15',
      lastActive: '15 minutes ago',
      retailers: []
    },
    {
      id: 'DM10004',
      name: 'Karan Mehta',
      phone: '+91 98765 43217',
      email: 'karan@example.com',
      status: 'inactive',
      kycStatus: 'pending',
      walletBalance: 0,
      totalRetailers: 2,
      activeRetailers: 1,
      totalTransactions: 150,
      commissionEarned: 3500,
      registrationDate: '2024-11-10',
      lastActive: '3 days ago',
      retailers: []
    },
  ];

  const networkStats = {
    totalDistributors: 15,
    totalRetailers: 87,
    networkTransactionVolume: 45600000,
    totalCommissionDistributed: 2850000,
    activeDistributors: 14,
    avgRetailersPerDistributor: 5.8
  };

  // Filter and sort distributors
  const filteredDistributors = distributors
    .filter(dist => {
      const matchesSearch = 
        dist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dist.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || dist.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'retailers':
          return b.totalRetailers - a.totalRetailers;
        case 'transactions':
          return b.totalTransactions - a.totalTransactions;
        case 'commission':
          return b.commissionEarned - a.commissionEarned;
        default:
          return 0;
      }
    });

  const toggleDistributor = (distributorId: string) => {
    setExpandedDistributors(prev => 
      prev.includes(distributorId)
        ? prev.filter(id => id !== distributorId)
        : [...prev, distributorId]
    );
  };

  const getStatusBadge = (status: UserStatus) => {
    const variants = {
      active: { variant: 'default' as const, className: 'bg-success text-success-foreground', icon: CheckCircle2 },
      inactive: { variant: 'secondary' as const, className: '', icon: Clock },
      suspended: { variant: 'destructive' as const, className: '', icon: Ban }
    };
    const config = variants[status];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getKYCBadge = (kycStatus: KYCStatus) => {
    const variants = {
      verified: { variant: 'default' as const, className: 'bg-success text-success-foreground', icon: CheckCircle2 },
      pending: { variant: 'secondary' as const, className: '', icon: Clock },
      rejected: { variant: 'destructive' as const, className: '', icon: XCircle }
    };
    const config = variants[kycStatus];
    const Icon = config.icon;
    return (
      <Badge variant={config.variant} className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {kycStatus.charAt(0).toUpperCase() + kycStatus.slice(1)}
      </Badge>
    );
  };

  return (
    <RoleBasedDashboard>
    <div className="space-y-6">
      {/* Header */}
      <header className="bg-background border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Network className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Distributor Network</h1>
                <p className="text-xs text-muted-foreground">Manage distributor-retailer hierarchy</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" asChild>
                <a href="/admin/users">User Management</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="/admin/commission">Commission</a>
              </Button>
              <Button variant="outline" asChild>
                <a href="/">Back to Dashboard</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        {/* Network Stats */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Distributors</CardDescription>
              <CardTitle className="text-3xl font-bold">{networkStats.totalDistributors}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" />
                <span>{networkStats.activeDistributors} active</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Retailers</CardDescription>
              <CardTitle className="text-3xl font-bold">{networkStats.totalRetailers}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>Across network</span>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="pb-3">
              <CardDescription>Network Transaction Volume</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center">
                <IndianRupee className="h-7 w-7" />
                {(networkStats.networkTransactionVolume / 10000000).toFixed(1)}Cr
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
                <span>Total processed</span>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="pb-3">
              <CardDescription>Total Commission Distributed</CardDescription>
              <CardTitle className="text-3xl font-bold flex items-center text-success">
                <IndianRupee className="h-7 w-7" />
                {(networkStats.totalCommissionDistributed / 100000).toFixed(1)}L
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-success" />
                <span>Avg {networkStats.avgRetailersPerDistributor} retailers/dist</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and View Toggle */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle>Distributor Network</CardTitle>
                <CardDescription>View and manage distributor-retailer relationships</CardDescription>
              </div>
              <div className="flex gap-2">
                <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'tree')}>
                  <TabsList>
                    <TabsTrigger value="list">List View</TabsTrigger>
                    <TabsTrigger value="tree">Tree View</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search distributors by name or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="retailers">Total Retailers</SelectItem>
                  <SelectItem value="transactions">Transactions</SelectItem>
                  <SelectItem value="commission">Commission</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Distributor List */}
            {viewMode === 'list' && (
              <div className="space-y-4">
                {filteredDistributors.map((distributor) => (
                  <Card key={distributor.id} className="border-2">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 mt-1"
                            onClick={() => toggleDistributor(distributor.id)}
                          >
                            {expandedDistributors.includes(distributor.id) ? (
                              <ChevronDown className="h-5 w-5" />
                            ) : (
                              <ChevronRight className="h-5 w-5" />
                            )}
                          </Button>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <CardTitle className="text-lg">{distributor.name}</CardTitle>
                              {getStatusBadge(distributor.status)}
                              {getKYCBadge(distributor.kycStatus)}
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              <span className="font-mono">{distributor.id}</span>
                              <span>{distributor.phone}</span>
                              <span>{distributor.email}</span>
                              <span>Joined: {distributor.registrationDate}</span>
                              <span>Last active: {distributor.lastActive}</span>
                            </div>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <UserPlus className="h-4 w-4 mr-2" />
                              Add Retailer
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Wallet className="h-4 w-4 mr-2" />
                              Adjust Wallet
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Activity className="h-4 w-4 mr-2" />
                              View Reports
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Ban className="h-4 w-4 mr-2" />
                              Suspend
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {/* Performance Metrics */}
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-4">
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">Total Retailers</p>
                          <p className="text-2xl font-bold">{distributor.totalRetailers}</p>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">Active</p>
                          <p className="text-2xl font-bold text-success">{distributor.activeRetailers}</p>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">Transactions</p>
                          <p className="text-2xl font-bold">{distributor.totalTransactions.toLocaleString()}</p>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg">
                          <p className="text-xs text-muted-foreground mb-1">Commission</p>
                          <p className="text-xl font-bold flex items-center justify-center">
                            <IndianRupee className="h-4 w-4" />
                            {(distributor.commissionEarned / 1000).toFixed(0)}K
                          </p>
                        </div>
                        <div className="text-center p-3 bg-muted rounded-lg md:col-span-2">
                          <p className="text-xs text-muted-foreground mb-1">Wallet Balance</p>
                          <p className="text-xl font-bold flex items-center justify-center">
                            <IndianRupee className="h-4 w-4" />
                            {distributor.walletBalance.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Retailer List */}
                      {expandedDistributors.includes(distributor.id) && (
                        <div className="border-t pt-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-sm">Retailers ({distributor.retailers.length})</h4>
                            <Button size="sm" variant="outline">
                              <UserPlus className="h-4 w-4 mr-2" />
                              Add Retailer
                            </Button>
                          </div>
                          {distributor.retailers.length > 0 ? (
                            <div className="space-y-2">
                              {distributor.retailers.map((retailer) => (
                                <div key={retailer.id} className="flex items-center justify-between p-3 bg-background border rounded-lg hover:bg-muted/50 transition-colors">
                                  <div className="flex items-center gap-4 flex-1">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-1">
                                        <p className="font-medium">{retailer.name}</p>
                                        {getStatusBadge(retailer.status)}
                                        {getKYCBadge(retailer.kycStatus)}
                                      </div>
                                      <div className="flex gap-4 text-xs text-muted-foreground">
                                        <span className="font-mono">{retailer.id}</span>
                                        <span>{retailer.phone}</span>
                                        <span>Last active: {retailer.lastActive}</span>
                                      </div>
                                    </div>
                                    <div className="flex gap-6 text-sm">
                                      <div className="text-center">
                                        <p className="text-xs text-muted-foreground">Transactions</p>
                                        <p className="font-semibold">{retailer.totalTransactions}</p>
                                      </div>
                                      <div className="text-center">
                                        <p className="text-xs text-muted-foreground">Commission</p>
                                        <p className="font-semibold flex items-center">
                                          <IndianRupee className="h-3 w-3" />
                                          {(retailer.commissionEarned / 1000).toFixed(1)}K
                                        </p>
                                      </div>
                                      <div className="text-center">
                                        <p className="text-xs text-muted-foreground">Wallet</p>
                                        <p className="font-semibold flex items-center">
                                          <IndianRupee className="h-3 w-3" />
                                          {retailer.walletBalance.toLocaleString('en-IN')}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8"
                                      onClick={() => {
                                        setSelectedRetailer(retailer);
                                        setIsReassignOpen(true);
                                      }}
                                    >
                                      <ArrowRightLeft className="h-4 w-4" />
                                    </Button>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                          <MoreVertical className="h-4 w-4" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuItem>
                                          <Edit className="h-4 w-4 mr-2" />
                                          Edit Profile
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                          <Wallet className="h-4 w-4 mr-2" />
                                          Adjust Wallet
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                          <ArrowRightLeft className="h-4 w-4 mr-2" />
                                          Reassign Distributor
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="text-destructive">
                                          <Trash2 className="h-4 w-4 mr-2" />
                                          Remove
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-8 text-sm text-muted-foreground">
                              <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                              <p>No retailers assigned yet</p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Tree View */}
            {viewMode === 'tree' && (
              <div className="border rounded-lg p-8 bg-background">
                <div className="text-center py-12">
                  <Network className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Tree Visualization</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Interactive org chart showing distributor-retailer hierarchy
                  </p>
                  <p className="text-xs text-muted-foreground">
                    This feature would display a visual tree/org chart of the network structure
                  </p>
                </div>
              </div>
            )}

            {filteredDistributors.length === 0 && (
              <div className="text-center py-12">
                <Network className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No distributors found</h3>
                <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reassign Distributor Dialog */}
      <Dialog open={isReassignOpen} onOpenChange={setIsReassignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reassign Retailer</DialogTitle>
            <DialogDescription>
              Move {selectedRetailer?.name} to a different distributor
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Distributor</Label>
              <Input value="Priya Sharma (DM10001)" disabled />
            </div>
            <div className="space-y-2">
              <Label>New Distributor</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select new distributor" />
                </SelectTrigger>
                <SelectContent>
                  {distributors.map((dist) => (
                    <SelectItem key={dist.id} value={dist.id}>
                      {dist.name} ({dist.id}) - {dist.totalRetailers} retailers
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Reason for Reassignment</Label>
              <Input placeholder="Optional reason" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReassignOpen(false)}>Cancel</Button>
            <Button onClick={() => setIsReassignOpen(false)}>Reassign Retailer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </RoleBasedDashboard>
  );
}