'use client';

import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Admin {
  id: number;
  fullName: string;
  email: string;
  brandName?: string;
}

interface CommissionConfig {
  id: number;
  adminId: number;
  adminName: string;
  serviceType: string;
  rateType: 'percentage' | 'flat';
  rateValue: number;
  serviceFeeType: 'percentage' | 'flat';
  serviceFeeValue: number;
  isActive: boolean;
  createdAt: string;
}

interface CommissionFormData {
  adminId: string;
  serviceType: string;
  rateType: 'percentage' | 'flat';
  rateValue: string;
  serviceFeeType: 'percentage' | 'flat';
  serviceFeeValue: string;
}

const SERVICE_TYPES = [
  { value: 'aeps_withdrawal', label: 'AEPS Cash Withdrawal' },
  { value: 'aeps_balance', label: 'AEPS Balance Enquiry' },
  { value: 'aeps_ministatement', label: 'AEPS Mini Statement' },
  { value: 'aeps_aadhaar_pay', label: 'AEPS Aadhaar Pay' },
  { value: 'dmt_transfer', label: 'DMT Money Transfer' },
  { value: 'bbps_bill_payment', label: 'BBPS Bill Payment' },
  { value: 'cms_deposit', label: 'CMS Cash Deposit' },
  { value: 'cms_withdrawal', label: 'CMS Cash Withdrawal' },
  { value: 'recharge_mobile', label: 'Mobile Recharge' },
  { value: 'recharge_dth', label: 'DTH Recharge' },
];

export default function CommissionConfigPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [commissions, setCommissions] = useState<CommissionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCommission, setEditingCommission] = useState<CommissionConfig | null>(null);
  const [formData, setFormData] = useState<CommissionFormData>({
    adminId: '',
    serviceType: '',
    rateType: 'percentage',
    rateValue: '',
    serviceFeeType: 'percentage',
    serviceFeeValue: '',
  });

  useEffect(() => {
    fetchAdmins();
    fetchCommissions();
  }, []);

  const fetchAdmins = async () => {
    try {
      const response = await fetch('/api/super-admin/admins', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch admins');

      const data = await response.json();
      setAdmins(data.admins || []);
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast.error('Failed to load admins');
    }
  };

  const fetchCommissions = async () => {
    try {
      const response = await fetch('/api/super-admin/commission', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch commissions');

      const data = await response.json();
      setCommissions(data.commissions || []);
    } catch (error) {
      console.error('Error fetching commissions:', error);
      toast.error('Failed to load commission configurations');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate
    if (!formData.adminId || !formData.serviceType || !formData.rateValue) {
      toast.error('Please fill all required fields');
      return;
    }

    const rateValue = parseFloat(formData.rateValue);
    const serviceFeeValue = parseFloat(formData.serviceFeeValue || '0');

    if (isNaN(rateValue) || rateValue < 0) {
      toast.error('Invalid commission rate value');
      return;
    }

    if (formData.rateType === 'percentage' && rateValue > 100) {
      toast.error('Percentage commission cannot exceed 100%');
      return;
    }

    if (isNaN(serviceFeeValue) || serviceFeeValue < 0) {
      toast.error('Invalid service fee value');
      return;
    }

    if (formData.serviceFeeType === 'percentage' && serviceFeeValue > 100) {
      toast.error('Percentage service fee cannot exceed 100%');
      return;
    }

    try {
      const url = editingCommission
        ? `/api/super-admin/commission/${editingCommission.id}`
        : '/api/super-admin/commission';

      const method = editingCommission ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          adminId: parseInt(formData.adminId),
          serviceType: formData.serviceType,
          rateType: formData.rateType,
          rateValue,
          serviceFeeType: formData.serviceFeeType,
          serviceFeeValue,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save commission configuration');
      }

      toast.success(
        editingCommission
          ? 'Commission configuration updated successfully'
          : 'Commission configuration created successfully'
      );
      setIsDialogOpen(false);
      resetForm();
      fetchCommissions();
    } catch (error) {
      console.error('Error saving commission:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to save commission configuration');
    }
  };

  const handleEdit = (commission: CommissionConfig) => {
    setEditingCommission(commission);
    setFormData({
      adminId: commission.adminId.toString(),
      serviceType: commission.serviceType,
      rateType: commission.rateType,
      rateValue: commission.rateValue.toString(),
      serviceFeeType: commission.serviceFeeType,
      serviceFeeValue: commission.serviceFeeValue.toString(),
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (commissionId: number) => {
    if (!confirm('Are you sure you want to delete this commission configuration?')) return;

    try {
      const response = await fetch(`/api/super-admin/commission/${commissionId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete commission configuration');

      toast.success('Commission configuration deleted successfully');
      fetchCommissions();
    } catch (error) {
      console.error('Error deleting commission:', error);
      toast.error('Failed to delete commission configuration');
    }
  };

  const resetForm = () => {
    setFormData({
      adminId: '',
      serviceType: '',
      rateType: 'percentage',
      rateValue: '',
      serviceFeeType: 'percentage',
      serviceFeeValue: '',
    });
    setEditingCommission(null);
  };

  const getServiceLabel = (serviceType: string) => {
    const service = SERVICE_TYPES.find((s) => s.value === serviceType);
    return service ? service.label : serviceType;
  };

  const formatRate = (value: number, type: 'percentage' | 'flat') => {
    if (type === 'percentage') {
      return `${value}%`;
    }
    return `₹${value.toFixed(2)}`;
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Commission Configuration</h1>
            <p className="text-muted-foreground mt-1">
              Set commission rates and service fees for each admin and service type
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Add Configuration
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingCommission ? 'Edit Commission Configuration' : 'Add Commission Configuration'}
                </DialogTitle>
                <DialogDescription>
                  Configure commission rates that admins earn and service fees they charge
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Admin Selection */}
                <div className="space-y-2">
                  <Label htmlFor="adminId">Admin *</Label>
                  <Select
                    value={formData.adminId}
                    onValueChange={(value) => setFormData({ ...formData, adminId: value })}
                    disabled={!!editingCommission}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select admin" />
                    </SelectTrigger>
                    <SelectContent>
                      {admins.map((admin) => (
                        <SelectItem key={admin.id} value={admin.id.toString()}>
                          {admin.fullName} ({admin.email})
                          {admin.brandName && ` - ${admin.brandName}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Service Type Selection */}
                <div className="space-y-2">
                  <Label htmlFor="serviceType">Service Type *</Label>
                  <Select
                    value={formData.serviceType}
                    onValueChange={(value) => setFormData({ ...formData, serviceType: value })}
                    disabled={!!editingCommission}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select service type" />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICE_TYPES.map((service) => (
                        <SelectItem key={service.value} value={service.value}>
                          {service.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Commission Rate Section */}
                <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="font-semibold">Commission Rate (Admin Earns)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rateType">Rate Type *</Label>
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
                      <Label htmlFor="rateValue">
                        Rate Value * {formData.rateType === 'percentage' ? '(%)' : '(₹)'}
                      </Label>
                      <Input
                        id="rateValue"
                        type="number"
                        step="0.01"
                        min="0"
                        max={formData.rateType === 'percentage' ? '100' : undefined}
                        value={formData.rateValue}
                        onChange={(e) => setFormData({ ...formData, rateValue: e.target.value })}
                        placeholder={formData.rateType === 'percentage' ? '2.5' : '10.00'}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Service Fee Section */}
                <div className="space-y-4 p-4 border rounded-lg">
                  <h3 className="font-semibold">Service Fee (Admin Charges Downline)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="serviceFeeType">Fee Type</Label>
                      <Select
                        value={formData.serviceFeeType}
                        onValueChange={(value: 'percentage' | 'flat') =>
                          setFormData({ ...formData, serviceFeeType: value })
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
                      <Label htmlFor="serviceFeeValue">
                        Fee Value {formData.serviceFeeType === 'percentage' ? '(%)' : '(₹)'}
                      </Label>
                      <Input
                        id="serviceFeeValue"
                        type="number"
                        step="0.01"
                        min="0"
                        max={formData.serviceFeeType === 'percentage' ? '100' : undefined}
                        value={formData.serviceFeeValue}
                        onChange={(e) => setFormData({ ...formData, serviceFeeValue: e.target.value })}
                        placeholder={formData.serviceFeeType === 'percentage' ? '1.0' : '5.00'}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingCommission ? 'Update Configuration' : 'Create Configuration'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Commission Configurations</CardTitle>
            <CardDescription>Manage commission rates and service fees for all admins</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading configurations...</div>
            ) : commissions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No commission configurations found. Add your first configuration to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Admin</TableHead>
                    <TableHead>Service Type</TableHead>
                    <TableHead>Commission Rate</TableHead>
                    <TableHead>Service Fee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {commissions.map((commission) => (
                    <TableRow key={commission.id}>
                      <TableCell className="font-medium">{commission.adminName}</TableCell>
                      <TableCell>{getServiceLabel(commission.serviceType)}</TableCell>
                      <TableCell>
                        <Badge variant="default">
                          {formatRate(commission.rateValue, commission.rateType)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {formatRate(commission.serviceFeeValue, commission.serviceFeeType)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {commission.isActive ? (
                          <Badge variant="default">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(commission)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(commission.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </SuperAdminDashboard>
  );
}
