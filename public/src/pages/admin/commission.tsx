import { useState, useEffect } from 'react';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';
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
import { Layers, Plus, Edit, Trash2 } from 'lucide-react';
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

const userRoles = [
  { value: 'distributor', label: 'Distributor' },
  { value: 'retailer', label: 'Retailer' },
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

export default function AdminCommissionPage() {
  const [slabs, setSlabs] = useState<CommissionSlab[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeService, setActiveService] = useState<string>('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editingSlab, setEditingSlab] = useState<CommissionSlab | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string>('admin');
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

  useEffect(() => {
    // Get current user role
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      setCurrentUserRole(user.role);
    }
    fetchSlabs();
  }, []);

  const fetchSlabs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/commission-slabs', {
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
        ? `/api/admin/commission-slabs/${editingSlab.id}`
        : '/api/admin/commission-slabs';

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
      const response = await fetch(`/api/admin/commission-slabs/${slabId}`, {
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

  const formatAmount = (amount: string) => {
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Commission Management</h1>
            <p className="text-muted-foreground mt-1">
              Configure commission slabs for your downline users
            </p>
          </div>
          <Button onClick={() => { resetForm(); setShowDialog(true); }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Commission Slab
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Label>User Role</Label>
                <Select value={filterRole} onValueChange={setFilterRole}>
                  <SelectTrigger>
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
            </div>
          </CardContent>
        </Card>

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
                <CardTitle>All Commission Slabs</CardTitle>
                <CardDescription>
                  {filteredSlabs.length} slab(s) configured
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredSlabs.length === 0 ? (
                  <div className="text-center py-8">
                    <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">No commission slabs configured</p>
                    <Button onClick={() => { resetForm(); setShowDialog(true); }}>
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
              </CardContent>
            </Card>
          </TabsContent>

          {serviceTypes.map((service) => (
            <TabsContent key={service.value} value={service.value}>
              <Card>
                <CardHeader>
                  <CardTitle>{service.label} Commission Slabs</CardTitle>
                  <CardDescription>
                    {filteredSlabs.filter((s) => s.serviceType === service.value).length} slab(s) configured
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">Loading...</div>
                  ) : filteredSlabs.filter((s) => s.serviceType === service.value).length === 0 ? (
                    <div className="text-center py-8">
                      <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-4">
                        No commission slabs configured for {service.label}
                      </p>
                      <Button
                        onClick={() => {
                          resetForm();
                          setFormData((prev) => ({ ...prev, serviceType: service.value }));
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
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* Add/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingSlab ? 'Edit Commission Slab' : 'Add Commission Slab'}
              </DialogTitle>
              <DialogDescription>
                Configure amount-wise commission rates for downline users
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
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
                      {userRoles
                        .filter((role) => {
                          // Distributor can only manage retailer commissions
                          if (currentUserRole === 'distributor') {
                            return role.value === 'retailer';
                          }
                          // Admin can manage both distributor and retailer
                          return true;
                        })
                        .map((role) => (
                          <SelectItem key={role.value} value={role.value}>
                            {role.label}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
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
                      value={formData.operator}
                      onValueChange={(value) => setFormData({ ...formData, operator: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All operators (leave empty for all)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All Operators</SelectItem>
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
                      Leave empty to apply to all operators
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Min Amount *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.minAmount}
                      onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                      placeholder="0.00"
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
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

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
                    placeholder={formData.rateType === 'percentage' ? '0.00' : '0.00'}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.rateType === 'percentage'
                      ? 'Enter percentage value (e.g., 2.5 for 2.5%)'
                      : 'Enter flat amount in rupees'}
                  </p>
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSlab ? 'Update' : 'Create'} Slab
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </RoleBasedDashboard>
  );
}
