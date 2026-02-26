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
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, Eye, EyeOff, CheckCircle2, Building2, UserCheck, Globe, Copy, X as XIcon } from 'lucide-react';
import { toast } from 'sonner';

interface Brand {
  id: number;
  brandName: string;
  businessName: string;
  domain: string | null;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  supportEmail: string | null;
  supportPhone: string | null;
  address: string | null;
  ekoDeveloperKey: string | null;
  ekoSecretKey: string | null;
  ekoInitiatorId: string | null;
  ekoUserCode: string | null;
  isActive: boolean;
  createdAt: string;
}

interface BrandFormData {
  brandName: string;
  businessName: string;
  domain: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  ekoDeveloperKey: string;
  ekoSecretKey: string;
  ekoInitiatorId: string;
  ekoUserCode: string;
  // Admin auto-creation fields
  adminEmail: string;
  adminPassword: string;
  adminFullName: string;
  adminMobile: string;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [showEkoCredentials, setShowEkoCredentials] = useState(false);
  const [createdBrandInfo, setCreatedBrandInfo] = useState<{
    brand: Brand;
    admin?: { id: number; email: string; fullName: string; mobile: string };
  } | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [formData, setFormData] = useState<BrandFormData>({
    brandName: '',
    businessName: '',
    domain: '',
    logoUrl: '',
    faviconUrl: '',
    primaryColor: '#3B82F6',
    secondaryColor: '#10B981',
    supportEmail: '',
    supportPhone: '',
    address: '',
    ekoDeveloperKey: '',
    ekoSecretKey: '',
    ekoInitiatorId: '',
    ekoUserCode: '',
    adminEmail: '',
    adminPassword: '',
    adminFullName: '',
    adminMobile: '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await fetch('/api/super-admin/brands', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch brands');

      const data = await response.json();
      setBrands(data.brands || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
      toast.error('Failed to load brands');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'brands/logos');

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      return data.url;
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error('Failed to upload logo');
      return null;
    }
  };

  const handleFaviconUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'brands/favicons');

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      return data.url;
    } catch (error) {
      console.error('Error uploading favicon:', error);
      toast.error('Failed to upload favicon');
      return null;
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFaviconFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFaviconFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFaviconPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Upload files if selected
      let logoUrl = formData.logoUrl;
      let faviconUrl = formData.faviconUrl;

      if (logoFile) {
        const uploadedLogoUrl = await handleLogoUpload(logoFile);
        if (uploadedLogoUrl) logoUrl = uploadedLogoUrl;
      }

      if (faviconFile) {
        const uploadedFaviconUrl = await handleFaviconUpload(faviconFile);
        if (uploadedFaviconUrl) faviconUrl = uploadedFaviconUrl;
      }

      const url = editingBrand
        ? `/api/super-admin/brands/${editingBrand.id}`
        : '/api/super-admin/brands';

      const method = editingBrand ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          ...formData,
          logoUrl,
          faviconUrl,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save brand');
      }

      const result = await response.json();

      if (editingBrand) {
        toast.success('Brand updated successfully');
      } else {
        // Show success dialog with brand ID and admin info
        setCreatedBrandInfo({
          brand: result.brand,
          admin: result.admin,
        });
        setShowSuccessDialog(true);
      }

      setIsDialogOpen(false);
      resetForm();
      fetchBrands();
    } catch (error) {
      console.error('Error saving brand:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to save brand');
    }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({
      brandName: brand.brandName,
      businessName: brand.businessName,
      domain: brand.domain || '',
      logoUrl: brand.logoUrl || '',
      faviconUrl: brand.faviconUrl || '',
      primaryColor: brand.primaryColor,
      secondaryColor: brand.secondaryColor,
      supportEmail: brand.supportEmail || '',
      supportPhone: brand.supportPhone || '',
      address: brand.address || '',
      ekoDeveloperKey: brand.ekoDeveloperKey || '',
      ekoSecretKey: brand.ekoSecretKey || '',
      ekoInitiatorId: brand.ekoInitiatorId || '',
      ekoUserCode: brand.ekoUserCode || '',
      adminEmail: '',
      adminPassword: '',
      adminFullName: '',
      adminMobile: '',
    });
    // Set preview images from existing URLs
    setLogoPreview(brand.logoUrl || '');
    setFaviconPreview(brand.faviconUrl || '');
    setLogoFile(null);
    setFaviconFile(null);
    setIsDialogOpen(true);
  };

  const handleDelete = async (brandId: number) => {
    if (!confirm('Are you sure you want to delete this brand?')) return;

    try {
      const response = await fetch(`/api/super-admin/brands/${brandId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) throw new Error('Failed to delete brand');

      toast.success('Brand deleted successfully');
      fetchBrands();
    } catch (error) {
      console.error('Error deleting brand:', error);
      toast.error('Failed to delete brand');
    }
  };

  const resetForm = () => {
    setFormData({
      brandName: '',
      businessName: '',
      domain: '',
      logoUrl: '',
      faviconUrl: '',
      primaryColor: '#3B82F6',
      secondaryColor: '#10B981',
      supportEmail: '',
      supportPhone: '',
      address: '',
      ekoDeveloperKey: '',
      ekoSecretKey: '',
      ekoInitiatorId: '',
      ekoUserCode: '',
      adminEmail: '',
      adminPassword: '',
      adminFullName: '',
      adminMobile: '',
    });
    setLogoFile(null);
    setFaviconFile(null);
    setLogoPreview('');
    setFaviconPreview('');
    setEditingBrand(null);
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Brand Management</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage white-label brands for your admins
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="mr-2 h-4 w-4" />
                Create Brand
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingBrand ? 'Edit Brand' : 'Create New Brand'}</DialogTitle>
                <DialogDescription>
                  Configure brand identity and Eko API credentials
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Brand Identity Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Brand Identity</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="brandName">Brand Name *</Label>
                      <Input
                        id="brandName"
                        value={formData.brandName}
                        onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                        placeholder="PayMitra"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessName">Business Name *</Label>
                      <Input
                        id="businessName"
                        value={formData.businessName}
                        onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                        placeholder="PayMitra Financial Services Pvt Ltd"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="domain">Custom Domain</Label>
                    <Input
                      id="domain"
                      value={formData.domain}
                      onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                      placeholder="paymitra.example.com"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Logo</Label>
                      <div className="space-y-2">
                        {(logoPreview || formData.logoUrl) && (
                          <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-white">
                            <img
                              src={logoPreview || formData.logoUrl}
                              alt="Logo preview"
                              className="w-full h-full object-contain p-2"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-1 right-1 h-6 w-6 p-0"
                              onClick={() => {
                                setLogoFile(null);
                                setLogoPreview('');
                                setFormData({ ...formData, logoUrl: '' });
                              }}
                            >
                              <XIcon className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoFileChange}
                        />
                        <p className="text-xs text-muted-foreground">Recommended: 200x200px PNG or SVG</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Favicon</Label>
                      <div className="space-y-2">
                        {(faviconPreview || formData.faviconUrl) && (
                          <div className="relative w-16 h-16 border rounded-lg overflow-hidden bg-white">
                            <img
                              src={faviconPreview || formData.faviconUrl}
                              alt="Favicon preview"
                              className="w-full h-full object-contain p-1"
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-0 right-0 h-6 w-6 p-0"
                              onClick={() => {
                                setFaviconFile(null);
                                setFaviconPreview('');
                                setFormData({ ...formData, faviconUrl: '' });
                              }}
                            >
                              <XIcon className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        <Input
                          type="file"
                          accept="image/x-icon,image/png,image/svg+xml"
                          onChange={handleFaviconFileChange}
                        />
                        <p className="text-xs text-muted-foreground">Recommended: 32x32px ICO or PNG</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="primaryColor"
                          type="color"
                          value={formData.primaryColor}
                          onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                          className="w-20 h-10"
                        />
                        <Input
                          value={formData.primaryColor}
                          onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                          placeholder="#3B82F6"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="secondaryColor">Secondary Color</Label>
                      <div className="flex gap-2">
                        <Input
                          id="secondaryColor"
                          type="color"
                          value={formData.secondaryColor}
                          onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                          className="w-20 h-10"
                        />
                        <Input
                          value={formData.secondaryColor}
                          onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                          placeholder="#10B981"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Support Information Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Support Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="supportEmail">Support Email</Label>
                      <Input
                        id="supportEmail"
                        type="email"
                        value={formData.supportEmail}
                        onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
                        placeholder="support@paymitra.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supportPhone">Support Phone</Label>
                      <Input
                        id="supportPhone"
                        value={formData.supportPhone}
                        onChange={(e) => setFormData({ ...formData, supportPhone: e.target.value })}
                        placeholder="+91 9999999999"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Business Address</Label>
                    <Textarea
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="123 Business Street, City, State - 123456"
                      rows={3}
                    />
                  </div>
                </div>

                {/* Brand Admin Auto-Creation Section */}
                {!editingBrand && (
                  <div className="space-y-4 border-t pt-4">
                    <div>
                      <h3 className="text-lg font-semibold">Brand Admin (Auto-Create)</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Automatically create an admin account for this brand
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="adminEmail">Admin Email *</Label>
                        <Input
                          id="adminEmail"
                          type="email"
                          value={formData.adminEmail}
                          onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                          placeholder="admin@example.com"
                          required={!editingBrand}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="adminPassword">Admin Password *</Label>
                        <Input
                          id="adminPassword"
                          type="password"
                          value={formData.adminPassword}
                          onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                          placeholder="Minimum 8 characters"
                          required={!editingBrand}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="adminFullName">Admin Full Name *</Label>
                        <Input
                          id="adminFullName"
                          value={formData.adminFullName}
                          onChange={(e) => setFormData({ ...formData, adminFullName: e.target.value })}
                          placeholder="John Doe"
                          required={!editingBrand}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="adminMobile">Admin Mobile *</Label>
                        <Input
                          id="adminMobile"
                          value={formData.adminMobile}
                          onChange={(e) => setFormData({ ...formData, adminMobile: e.target.value })}
                          placeholder="9876543210"
                          required={!editingBrand}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Eko API Configuration Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Eko API Configuration</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowEkoCredentials(!showEkoCredentials)}
                    >
                      {showEkoCredentials ? (
                        <>
                          <EyeOff className="mr-2 h-4 w-4" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="mr-2 h-4 w-4" />
                          Show
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ekoDeveloperKey">Developer Key</Label>
                      <Input
                        id="ekoDeveloperKey"
                        type={showEkoCredentials ? 'text' : 'password'}
                        value={formData.ekoDeveloperKey}
                        onChange={(e) => setFormData({ ...formData, ekoDeveloperKey: e.target.value })}
                        placeholder="Enter Eko developer key"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ekoSecretKey">Secret Key</Label>
                      <Input
                        id="ekoSecretKey"
                        type={showEkoCredentials ? 'text' : 'password'}
                        value={formData.ekoSecretKey}
                        onChange={(e) => setFormData({ ...formData, ekoSecretKey: e.target.value })}
                        placeholder="Enter Eko secret key"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ekoInitiatorId">Initiator ID</Label>
                      <Input
                        id="ekoInitiatorId"
                        value={formData.ekoInitiatorId}
                        onChange={(e) => setFormData({ ...formData, ekoInitiatorId: e.target.value })}
                        placeholder="9962981729"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ekoUserCode">User Code</Label>
                      <Input
                        id="ekoUserCode"
                        value={formData.ekoUserCode}
                        onChange={(e) => setFormData({ ...formData, ekoUserCode: e.target.value })}
                        placeholder="10171001"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingBrand ? 'Update Brand' : 'Create Brand'}</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Brands</CardTitle>
            <CardDescription>Manage white-label brands and their configurations</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading brands...</div>
            ) : brands.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No brands found. Create your first brand to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Logo</TableHead>
                    <TableHead>Brand Name</TableHead>
                    <TableHead>Business Name</TableHead>
                    <TableHead>Domain</TableHead>
                    <TableHead>Colors</TableHead>
                    <TableHead>Eko Config</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brands.map((brand) => (
                    <TableRow key={brand.id}>
                      <TableCell>
                        {brand.logoUrl ? (
                          <div className="w-12 h-12 border rounded-lg overflow-hidden bg-white flex items-center justify-center">
                            <img
                              src={brand.logoUrl}
                              alt={`${brand.brandName} logo`}
                              className="w-full h-full object-contain p-1"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 border rounded-lg bg-muted flex items-center justify-center">
                            <Building2 className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{brand.brandName}</TableCell>
                      <TableCell>{brand.businessName}</TableCell>
                      <TableCell>
                        {brand.domain ? (
                          <span className="text-sm">{brand.domain}</span>
                        ) : (
                          <span className="text-muted-foreground text-sm">No domain</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <div
                            className="w-6 h-6 rounded border"
                            style={{ backgroundColor: brand.primaryColor }}
                            title={`Primary: ${brand.primaryColor}`}
                          />
                          <div
                            className="w-6 h-6 rounded border"
                            style={{ backgroundColor: brand.secondaryColor }}
                            title={`Secondary: ${brand.secondaryColor}`}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        {brand.ekoDeveloperKey ? (
                          <Badge variant="default">Configured</Badge>
                        ) : (
                          <Badge variant="secondary">Not Set</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {brand.isActive ? (
                          <Badge variant="default">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(brand)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(brand.id)}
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

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-6 w-6" />
              Brand Created Successfully!
            </DialogTitle>
            <DialogDescription>
              Your brand has been created and configured. Here are the important details:
            </DialogDescription>
          </DialogHeader>
          
          {createdBrandInfo && (
            <div className="space-y-6">
              {/* Brand Information */}
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Brand Information
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Brand ID:</span>
                    <p className="font-mono font-bold text-lg text-primary">{createdBrandInfo.brand.id}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Brand Name:</span>
                    <p className="font-semibold">{createdBrandInfo.brand.brandName}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Business Name:</span>
                    <p className="font-semibold">{createdBrandInfo.brand.businessName}</p>
                  </div>
                  {createdBrandInfo.brand.domain && (
                    <div>
                      <span className="text-muted-foreground">Domain:</span>
                      <p className="font-semibold">{createdBrandInfo.brand.domain}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Information */}
              {createdBrandInfo.admin && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <UserCheck className="h-5 w-5 text-green-600" />
                    Brand Admin Created
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Admin ID:</span>
                      <p className="font-mono font-bold text-green-600">{createdBrandInfo.admin.id}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Full Name:</span>
                      <p className="font-semibold">{createdBrandInfo.admin.fullName}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email:</span>
                      <p className="font-semibold">{createdBrandInfo.admin.email}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Mobile:</span>
                      <p className="font-semibold">{createdBrandInfo.admin.mobile}</p>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-white rounded border border-green-200">
                    <p className="text-xs text-muted-foreground mb-1">Login Credentials:</p>
                    <p className="text-sm"><strong>Email:</strong> {createdBrandInfo.admin.email}</p>
                    <p className="text-sm"><strong>Password:</strong> (as set during creation)</p>
                  </div>
                </div>
              )}

              {/* Landing Page URL */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-blue-600" />
                  Brand Landing Page
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  Your brand's custom landing page is now available:
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-white px-3 py-2 rounded border text-sm">
                    {window.location.origin}/landing?brand={createdBrandInfo.brand.id}
                  </code>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `${window.location.origin}/landing?brand=${createdBrandInfo.brand.id}`
                      );
                      toast.success('URL copied to clipboard!');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                {createdBrandInfo.brand.domain && (
                  <p className="text-xs text-muted-foreground mt-2">
                    💡 Once DNS is configured, this will also be accessible at: <strong>{createdBrandInfo.brand.domain}</strong>
                  </p>
                )}
              </div>

              {/* Next Steps */}
              <div className="bg-muted rounded-lg p-4">
                <h3 className="font-semibold mb-2">Next Steps:</h3>
                <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                  <li>Share the login credentials with your brand admin</li>
                  <li>Configure commission slabs for this brand</li>
                  <li>Set up Eko API credentials if not already done</li>
                  {createdBrandInfo.brand.domain && (
                    <li>Configure DNS records to point {createdBrandInfo.brand.domain} to this platform</li>
                  )}
                </ul>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowSuccessDialog(false);
                setCreatedBrandInfo(null);
              }}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                window.open(`/landing?brand=${createdBrandInfo?.brand.id}`, '_blank');
              }}
            >
              View Landing Page
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </SuperAdminDashboard>
  );
}
