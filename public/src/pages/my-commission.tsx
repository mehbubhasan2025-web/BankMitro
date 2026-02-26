import { useState, useEffect } from 'react';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Percent, TrendingUp, Layers, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface CommissionSlab {
  id: number;
  serviceType: string;
  userRole: string;
  operator?: string | null;
  type: 'commission' | 'surcharge';
  minAmount: string;
  maxAmount: string;
  rateType: 'percentage' | 'flat';
  rateValue: string;
  isActive: boolean;
  createdAt: string;
}

const serviceTypes = [
  { value: 'aeps_withdrawal', label: 'AEPS - Cash Withdrawal' },
  { value: 'aeps_balance', label: 'AEPS - Balance Enquiry' },
  { value: 'aeps_ministatement', label: 'AEPS - Mini Statement' },
  { value: 'aeps_aadhaar_pay', label: 'AEPS - Aadhaar Pay' },
  { value: 'dmt', label: 'DMT' },
  { value: 'bbps', label: 'BBPS' },
  { value: 'cms', label: 'CMS' },
  { value: 'recharge', label: 'Mobile Recharge' },
  { value: 'dth', label: 'DTH Recharge' },
  { value: 'pancard', label: 'PAN Card' },
];

const operators = [
  // Mobile Recharge Operators
  { value: 'airtel', label: 'Airtel', category: 'recharge' },
  { value: 'jio', label: 'Jio', category: 'recharge' },
  { value: 'vi', label: 'Vi (Vodafone Idea)', category: 'recharge' },
  { value: 'bsnl', label: 'BSNL', category: 'recharge' },
  { value: 'mtnl', label: 'MTNL', category: 'recharge' },
  // DTH Operators
  { value: 'tata_sky', label: 'Tata Play (Tata Sky)', category: 'dth' },
  { value: 'airtel_dth', label: 'Airtel Digital TV', category: 'dth' },
  { value: 'dish_tv', label: 'Dish TV', category: 'dth' },
  { value: 'd2h', label: 'D2H', category: 'dth' },
  { value: 'sun_direct', label: 'Sun Direct', category: 'dth' },
];

export default function MyCommissionPage() {
  const [slabs, setSlabs] = useState<CommissionSlab[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeService, setActiveService] = useState<string>('all');
  const [userRole, setUserRole] = useState<string>('');
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    // Get current user info
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      setUserRole(user.role);
      setUserName(user.name || user.mobile);
    }
    fetchMyCommission();
  }, []);

  const fetchMyCommission = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/my-commission', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setSlabs(data.slabs);
      } else {
        toast.error(data.error || 'Failed to fetch commission rates');
      }
    } catch (error) {
      console.error('Error fetching commission:', error);
      toast.error('Failed to fetch commission rates');
    } finally {
      setLoading(false);
    }
  };

  const filteredSlabs = slabs.filter((slab) => {
    if (activeService !== 'all' && slab.serviceType !== activeService) return false;
    return true;
  });

  const formatAmount = (amount: string) => {
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
  };

  const getRoleLabel = (role: string) => {
    const roles: Record<string, string> = {
      admin: 'Admin',
      distributor: 'Distributor',
      retailer: 'Retailer',
    };
    return roles[role] || role;
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Percent className="h-8 w-8 text-primary" />
              My Commission Rates
            </h1>
            <p className="text-muted-foreground mt-1">
              View commission rates set by your upline for all services
            </p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {getRoleLabel(userRole)}
          </Badge>
        </div>

        {/* Info Card */}
        <Alert>
          <TrendingUp className="h-4 w-4" />
          <AlertTitle>Commission Information</AlertTitle>
          <AlertDescription>
            These are the commission rates configured by your upline. You will earn commission based on these rates when you perform transactions.
            Commission is automatically credited to your wallet after successful transactions.
          </AlertDescription>
        </Alert>

        {/* Service Type Tabs */}
        <Tabs value={activeService} onValueChange={setActiveService} className="space-y-4">
          <TabsList className="grid grid-cols-5 lg:grid-cols-11 gap-2">
            <TabsTrigger value="all">All</TabsTrigger>
            {serviceTypes.map((service) => (
              <TabsTrigger key={service.value} value={service.value}>
                {service.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle>All Commission Rates</CardTitle>
                <CardDescription>
                  {filteredSlabs.length} rate(s) configured for your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredSlabs.length === 0 ? (
                  <div className="text-center py-8">
                    <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-2">No commission rates configured</p>
                    <p className="text-sm text-muted-foreground">
                      Please contact your upline to set up commission rates for your account
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Service</TableHead>
                          <TableHead>Operator</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Amount Range</TableHead>
                          <TableHead>Rate</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredSlabs.map((slab) => (
                          <TableRow key={slab.id}>
                            <TableCell className="font-medium">
                              {serviceTypes.find((s) => s.value === slab.serviceType)?.label}
                            </TableCell>
                            <TableCell>
                              {slab.operator ? (
                                <Badge variant="secondary">
                                  {operators.find((o) => o.value === slab.operator)?.label || slab.operator}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">All</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={slab.type === 'commission' ? 'default' : 'secondary'}>
                                {slab.type === 'commission' ? 'Commission' : 'Surcharge'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {formatAmount(slab.minAmount)} - {formatAmount(slab.maxAmount)}
                            </TableCell>
                            <TableCell className="font-semibold text-green-600">
                              {slab.rateType === 'percentage'
                                ? `${slab.rateValue}%`
                                : formatAmount(slab.rateValue)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={slab.isActive ? 'default' : 'secondary'}>
                                {slab.isActive ? 'Active' : 'Inactive'}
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
          </TabsContent>

          {serviceTypes.map((service) => (
            <TabsContent key={service.value} value={service.value}>
              <Card>
                <CardHeader>
                  <CardTitle>{service.label} Commission Rates</CardTitle>
                  <CardDescription>
                    {filteredSlabs.filter((s) => s.serviceType === service.value).length} rate(s) configured
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading...</div>
                  ) : filteredSlabs.filter((s) => s.serviceType === service.value).length === 0 ? (
                    <div className="text-center py-8">
                      <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-2">
                        No commission rates configured for {service.label}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Please contact your upline to set up commission rates
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Operator</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Amount Range</TableHead>
                            <TableHead>Rate</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredSlabs
                            .filter((s) => s.serviceType === service.value)
                            .map((slab) => (
                              <TableRow key={slab.id}>
                                <TableCell>
                                  {slab.operator ? (
                                    <Badge variant="secondary">
                                      {operators.find((o) => o.value === slab.operator)?.label || slab.operator}
                                    </Badge>
                                  ) : (
                                    <span className="text-muted-foreground text-sm">All</span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Badge variant={slab.type === 'commission' ? 'default' : 'secondary'}>
                                    {slab.type === 'commission' ? 'Commission' : 'Surcharge'}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  {formatAmount(slab.minAmount)} - {formatAmount(slab.maxAmount)}
                                </TableCell>
                                <TableCell className="font-semibold text-green-600">
                                  {slab.rateType === 'percentage'
                                    ? `${slab.rateValue}%`
                                    : formatAmount(slab.rateValue)}
                                </TableCell>
                                <TableCell>
                                  <Badge variant={slab.isActive ? 'default' : 'secondary'}>
                                    {slab.isActive ? 'Active' : 'Inactive'}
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
            </TabsContent>
          ))}
        </Tabs>

        {/* Summary Cards */}
        {!loading && filteredSlabs.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Services</CardTitle>
                <Layers className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(slabs.map((s) => s.serviceType)).size}
                </div>
                <p className="text-xs text-muted-foreground">Services with commission</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Rates</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {slabs.filter((s) => s.isActive).length}
                </div>
                <p className="text-xs text-muted-foreground">Currently active commission rates</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Operator Specific</CardTitle>
                <Percent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {slabs.filter((s) => s.operator).length}
                </div>
                <p className="text-xs text-muted-foreground">Operator-wise commission rates</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </RoleBasedDashboard>
  );
}
