import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Layers, Plus, Edit, Trash2, IndianRupee, UserPlus } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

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

interface User {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  role: string;
}

const serviceTypes = [
  { value: 'aeps_withdrawal', label: 'AEPS - Cash Withdrawal' },
  { value: 'aeps_balance', label: 'AEPS - Balance Enquiry' },
  { value: 'aeps_ministatement', label: 'AEPS - Mini Statement' },
  { value: 'aeps_aadhaar_pay', label: 'AEPS - Aadhaar Pay' },
  { value: 'dmt', label: 'DMT' },
  { value: 'bbps', label: 'BBPS' },
  { value: 'cms', label: 'CMS' },
  { value: 'recharge', label: 'Recharge' },
  { value: 'dth', label: 'DTH' },
  { value: 'pancard', label: 'PAN Card' },
];

const operators = [
  // Mobile Recharge
  { value: 'airtel', label: 'Airtel', category: 'recharge' },
  { value: 'vi', label: 'VI (Vodafone Idea)', category: 'recharge' },
  { value: 'jio', label: 'Jio', category: 'recharge' },
  { value: 'bsnl', label: 'BSNL', category: 'recharge' },
  { value: 'mtnl', label: 'MTNL', category: 'recharge' },
  // DTH
  { value: 'tata_play', label: 'Tata Play', category: 'dth' },
  { value: 'airtel_digital_tv', label: 'Airtel Digital TV', category: 'dth' },
  { value: 'dish_tv', label: 'Dish TV', category: 'dth' },
  { value: 'sun_direct', label: 'Sun Direct', category: 'dth' },
  { value: 'd2h', label: 'Videocon D2H', category: 'dth' },
];

const userRoles = [
  { value: 'admin', label: 'Admin' },
  { value: 'distributor', label: 'Distributor' },
  { value: 'retailer', label: 'Retailer' },
];

export default function CommissionSlabsPage() {
  const [activeService, setActiveService] = useState<string>('aeps_withdrawal');
  const [slabs, setSlabs] = useState<CommissionSlab[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingSlab, setEditingSlab] = useState<CommissionSlab | null>(null);
  const [formData, setFormData] = useState({
    serviceType: '',
    userRole: '',
    operator: '',
    type: 'commission' as 'commission' | 'surcharge',
    minAmount: '',
    maxAmount: '',
    rateType: 'percentage' as 'percentage' | 'flat',
    rateValue: '',
  });
  const [filterRole, setFilterRole] = useState<string>('all');
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    fetchSlabs();
  }, []);

  useEffect(() => {
    if (filterRole !== 'all') {
      fetchUsersByRole(filterRole);
    } else {
      setUsers([]);
    }
  }, [filterRole]);

  const fetchUsersByRole = async (role: string) => {
    try {
      setLoadingUsers(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/super-admin/users?role=${role}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        toast.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchSlabs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/commission-slabs', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setSlabs(data.slabs);
      } else {
        toast.error(data.error || 'Failed to fetch commission slabs');
      }
    } catch (error) {
      console.error('Error fetching slabs:', error);
      toast.error('Failed to fetch commission slabs');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const url = editingSlab
        ? `/api/super-admin/commission-slabs/${editingSlab.id}`
        : '/api/super-admin/commission-slabs';

      const method = editingSlab ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        toast.success(data.message);
        setShowDialog(false);
        resetForm();
        fetchSlabs();
      } else {
        toast.error(data.error || 'Operation failed');
      }
    } catch (error) {
      console.error('Error saving slab:', error);
      toast.error('Failed to save commission slab');
    }
  };

  const handleEdit = (slab: CommissionSlab) => {
    setEditingSlab(slab);
    setFormData({
      serviceType: slab.serviceType,
      userRole: slab.userRole,
      operator: slab.operator || '',
      type: slab.type,
      minAmount: slab.minAmount,
      maxAmount: slab.maxAmount,
      rateType: slab.rateType,
      rateValue: slab.rateValue,
    });
    setShowDialog(true);
  };

  const handleDelete = async (slabId: number) => {
    if (!confirm('Are you sure you want to delete this commission slab?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/super-admin/commission-slabs/${slabId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        toast.success('Commission slab deleted successfully');
        fetchSlabs();
      } else {
        toast.error(data.error || 'Failed to delete commission slab');
      }
    } catch (error) {
      console.error('Error deleting slab:', error);
      toast.error('Failed to delete commission slab');
    }
  };

  const handleAssignToUser = async (slabId: number, userId: number, userName: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/commission-slabs/assign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId,
          commissionSlabId: slabId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        const roleLabel = data.user.role.charAt(0).toUpperCase() + data.user.role.slice(1);
        toast.success(`Successfully assigned to ${data.user.fullName} (${roleLabel})`);
      } else {
        toast.error(data.error || 'Failed to assign commission slab');
      }
    } catch (error) {
      console.error('Error assigning slab:', error);
      toast.error('Failed to assign commission slab');
    }
  };

  const resetForm = () => {
    setFormData({
      serviceType: '',
      userRole: '',
      operator: '',
      type: 'commission',
      minAmount: '',
      maxAmount: '',
      rateType: 'percentage',
      rateValue: '',
    });
    setEditingSlab(null);
  };

  const filteredSlabs = slabs.filter((slab) => {
    if (activeService !== 'all' && slab.serviceType !== activeService) return false;
    if (filterRole !== 'all' && slab.userRole !== filterRole) return false;
    return true;
  });

  // Group service types for tabs
  const serviceGroups = [
    { value: 'aeps_withdrawal', label: 'AEPS - Withdrawal', icon: IndianRupee },
    { value: 'aeps_balance', label: 'AEPS - Balance', icon: IndianRupee },
    { value: 'aeps_ministatement', label: 'AEPS - Mini Statement', icon: IndianRupee },
    { value: 'aeps_aadhaar_pay', label: 'AEPS - Aadhaar Pay', icon: IndianRupee },
    { value: 'dmt', label: 'DMT', icon: IndianRupee },
    { value: 'bbps', label: 'BBPS', icon: IndianRupee },
    { value: 'cms', label: 'CMS', icon: IndianRupee },
    { value: 'recharge', label: 'Recharge', icon: IndianRupee },
    { value: 'dth', label: 'DTH', icon: IndianRupee },
    { value: 'pancard', label: 'PAN Card', icon: IndianRupee },
  ];

  const formatAmount = (amount: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(parseFloat(amount));
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Layers className="h-8 w-8" />
              Commission Slabs
            </h1>
            <p className="text-muted-foreground mt-2">
              Configure amount-wise commission rates for different services and roles
            </p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowDialog(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Slab
          </Button>
        </div>

        {/* Service Type Tabs */}
        <Tabs value={activeService} onValueChange={setActiveService} className="space-y-6">
          <TabsList className="grid grid-cols-5 lg:grid-cols-10 gap-2 h-auto p-2">
            {serviceGroups.map((service) => (
              <TabsTrigger
                key={service.value}
                value={service.value}
                className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <service.icon className="h-4 w-4" />
                <span className="text-xs font-medium">{service.label.split(' - ')[1] || service.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {serviceGroups.map((service) => (
            <TabsContent key={service.value} value={service.value} className="space-y-6">
              {/* Role Filter */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{service.label} Commission Slabs</span>
                    <Button
                      onClick={() => {
                        setFormData({ ...formData, serviceType: service.value });
                        setShowDialog(true);
                      }}
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Slab
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Configure slab-wise commission rates for different user roles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <Label>Filter by Role</Label>
                    <Select value={filterRole} onValueChange={setFilterRole}>
                      <SelectTrigger className="w-[200px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        {userRoles.map((role) => (
                          <SelectItem key={role.value} value={role.value}>
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Slabs Table */}
                  <div>
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading commission slabs...</p>
            ) : filteredSlabs.length === 0 ? (
              <div className="text-center py-12">
                <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No commission slabs configured for {service.label}</h3>
                <p className="text-muted-foreground mb-6">Get started by adding your first commission slab</p>
                <Button
                  onClick={() => {
                    setFormData({ ...formData, serviceType: service.value });
                    setShowDialog(true);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Slab
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead>Operator</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Amount Range</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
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
                          <Badge variant="outline">
                            {userRoles.find((r) => r.value === slab.userRole)?.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={slab.type === 'commission' ? 'default' : 'secondary'}>
                            {slab.type === 'commission' ? 'Commission' : 'Surcharge'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatAmount(slab.minAmount)} - {formatAmount(slab.maxAmount)}
                        </TableCell>
                        <TableCell>
                          {slab.rateType === 'percentage'
                            ? `${slab.rateValue}%`
                            : formatAmount(slab.rateValue)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={slab.isActive ? 'default' : 'secondary'}>
                            {slab.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {filterRole !== 'all' && users.length > 0 && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="outline" size="sm">
                                    <UserPlus className="h-4 w-4 mr-2" />
                                    Assign
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                  <DropdownMenuLabel>
                                    Assign to {userRoles.find(r => r.value === filterRole)?.label}
                                  </DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  {loadingUsers ? (
                                    <DropdownMenuItem disabled>
                                      Loading users...
                                    </DropdownMenuItem>
                                  ) : users.length === 0 ? (
                                    <DropdownMenuItem disabled>
                                      No users found
                                    </DropdownMenuItem>
                                  ) : (
                                    users.map((user) => (
                                      <DropdownMenuItem
                                        key={user.id}
                                        onClick={() => handleAssignToUser(slab.id, user.id, user.fullName)}
                                      >
                                        <div className="flex flex-col">
                                          <span className="font-medium">{user.fullName}</span>
                                          <span className="text-xs text-muted-foreground">{user.mobile}</span>
                                        </div>
                                      </DropdownMenuItem>
                                    ))
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(slab)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(slab.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* Add/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSlab ? 'Edit Commission Slab' : 'Add Commission Slab'}
              </DialogTitle>
              <DialogDescription>
                Configure amount-wise commission rates
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                {/* Row 1: Service Type and User Role */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Service Type *</Label>
                    <Select
                      value={formData.serviceType}
                      onValueChange={(value) => setFormData({ ...formData, serviceType: value })}
                      disabled={!!editingSlab}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceTypes.map((service) => (
                          <SelectItem key={service.value} value={service.value}>
                            {service.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>User Role *</Label>
                    <Select
                      value={formData.userRole}
                      onValueChange={(value) => setFormData({ ...formData, userRole: value })}
                      disabled={!!editingSlab}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {userRoles.map((role) => (
                          <SelectItem key={role.value} value={role.value}>
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Commission/Surcharge Type */}
                <div>
                  <Label>Type *</Label>
                  <RadioGroup
                    value={formData.type}
                    onValueChange={(value: 'commission' | 'surcharge') => setFormData({ ...formData, type: value })}
                    className="flex gap-4 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="commission" id="commission" />
                      <Label htmlFor="commission" className="font-normal cursor-pointer">
                        Commission
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="surcharge" id="surcharge" />
                      <Label htmlFor="surcharge" className="font-normal cursor-pointer">
                        Surcharge
                      </Label>
                    </div>
                  </RadioGroup>
                  <p className="text-xs text-muted-foreground mt-1">
                    Commission: Amount earned by user | Surcharge: Additional charge to customer
                  </p>
                </div>

                {/* Operator Field - Only for Recharge/DTH */}
                {(formData.serviceType === 'recharge' || formData.serviceType === 'dth') && (
                  <div>
                    <Label>Operator (Optional)</Label>
                    <Select
                      value={formData.operator || 'all'}
                      onValueChange={(value) => setFormData({ ...formData, operator: value === 'all' ? '' : value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select operator" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Operators</SelectItem>
                        {operators
                          .filter((op) => op.category === formData.serviceType)
                          .map((operator) => (
                            <SelectItem key={operator.value} value={operator.value}>
                              {operator.label}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      Select specific operator or leave as "All Operators" to apply to all
                    </p>
                  </div>
                )}

                {/* Row 2: Min and Max Amount */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Amount *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.minAmount}
                      onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>Max Amount *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.maxAmount}
                      onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Row 3: Rate Type and Rate Value */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Rate Type *</Label>
                    <Select
                      value={formData.rateType}
                      onValueChange={(value: 'percentage' | 'flat') =>
                        setFormData({ ...formData, rateType: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage (%)</SelectItem>
                        <SelectItem value="flat">Flat Amount (₹)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Rate Value *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.rateValue}
                      onChange={(e) => setFormData({ ...formData, rateValue: e.target.value })}
                      required
                      placeholder={formData.rateType === 'percentage' ? 'e.g., 2.5' : 'e.g., 10'}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowDialog(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSlab ? 'Update Slab' : 'Create Slab'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </SuperAdminDashboard>
  );
}
