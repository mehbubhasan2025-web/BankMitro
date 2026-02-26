'use client';

import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Eye, EyeOff, Power, Search, X } from 'lucide-react';
import { toast } from 'sonner';

interface Admin {
  id: number;
  email: string;
  fullName: string;
  mobile: string;
  brandId: number | null;
  brandName: string | null;
  walletBalance: string;
  isActive: boolean;
  businessName: string | null;
  gstNumber: string | null;
  panNumber: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  commissionPackageId: number | null;
  createdAt: string;
}

interface Brand {
  id: number;
  brandName: string;
  businessName: string;
  isActive: boolean;
}

interface CommissionPackage {
  id: number;
  packageName: string;
  description: string;
  userRole: string;
}

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [packages, setPackages] = useState<CommissionPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<Admin | null>(null);
  const [viewingAdmin, setViewingAdmin] = useState<Admin | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    mobile: '',
    brandId: '',
    businessName: '',
    gstNumber: '',
    panNumber: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    commissionPackageId: '',
  });

  useEffect(() => {
    fetchAdmins();
    fetchBrands();
    fetchPackages();
  }, []);

  async function fetchAdmins() {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/admins', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setAdmins(data.admins);
      }
    } catch (error) {
      console.error('Failed to fetch admins:', error);
      toast.error('Failed to load admins');
    } finally {
      setLoading(false);
    }
  }

  async function fetchBrands() {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/brands', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setBrands(data.brands || []);
      }
    } catch (error) {
      console.error('Failed to fetch brands:', error);
    }
  }

  async function fetchPackages() {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/super-admin/commission-packages', {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setPackages(data.packages || []);
      }
    } catch (error) {
      console.error('Failed to fetch packages:', error);
    }
  }

  function resetForm() {
    setFormData({
      email: '',
      password: '',
      fullName: '',
      mobile: '',
      brandId: '',
      businessName: '',
      gstNumber: '',
      panNumber: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      commissionPackageId: '',
    });
    setEditingAdmin(null);
    setShowPassword(false);
  }

  function handleCreateClick() {
    console.log('Create button clicked');
    resetForm();
    setShowCreateModal(true);
  }

  function handleEdit(admin: Admin) {
    setEditingAdmin(admin);
    setFormData({
      email: admin.email,
      password: '',
      fullName: admin.fullName,
      mobile: admin.mobile,
      brandId: admin.brandId?.toString() || '',
      businessName: admin.businessName || '',
      gstNumber: admin.gstNumber || '',
      panNumber: admin.panNumber || '',
      address: admin.address || '',
      city: admin.city || '',
      state: admin.state || '',
      pincode: admin.pincode || '',
      commissionPackageId: admin.commissionPackageId?.toString() || '',
    });
    setShowEditModal(true);
  }

  function handleView(admin: Admin) {
    setViewingAdmin(admin);
    setShowViewModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const url = editingAdmin
        ? `/api/super-admin/admins/${editingAdmin.id}`
        : '/api/super-admin/admins';
      const method = editingAdmin ? 'PUT' : 'POST';

      const payload: any = {
        email: formData.email,
        fullName: formData.fullName,
        mobile: formData.mobile,
        brandId: formData.brandId ? parseInt(formData.brandId) : null,
        businessName: formData.businessName || null,
        gstNumber: formData.gstNumber || null,
        panNumber: formData.panNumber || null,
        address: formData.address || null,
        city: formData.city || null,
        state: formData.state || null,
        pincode: formData.pincode || null,
        commissionPackageId: formData.commissionPackageId ? parseInt(formData.commissionPackageId) : null,
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success(editingAdmin ? 'Admin updated successfully' : 'Admin created successfully');
        setShowCreateModal(false);
        setShowEditModal(false);
        resetForm();
        fetchAdmins();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to save admin');
      }
    } catch (error) {
      console.error('Failed to save admin:', error);
      toast.error('Failed to save admin');
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Are you sure you want to delete this admin?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/super-admin/admins/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        toast.success('Admin deleted successfully');
        fetchAdmins();
      } else {
        toast.error('Failed to delete admin');
      }
    } catch (error) {
      console.error('Failed to delete admin:', error);
      toast.error('Failed to delete admin');
    }
  }

  async function toggleStatus(id: number, currentStatus: boolean) {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/super-admin/admins/${id}/toggle-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !currentStatus }),
      });

      if (response.ok) {
        toast.success(`Admin ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
        fetchAdmins();
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      console.error('Failed to toggle status:', error);
      toast.error('Failed to update status');
    }
  }

  // Filter admins
  const filteredAdmins = admins.filter((admin) => {
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && admin.isActive) ||
      (filterStatus === 'inactive' && !admin.isActive);

    const matchesSearch =
      admin.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.mobile.includes(searchQuery) ||
      (admin.brandName && admin.brandName.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesSearch;
  });

  // Calculate stats
  const stats = {
    total: admins.length,
    active: admins.filter((a) => a.isActive).length,
    inactive: admins.filter((a) => !a.isActive).length,
    withBrand: admins.filter((a) => a.brandId).length,
  };

  // Simple Modal Component
  const Modal = ({ isOpen, onClose, title, children }: any) => {
    const modalContentRef = React.useRef<HTMLDivElement>(null);
    const scrollPositionRef = React.useRef<number>(0);

    React.useEffect(() => {
      if (!isOpen || !modalContentRef.current) return;

      const modalContent = modalContentRef.current;
      
      // Store scroll position before any focus event
      const handleFocusIn = (e: FocusEvent) => {
        scrollPositionRef.current = modalContent.scrollTop;
      };

      // Restore scroll position after focus
      const handleFocus = (e: FocusEvent) => {
        requestAnimationFrame(() => {
          if (modalContent && scrollPositionRef.current !== undefined) {
            modalContent.scrollTop = scrollPositionRef.current;
          }
        });
      };

      modalContent.addEventListener('focusin', handleFocusIn, true);
      modalContent.addEventListener('focus', handleFocus, true);

      return () => {
        modalContent.removeEventListener('focusin', handleFocusIn, true);
        modalContent.removeEventListener('focus', handleFocus, true);
      };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
        <div 
          ref={modalContentRef}
          className="bg-background rounded-lg shadow-xl max-w-xl w-full max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-background z-10">
            <h2 className="text-lg font-bold">{title}</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="p-4">
            {children}
          </div>
        </div>
      </div>
    );
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Admins</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.active}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Inactive</CardDescription>
              <CardTitle className="text-3xl text-red-600">{stats.inactive}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>With Brand</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{stats.withBrand}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Admin Management</h2>
            <p className="text-muted-foreground">Create and manage white-label admins</p>
          </div>
          <Button onClick={handleCreateClick} className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Create Admin
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, email, mobile, or brand..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={filterStatus === 'all' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('all')}
                  size="sm"
                >
                  All
                </Button>
                <Button
                  variant={filterStatus === 'active' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('active')}
                  size="sm"
                >
                  Active
                </Button>
                <Button
                  variant={filterStatus === 'inactive' ? 'default' : 'outline'}
                  onClick={() => setFilterStatus('inactive')}
                  size="sm"
                >
                  Inactive
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : filteredAdmins.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No admins found</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Mobile</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Wallet</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAdmins.map((admin) => (
                      <TableRow key={admin.id}>
                        <TableCell className="font-medium">{admin.fullName}</TableCell>
                        <TableCell>{admin.email}</TableCell>
                        <TableCell>{admin.mobile}</TableCell>
                        <TableCell>
                          {admin.brandName ? (
                            <Badge variant="outline">{admin.brandName}</Badge>
                          ) : (
                            <span className="text-muted-foreground">No Brand</span>
                          )}
                        </TableCell>
                        <TableCell>₹{parseFloat(admin.walletBalance).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={admin.isActive ? 'default' : 'secondary'}>
                            {admin.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(admin.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleView(admin)}
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(admin)}
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleStatus(admin.id, admin.isActive)}
                              title={admin.isActive ? 'Deactivate' : 'Activate'}
                            >
                              <Power className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(admin.id)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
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

        {/* Create/Edit Modal */}
        <Modal 
          isOpen={showCreateModal || showEditModal} 
          onClose={() => {
            setShowCreateModal(false);
            setShowEditModal(false);
            resetForm();
          }}
          title={editingAdmin ? 'Edit Admin' : 'Create New Admin'}
        >
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Basic Information */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="fullName" className="text-xs">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                    placeholder="Enter full name"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email" className="text-xs">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="admin@example.com"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="mobile" className="text-xs">Mobile *</Label>
                  <Input
                    id="mobile"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    required
                    placeholder="10-digit mobile number"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="password" className="text-xs">Password {!editingAdmin && '*'}</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required={!editingAdmin}
                      placeholder={editingAdmin ? 'Leave blank to keep current' : 'Enter password'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Brand & Commission */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Brand & Commission</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="brandId" className="text-xs">Assign Brand</Label>
                  <select
                    id="brandId"
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    className="w-full px-2 py-1.5 text-sm border border-input rounded-md bg-background"
                  >
                    <option value="">No Brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id.toString()}>
                        {brand.brandName} - {brand.businessName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="commissionPackageId" className="text-xs">Commission Package</Label>
                  <select
                    id="commissionPackageId"
                    value={formData.commissionPackageId}
                    onChange={(e) => setFormData({ ...formData, commissionPackageId: e.target.value })}
                    className="w-full px-2 py-1.5 text-sm border border-input rounded-md bg-background"
                  >
                    <option value="">No Package</option>
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id.toString()}>
                        {pkg.packageName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Business Details */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Business Details (Optional)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="businessName" className="text-xs">Business Name</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder="Enter business name"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="gstNumber" className="text-xs">GST Number</Label>
                  <Input
                    id="gstNumber"
                    value={formData.gstNumber}
                    onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                    placeholder="Enter GST number"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="panNumber" className="text-xs">PAN Number</Label>
                  <Input
                    id="panNumber"
                    value={formData.panNumber}
                    onChange={(e) => setFormData({ ...formData, panNumber: e.target.value })}
                    placeholder="Enter PAN number"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="city" className="text-xs">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Enter city"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="state" className="text-xs">State</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="Enter state"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pincode" className="text-xs">Pincode</Label>
                  <Input
                    id="pincode"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="Enter pincode"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="address" className="text-xs">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter full address"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setShowCreateModal(false);
                  setShowEditModal(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingAdmin ? 'Update Admin' : 'Create Admin'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* View Modal */}
        <Modal 
          isOpen={showViewModal} 
          onClose={() => setShowViewModal(false)}
          title="Admin Details"
        >
          {viewingAdmin && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Full Name</Label>
                  <p className="font-medium">{viewingAdmin.fullName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Email</Label>
                  <p className="font-medium">{viewingAdmin.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Mobile</Label>
                  <p className="font-medium">{viewingAdmin.mobile}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p>
                    <Badge variant={viewingAdmin.isActive ? 'default' : 'secondary'}>
                      {viewingAdmin.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Brand</Label>
                  <p className="font-medium">{viewingAdmin.brandName || 'No Brand'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Wallet Balance</Label>
                  <p className="font-medium">₹{parseFloat(viewingAdmin.walletBalance).toFixed(2)}</p>
                </div>
                {viewingAdmin.businessName && (
                  <div>
                    <Label className="text-muted-foreground">Business Name</Label>
                    <p className="font-medium">{viewingAdmin.businessName}</p>
                  </div>
                )}
                {viewingAdmin.gstNumber && (
                  <div>
                    <Label className="text-muted-foreground">GST Number</Label>
                    <p className="font-medium">{viewingAdmin.gstNumber}</p>
                  </div>
                )}
                {viewingAdmin.panNumber && (
                  <div>
                    <Label className="text-muted-foreground">PAN Number</Label>
                    <p className="font-medium">{viewingAdmin.panNumber}</p>
                  </div>
                )}
                {viewingAdmin.city && (
                  <div>
                    <Label className="text-muted-foreground">City</Label>
                    <p className="font-medium">{viewingAdmin.city}</p>
                  </div>
                )}
                {viewingAdmin.state && (
                  <div>
                    <Label className="text-muted-foreground">State</Label>
                    <p className="font-medium">{viewingAdmin.state}</p>
                  </div>
                )}
                {viewingAdmin.pincode && (
                  <div>
                    <Label className="text-muted-foreground">Pincode</Label>
                    <p className="font-medium">{viewingAdmin.pincode}</p>
                  </div>
                )}
              </div>
              {viewingAdmin.address && (
                <div>
                  <Label className="text-muted-foreground">Address</Label>
                  <p className="font-medium">{viewingAdmin.address}</p>
                </div>
              )}
              <div>
                <Label className="text-muted-foreground">Created At</Label>
                <p className="font-medium">{new Date(viewingAdmin.createdAt).toLocaleString()}</p>
              </div>
            </div>
          )}
          <div className="flex justify-end pt-4 border-t">
            <Button onClick={() => setShowViewModal(false)}>Close</Button>
          </div>
        </Modal>
      </div>
    </SuperAdminDashboard>
  );
}
