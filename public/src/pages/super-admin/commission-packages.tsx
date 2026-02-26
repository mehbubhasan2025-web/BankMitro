import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Package, Plus, Edit, Trash2, Copy, Eye } from 'lucide-react';

interface CommissionPackage {
  id: number;
  packageName: string;
  description: string;
  userRole: string;
  configuration: string;
  isActive: boolean;
  createdAt: string;
}

interface ServiceConfig {
  [operator: string]: {
    [range: string]: {
      type: 'percentage' | 'flat';
      value: number;
    };
  };
}

interface PackageConfiguration {
  recharge?: ServiceConfig;
  dth?: ServiceConfig;
  aeps?: ServiceConfig;
  dmt?: ServiceConfig;
  bbps?: ServiceConfig;
}

const OPERATORS = {
  recharge: [
    { value: 'airtel', label: 'Airtel' },
    { value: 'jio', label: 'Jio' },
    { value: 'vi', label: 'Vi (Vodafone Idea)' },
    { value: 'bsnl', label: 'BSNL' },
    { value: 'mtnl', label: 'MTNL' },
  ],
  dth: [
    { value: 'tatasky', label: 'Tata Play' },
    { value: 'airtel-dth', label: 'Airtel Digital TV' },
    { value: 'dish', label: 'Dish TV' },
    { value: 'd2h', label: 'D2H' },
    { value: 'sun-direct', label: 'Sun Direct' },
  ],
};

const SERVICES = [
  { value: 'recharge', label: 'Mobile Recharge', hasOperators: true },
  { value: 'dth', label: 'DTH Recharge', hasOperators: true },
  { value: 'aeps', label: 'AEPS', hasOperators: false },
  { value: 'dmt', label: 'DMT', hasOperators: false },
  { value: 'bbps', label: 'BBPS', hasOperators: false },
];

export default function CommissionPackagesPage() {
  const [packages, setPackages] = useState<CommissionPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [editingPackage, setEditingPackage] = useState<CommissionPackage | null>(null);
  const [viewingPackage, setViewingPackage] = useState<CommissionPackage | null>(null);

  const [formData, setFormData] = useState({
    packageName: '',
    description: '',
    userRole: 'retailer',
  });

  const [configuration, setConfiguration] = useState<PackageConfiguration>({});

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await fetch('/api/commission/packages');
      const data = await response.json();
      if (data.success) {
        setPackages(data.packages);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
      toast.error('Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.packageName) {
      toast.error('Package name is required');
      return;
    }

    if (Object.keys(configuration).length === 0) {
      toast.error('Please configure at least one service');
      return;
    }

    try {
      const url = editingPackage
        ? `/api/commission/packages/${editingPackage.id}`
        : '/api/commission/packages';
      const method = editingPackage ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          configuration: JSON.stringify(configuration),
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingPackage ? 'Package updated successfully' : 'Package created successfully');
        setShowDialog(false);
        resetForm();
        fetchPackages();
      } else {
        toast.error(data.error || 'Failed to save package');
      }
    } catch (error) {
      console.error('Error saving package:', error);
      toast.error('Failed to save package');
    }
  };

  const handleEdit = (pkg: CommissionPackage) => {
    setEditingPackage(pkg);
    setFormData({
      packageName: pkg.packageName,
      description: pkg.description || '',
      userRole: pkg.userRole,
    });
    try {
      setConfiguration(JSON.parse(pkg.configuration));
    } catch (e) {
      setConfiguration({});
    }
    setShowDialog(true);
  };

  const handleView = (pkg: CommissionPackage) => {
    setViewingPackage(pkg);
    setShowViewDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      const response = await fetch(`/api/commission/packages/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Package deleted successfully');
        fetchPackages();
      } else {
        toast.error(data.error || 'Failed to delete package');
      }
    } catch (error) {
      console.error('Error deleting package:', error);
      toast.error('Failed to delete package');
    }
  };

  const handleDuplicate = (pkg: CommissionPackage) => {
    setEditingPackage(null);
    setFormData({
      packageName: `${pkg.packageName} (Copy)`,
      description: pkg.description || '',
      userRole: pkg.userRole,
    });
    try {
      setConfiguration(JSON.parse(pkg.configuration));
    } catch (e) {
      setConfiguration({});
    }
    setShowDialog(true);
  };

  const resetForm = () => {
    setFormData({
      packageName: '',
      description: '',
      userRole: 'retailer',
    });
    setConfiguration({});
    setEditingPackage(null);
  };

  const addServiceConfig = (service: string) => {
    setConfiguration((prev) => ({
      ...prev,
      [service]: {},
    }));
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const addOperatorConfig = (service: string, operator: string) => {
    setConfiguration((prev) => ({
      ...prev,
      [service]: {
        ...prev[service as keyof PackageConfiguration],
        [operator]: {},
      },
    }));
  };

  const addRangeConfig = (service: string, operator: string, range: string) => {
    setConfiguration((prev) => ({
      ...prev,
      [service]: {
        ...prev[service as keyof PackageConfiguration],
        [operator]: {
          ...(prev[service as keyof PackageConfiguration]?.[operator] || {}),
          [range]: { type: 'percentage', value: 0 },
        },
      },
    }));
  };

  const updateRangeConfig = (
    service: string,
    operator: string,
    range: string,
    field: 'type' | 'value',
    value: any
  ) => {
    setConfiguration((prev) => ({
      ...prev,
      [service]: {
        ...prev[service as keyof PackageConfiguration],
        [operator]: {
          ...(prev[service as keyof PackageConfiguration]?.[operator] || {}),
          [range]: {
            ...(prev[service as keyof PackageConfiguration]?.[operator]?.[range] || { type: 'percentage', value: 0 }),
            [field]: value,
          },
        },
      },
    }));
  };

  const removeRangeConfig = (service: string, operator: string, range: string) => {
    setConfiguration((prev) => {
      const newConfig = { ...prev };
      if (newConfig[service as keyof PackageConfiguration]?.[operator]) {
        delete newConfig[service as keyof PackageConfiguration]![operator][range];
        if (Object.keys(newConfig[service as keyof PackageConfiguration]![operator]).length === 0) {
          delete newConfig[service as keyof PackageConfiguration]![operator];
        }
      }
      return newConfig;
    });
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Commission Packages</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage commission packages for bulk assignment
            </p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setShowDialog(true);
            }}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Package
          </Button>
        </div>

        {/* Packages List */}
        <Card>
          <CardHeader>
            <CardTitle>All Packages</CardTitle>
            <CardDescription>Manage commission packages for different user roles</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading packages...</p>
            ) : packages.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No packages found</h3>
                <p className="text-muted-foreground mb-6">Create your first commission package</p>
                <Button
                  onClick={() => {
                    resetForm();
                    setShowDialog(true);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Package
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Package Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Services</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {packages.map((pkg) => {
                    let services: string[] = [];
                    try {
                      const config = JSON.parse(pkg.configuration);
                      services = Object.keys(config);
                    } catch (e) {
                      services = [];
                    }

                    return (
                      <TableRow key={pkg.id}>
                        <TableCell className="font-medium">{pkg.packageName}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {pkg.userRole === 'retailer'
                              ? 'Retailer'
                              : pkg.userRole === 'distributor'
                              ? 'Distributor'
                              : 'Admin'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {services.map((service) => (
                              <Badge key={service} variant="secondary" className="text-xs">
                                {service.toUpperCase()}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={pkg.isActive ? 'default' : 'secondary'}>
                            {pkg.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleView(pkg)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(pkg)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDuplicate(pkg)}>
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(pkg.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Create/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPackage ? 'Edit Package' : 'Create Package'}</DialogTitle>
              <DialogDescription>
                Configure commission rates for all services and operators
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Package Name *</Label>
                  <Input
                    value={formData.packageName}
                    onChange={(e) => setFormData({ ...formData, packageName: e.target.value })}
                    placeholder="e.g., Premium Retailer Package"
                  />
                </div>
                <div>
                  <Label>User Role *</Label>
                  <Select
                    value={formData.userRole}
                    onValueChange={(value) => setFormData({ ...formData, userRole: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="retailer">Retailer</SelectItem>
                      <SelectItem value="distributor">Distributor</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Package description..."
                  rows={2}
                />
              </div>

              {/* Service Configuration */}
              <div>
                <Label className="text-lg font-semibold">Service Configuration</Label>
                <p className="text-sm text-muted-foreground mb-4">
                  Add services and configure commission rates
                </p>

                <Tabs defaultValue="recharge" className="w-full">
                  <TabsList className="grid w-full grid-cols-5">
                    {SERVICES.map((service) => (
                      <TabsTrigger key={service.value} value={service.value}>
                        {service.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {SERVICES.map((service) => (
                    <TabsContent key={service.value} value={service.value} className="space-y-4">
                      {!configuration[service.value as keyof PackageConfiguration] ? (
                        <div className="text-center py-8 border-2 border-dashed rounded-lg">
                          <p className="text-muted-foreground mb-4">No configuration for {service.label}</p>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => addServiceConfig(service.value)}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add {service.label} Configuration
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {service.hasOperators ? (
                            // Operator-wise configuration
                            <div className="space-y-4">
                              {OPERATORS[service.value as keyof typeof OPERATORS]?.map((operator) => (
                                <Card key={operator.value}>
                                  <CardHeader className="pb-3">
                                    <CardTitle className="text-base">{operator.label}</CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-2">
                                    {Object.entries(
                                      configuration[service.value as keyof PackageConfiguration]?.[operator.value] || {}
                                    ).map(([range, config]) => (
                                      <div key={range} className="flex gap-2 items-end">
                                        <div className="flex-1">
                                          <Label className="text-xs">Amount Range</Label>
                                          <Input value={range} disabled className="h-8" />
                                        </div>
                                        <div className="w-32">
                                          <Label className="text-xs">Type</Label>
                                          <Select
                                            value={config.type}
                                            onValueChange={(value) =>
                                              updateRangeConfig(service.value, operator.value, range, 'type', value)
                                            }
                                          >
                                            <SelectTrigger className="h-8">
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="percentage">%</SelectItem>
                                              <SelectItem value="flat">Flat</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                        <div className="w-32">
                                          <Label className="text-xs">Value</Label>
                                          <Input
                                            type="number"
                                            step="0.01"
                                            value={config.value}
                                            onChange={(e) =>
                                              updateRangeConfig(
                                                service.value,
                                                operator.value,
                                                range,
                                                'value',
                                                parseFloat(e.target.value)
                                              )
                                            }
                                            className="h-8"
                                          />
                                        </div>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => removeRangeConfig(service.value, operator.value, range)}
                                          className="h-8"
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    ))}
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        const range = prompt('Enter amount range (e.g., 0-100, 101-500):');
                                        if (range) addRangeConfig(service.value, operator.value, range);
                                      }}
                                      className="w-full"
                                    >
                                      <Plus className="h-3 w-3 mr-2" />
                                      Add Range
                                    </Button>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          ) : (
                            // Generic service configuration (no operators)
                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base">{service.label} Commission</CardTitle>
                              </CardHeader>
                              <CardContent className="space-y-2">
                                {Object.entries(configuration[service.value as keyof PackageConfiguration] || {}).map(
                                  ([range, config]) => (
                                    <div key={range} className="flex gap-2 items-end">
                                      <div className="flex-1">
                                        <Label className="text-xs">Amount Range</Label>
                                        <Input value={range} disabled className="h-8" />
                                      </div>
                                      <div className="w-32">
                                        <Label className="text-xs">Type</Label>
                                        <Select
                                          value={(config as any).type}
                                          onValueChange={(value) =>
                                            updateRangeConfig(service.value, 'default', range, 'type', value)
                                          }
                                        >
                                          <SelectTrigger className="h-8">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="percentage">%</SelectItem>
                                            <SelectItem value="flat">Flat</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div className="w-32">
                                        <Label className="text-xs">Value</Label>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          value={(config as any).value}
                                          onChange={(e) =>
                                            updateRangeConfig(
                                              service.value,
                                              'default',
                                              range,
                                              'value',
                                              parseFloat(e.target.value)
                                            )
                                          }
                                          className="h-8"
                                        />
                                      </div>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => removeRangeConfig(service.value, 'default', range)}
                                        className="h-8"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  )
                                )}
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const range = prompt('Enter amount range (e.g., 0-100, 101-500):');
                                    if (range) addRangeConfig(service.value, 'default', range);
                                  }}
                                  className="w-full"
                                >
                                  <Plus className="h-3 w-3 mr-2" />
                                  Add Range
                                </Button>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                      )}
                    </TabsContent>
                  ))}
                </Tabs>
              </div>

              <div className="flex justify-end gap-2">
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
                <Button type="submit">{editingPackage ? 'Update Package' : 'Create Package'}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* View Dialog */}
        <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{viewingPackage?.packageName}</DialogTitle>
              <DialogDescription>{viewingPackage?.description}</DialogDescription>
            </DialogHeader>
            {viewingPackage && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">Role</Label>
                    <p className="font-medium capitalize">{viewingPackage.userRole}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">Status</Label>
                    <Badge variant={viewingPackage.isActive ? 'default' : 'secondary'}>
                      {viewingPackage.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-muted-foreground mb-2 block">Configuration</Label>
                  <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                    {JSON.stringify(JSON.parse(viewingPackage.configuration), null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </SuperAdminDashboard>
  );
}
