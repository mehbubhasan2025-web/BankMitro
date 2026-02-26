'use client';

import { useState, useEffect } from 'react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, Copy, RefreshCw, Key, Mail, Phone, User, Building2 } from 'lucide-react';
import { toast } from 'sonner';

interface Admin {
  id: number;
  email: string;
  fullName: string;
  mobile: string;
  brandId: number | null;
  brandName: string | null;
  isActive: boolean;
  businessName: string | null;
  createdAt: string;
}

export default function AdminCredentialsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPasswords, setShowPasswords] = useState<Record<number, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [generatedPasswords, setGeneratedPasswords] = useState<Record<number, string>>({});

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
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
  };

  const togglePasswordVisibility = (adminId: number) => {
    setShowPasswords(prev => ({
      ...prev,
      [adminId]: !prev[adminId]
    }));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const generateRandomPassword = () => {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  };

  const handleGeneratePassword = (adminId: number) => {
    const newPassword = generateRandomPassword();
    setGeneratedPasswords(prev => ({
      ...prev,
      [adminId]: newPassword
    }));
    toast.success('New password generated. Click "Update Password" to save.');
  };

  const handleUpdatePassword = async (adminId: number) => {
    const newPassword = generatedPasswords[adminId];
    if (!newPassword) {
      toast.error('No password generated');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/super-admin/admins/${adminId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ password: newPassword }),
      });

      if (response.ok) {
        toast.success('Password updated successfully');
        // Keep the password visible for copying
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update password');
      }
    } catch (error) {
      console.error('Failed to update password:', error);
      toast.error('Failed to update password');
    }
  };

  const copyAllCredentials = (admin: Admin) => {
    const password = generatedPasswords[admin.id] || '[Password not shown - generate new password]';
    const credentials = `
Admin Credentials for ${admin.fullName}
${'='.repeat(50)}
Name: ${admin.fullName}
Email: ${admin.email}
Mobile: ${admin.mobile}
Password: ${password}
Brand: ${admin.brandName || 'No brand assigned'}
Business: ${admin.businessName || 'N/A'}
Status: ${admin.isActive ? 'Active' : 'Inactive'}
${'='.repeat(50)}
Login URL: ${window.location.origin}/login
    `.trim();
    
    navigator.clipboard.writeText(credentials);
    toast.success('All credentials copied to clipboard');
  };

  // Filter admins
  const filteredAdmins = admins.filter((admin) => {
    const matchesSearch =
      searchQuery === '' ||
      admin.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.mobile.includes(searchQuery) ||
      (admin.brandName && admin.brandName.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSearch;
  });

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Admin Credentials</h2>
            <p className="text-muted-foreground">View and manage admin login credentials</p>
          </div>
        </div>

        {/* Info Card */}
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-blue-900 dark:text-blue-100 flex items-center gap-2">
              <Key className="h-5 w-5" />
              Security Notice
            </CardTitle>
          </CardHeader>
          <CardContent className="text-blue-800 dark:text-blue-200 space-y-2">
            <p>• This page displays sensitive admin credentials. Keep this information secure.</p>
            <p>• Passwords are hashed in the database and cannot be retrieved. Generate new passwords if needed.</p>
            <p>• Always use the "Copy" button to avoid typos when sharing credentials.</p>
            <p>• Admins can change their passwords after first login from their profile settings.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>All Admin Credentials</CardTitle>
                <CardDescription>View login details for all admins</CardDescription>
              </div>
              <Input
                placeholder="Search by name, email, mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : filteredAdmins.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {admins.length === 0
                  ? 'No admins found. Create your first admin.'
                  : 'No admins match your search.'}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredAdmins.map((admin) => (
                  <Card key={admin.id} className="border-2">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-xl">{admin.fullName}</CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-1">
                              <Badge variant={admin.isActive ? 'default' : 'secondary'}>
                                {admin.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                              {admin.brandName && (
                                <Badge variant="outline">
                                  <Building2 className="h-3 w-3 mr-1" />
                                  {admin.brandName}
                                </Badge>
                              )}
                            </CardDescription>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyAllCredentials(admin)}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy All
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Email */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            Email
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input value={admin.email} readOnly className="font-mono" />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(admin.email, 'Email')}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Mobile */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            Mobile
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input value={admin.mobile} readOnly className="font-mono" />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(admin.mobile, 'Mobile')}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2 md:col-span-2">
                          <Label className="text-sm font-medium flex items-center gap-2">
                            <Key className="h-4 w-4" />
                            Password
                          </Label>
                          <div className="flex items-center gap-2">
                            <Input
                              type={showPasswords[admin.id] ? 'text' : 'password'}
                              value={generatedPasswords[admin.id] || ''}
                              readOnly
                              className="font-mono"
                              placeholder="Generate new password to view"
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => togglePasswordVisibility(admin.id)}
                              disabled={!generatedPasswords[admin.id]}
                            >
                              {showPasswords[admin.id] ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                            {generatedPasswords[admin.id] && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyToClipboard(generatedPasswords[admin.id], 'Password')}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleGeneratePassword(admin.id)}
                            >
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Generate
                            </Button>
                            {generatedPasswords[admin.id] && (
                              <Button
                                size="sm"
                                onClick={() => handleUpdatePassword(admin.id)}
                              >
                                Update Password
                              </Button>
                            )}
                          </div>
                          {generatedPasswords[admin.id] && (
                            <p className="text-xs text-amber-600 dark:text-amber-400">
                              ⚠️ New password generated. Click "Update Password" to save it to the database.
                            </p>
                          )}
                        </div>

                        {/* Business Name */}
                        {admin.businessName && (
                          <div className="space-y-2 md:col-span-2">
                            <Label className="text-sm font-medium flex items-center gap-2">
                              <Building2 className="h-4 w-4" />
                              Business Name
                            </Label>
                            <Input value={admin.businessName} readOnly />
                          </div>
                        )}

                        {/* Login URL */}
                        <div className="space-y-2 md:col-span-2">
                          <Label className="text-sm font-medium">Login URL</Label>
                          <div className="flex items-center gap-2">
                            <Input
                              value={`${window.location.origin}/login`}
                              readOnly
                              className="font-mono text-sm"
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(`${window.location.origin}/login`, 'Login URL')}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </SuperAdminDashboard>
  );
}

function Label({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <label className={`text-sm font-medium ${className}`}>{children}</label>;
}
