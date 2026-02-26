import { useState, useEffect } from 'react';
import DistributorDashboard from '@/layouts/DistributorDashboard';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  operator: string | null;
  type: 'commission' | 'surcharge';
  minAmount: string;
  maxAmount: string;
  rateType: 'percentage' | 'flat';
  rateValue: string;
  isActive: boolean;
}

const SERVICE_TYPES = [
  { value: 'aeps_withdrawal', label: 'AEPS - Cash Withdrawal' },
  { value: 'aeps_balance', label: 'AEPS - Balance Enquiry' },
  { value: 'aeps_ministatement', label: 'AEPS - Mini Statement' },
  { value: 'aeps_aadhaar_pay', label: 'AEPS - Aadhaar Pay' },
  { value: 'dmt', label: 'DMT (Money Transfer)' },
  { value: 'bbps', label: 'BBPS (Bill Payment)' },
  { value: 'cms', label: 'CMS (Cash Management)' },
  { value: 'recharge', label: 'Mobile Recharge' },
  { value: 'dth', label: 'DTH Recharge' },
  { value: 'pancard', label: 'PAN Card' },
];

const MOBILE_OPERATORS = [
  { value: 'airtel', label: 'Airtel' },
  { value: 'jio', label: 'Jio' },
  { value: 'vodafone', label: 'Vodafone Idea' },
  { value: 'bsnl', label: 'BSNL' },
  { value: 'mtnl', label: 'MTNL' },
];

const DTH_OPERATORS = [
  { value: 'tata_play', label: 'Tata Play' },
  { value: 'airtel_digital', label: 'Airtel Digital TV' },
  { value: 'dish_tv', label: 'Dish TV' },
  { value: 'sun_direct', label: 'Sun Direct' },
  { value: 'd2h', label: 'D2H' },
];

export default function DistributorCommissionPage() {
  const [slabs, setSlabs] = useState<CommissionSlab[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlab, setEditingSlab] = useState<CommissionSlab | null>(null);
  const [activeTab, setActiveTab] = useState('aeps_withdrawal');

  // Form state
  const [formData, setFormData] = useState({
    serviceType: 'aeps_withdrawal',
    userRole: 'retailer',
    operator: '',
    type: 'commission' as 'commission' | 'surcharge',
    minAmount: '',
    maxAmount: '',
    rateType: 'percentage' as 'percentage' | 'flat',
    rateValue: '',
  });

  useEffect(() => {
    fetchSlabs();
  }, []);

  const fetchSlabs = async () => {
    try {
      const response = await fetch('/api/distributor/commission-slabs');
      const data = await response.json();
      if (data.success) {
        setSlabs(data.slabs);
      }
    } catch (error) {
      console.error('Failed to fetch slabs:', error);
      toast.error('Failed to load commission slabs');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = editingSlab
        ? `/api/distributor/commission-slabs/${editingSlab.id}`
        : '/api/distributor/commission-slabs';

      const method = editingSlab ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        setDialogOpen(false);
        resetForm();
        fetchSlabs();
      } else {
        toast.error(data.error || 'Operation failed');
      }
    } catch (error) {
      console.error('Submit error:', error);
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
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this commission slab?')) return;

    try {
      const response = await fetch(`/api/distributor/commission-slabs/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message);
        fetchSlabs();
      } else {
        toast.error(data.error || 'Delete failed');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete commission slab');
    }
  };

  const resetForm = () => {
    setEditingSlab(null);
    setFormData({
      serviceType: activeTab,
      userRole: 'retailer',
      operator: '',
      type: 'commission',
      minAmount: '',
      maxAmount: '',
      rateType: 'percentage',
      rateValue: '',
    });
  };

  const openAddDialog = (serviceType: string) => {
    resetForm();
    setFormData((prev) => ({ ...prev, serviceType }));
    setDialogOpen(true);
  };

  const getSlabsForService = (serviceType: string) => {
    return slabs.filter((slab) => slab.serviceType === serviceType);
  };

  const showOperatorField = formData.serviceType === 'recharge' || formData.serviceType === 'dth';
  const operatorOptions = formData.serviceType === 'recharge' ? MOBILE_OPERATORS : DTH_OPERATORS;

  const renderSlabsTable = (serviceType: string) => {
    const serviceSlabs = getSlabsForService(serviceType);

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold">
              {SERVICE_TYPES.find((s) => s.value === serviceType)?.label}
            </h3>
            <p className="text-sm text-muted-foreground">Manage commission slabs for retailers</p>
          </div>
          <Button onClick={() => openAddDialog(serviceType)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Slab
          </Button>
        </div>

        {serviceSlabs.length === 0 ? (
          <div className="text-center py-12 border rounded-lg">
            <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No commission slabs configured</p>
            <Button variant="outline" className="mt-4" onClick={() => openAddDialog(serviceType)}>
              <Plus className="h-4 w-4 mr-2" />
              Add First Slab
            </Button>
          </div>
        ) : (
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  {(serviceType === 'recharge' || serviceType === 'dth') && (
                    <TableHead>Operator</TableHead>
                  )}
                  <TableHead>Amount Range</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {serviceSlabs.map((slab) => (
                  <TableRow key={slab.id}>
                    <TableCell>
                      <Badge variant={slab.type === 'commission' ? 'default' : 'destructive'}>
                        {slab.type === 'commission' ? 'Commission' : 'Surcharge'}
                      </Badge>
                    </TableCell>
                    {(serviceType === 'recharge' || serviceType === 'dth') && (
                      <TableCell>
                        {slab.operator ? (
                          <Badge variant="outline">
                            {operatorOptions.find((op) => op.value === slab.operator)?.label ||
                              slab.operator}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">All</span>
                        )}
                      </TableCell>
                    )}
                    <TableCell>
                      ₹{parseFloat(slab.minAmount).toLocaleString('en-IN')} - ₹
                      {parseFloat(slab.maxAmount).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      {slab.rateType === 'percentage'
                        ? `${slab.rateValue}%`
                        : `₹${parseFloat(slab.rateValue).toLocaleString('en-IN')}`}
                    </TableCell>
                    <TableCell>
                      <Badge variant={slab.isActive ? 'default' : 'secondary'}>
                        {slab.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(slab)}>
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
    );
  };

  return (
    <DistributorDashboard>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Commission Settings</h1>
          <p className="text-muted-foreground">Configure commission slabs for retailers</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 lg:grid-cols-10 gap-2">
            {SERVICE_TYPES.map((service) => (
              <TabsTrigger key={service.value} value={service.value} className="text-xs">
                {service.label.split(' - ')[0]}
              </TabsTrigger>
            ))}
          </TabsList>

          {SERVICE_TYPES.map((service) => (
            <TabsContent key={service.value} value={service.value}>
              {renderSlabsTable(service.value)}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingSlab ? 'Edit' : 'Add'} Commission Slab</DialogTitle>
            <DialogDescription>
              Configure commission rates for retailers
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <RadioGroup
                value={formData.type}
                onValueChange={(value: 'commission' | 'surcharge') =>
                  setFormData({ ...formData, type: value })
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="commission" id="commission" />
                  <Label htmlFor="commission" className="font-normal cursor-pointer">
                    Commission (Earn)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="surcharge" id="surcharge" />
                  <Label htmlFor="surcharge" className="font-normal cursor-pointer">
                    Surcharge (Charge)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {showOperatorField && (
              <div className="space-y-2">
                <Label htmlFor="operator">Operator (Optional)</Label>
                <Select
                  value={formData.operator}
                  onValueChange={(value) => setFormData({ ...formData, operator: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Operators" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Operators</SelectItem>
                    {operatorOptions.map((op) => (
                      <SelectItem key={op.value} value={op.value}>
                        {op.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minAmount">Min Amount</Label>
                <Input
                  id="minAmount"
                  type="number"
                  placeholder="100"
                  value={formData.minAmount}
                  onChange={(e) => setFormData({ ...formData, minAmount: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxAmount">Max Amount</Label>
                <Input
                  id="maxAmount"
                  type="number"
                  placeholder="10000"
                  value={formData.maxAmount}
                  onChange={(e) => setFormData({ ...formData, maxAmount: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="rateType">Rate Type</Label>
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

            <div className="space-y-2">
              <Label htmlFor="rateValue">Rate Value</Label>
              <Input
                id="rateValue"
                type="number"
                step="0.01"
                placeholder={formData.rateType === 'percentage' ? '2.5' : '10'}
                value={formData.rateValue}
                onChange={(e) => setFormData({ ...formData, rateValue: e.target.value })}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{editingSlab ? 'Update' : 'Create'} Slab</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DistributorDashboard>
  );
}
