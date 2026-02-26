import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  User,

  CreditCard,
  Shield,
  Camera,
  Edit,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  Wifi,
  WifiOff,
  Settings,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import RoleBasedDashboard from '@/layouts/RoleBasedDashboard';

export default function ProfilePage() {
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingBank, setIsEditingBank] = useState(false);
  const [deviceConnected, setDeviceConnected] = useState(true);

  // Mock data
  const profileData = {
    name: 'Rajesh Kumar',
    email: 'rajesh.kumar@example.com',
    phone: '+91 98765 43210',
    alternatePhone: '+91 98765 43211',
    address: '123, MG Road, Bangalore',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560001',
    shopName: 'Kumar Enterprises',
    gstNumber: '29ABCDE1234F1Z5',
    panNumber: 'ABCDE1234F',
    aadharNumber: '1234 5678 9012',
    retailerId: 'RM12345',
    role: 'Retailer',
    joinDate: '2024-01-15',
    status: 'Active',
  };

  const bankDetails = {
    accountName: 'Rajesh Kumar',
    accountNumber: '1234567890',
    ifscCode: 'HDFC0001234',
    bankName: 'HDFC Bank',
    branchName: 'MG Road Branch',
    accountType: 'Savings',
  };

  const kycDocuments = [
    { name: 'PAN Card', status: 'verified', uploadDate: '2024-01-15' },
    { name: 'Aadhar Card', status: 'verified', uploadDate: '2024-01-15' },
    { name: 'Bank Statement', status: 'verified', uploadDate: '2024-01-15' },
    { name: 'Shop Photo', status: 'verified', uploadDate: '2024-01-15' },
    { name: 'GST Certificate', status: 'pending', uploadDate: '2024-01-20' },
  ];

  const deviceInfo = {
    deviceName: 'Mantra MFS100',
    serialNumber: 'MFS100-SN-123456',
    firmwareVersion: 'v2.1.5',
    lastConnected: '2024-12-28 10:30 AM',
    status: deviceConnected ? 'Connected' : 'Disconnected',
  };

  const getStatusBadge = (status: string) => {
    if (status === 'verified') {
      return (
        <Badge className="bg-success text-success-foreground">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Verified
        </Badge>
      );
    }
    if (status === 'pending') {
      return (
        <Badge variant="secondary">
          <AlertCircle className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    }
    return (
      <Badge variant="destructive">
        <X className="h-3 w-3 mr-1" />
        Rejected
      </Badge>
    );
  };

  return (
    <RoleBasedDashboard>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Profile Settings</h1>
            <p className="text-muted-foreground">Manage your account information and preferences</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="default" className="bg-success text-success-foreground">
              <CheckCircle2 className="h-4 w-4 mr-1" />
              KYC Verified
            </Badge>
            <Badge variant="secondary">{profileData.role}</Badge>
          </div>
        </div>

        {/* Profile Overview Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="relative">
                <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-12 w-12 text-primary" />
                </div>
                <Button
                  size="icon"
                  className="absolute bottom-0 right-0 h-8 w-8 rounded-full"
                  variant="default"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{profileData.name}</h2>
                <p className="text-muted-foreground">{profileData.email}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="outline" className="font-mono">
                    ID: {profileData.retailerId}
                  </Badge>
                  <Badge variant="outline">Joined: {profileData.joinDate}</Badge>
                  <Badge variant="default" className="bg-success text-success-foreground">
                    {profileData.status}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="personal" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="personal">
              <User className="h-4 w-4 mr-2" />
              Personal Info
            </TabsTrigger>
            <TabsTrigger value="bank">
              <CreditCard className="h-4 w-4 mr-2" />
              Bank Details
            </TabsTrigger>
            <TabsTrigger value="kyc">
              <Shield className="h-4 w-4 mr-2" />
              KYC Documents
            </TabsTrigger>
            <TabsTrigger value="device">
              <Settings className="h-4 w-4 mr-2" />
              Device
            </TabsTrigger>
          </TabsList>

          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details and contact information</CardDescription>
                  </div>
                  {!isEditingPersonal ? (
                    <Button onClick={() => setIsEditingPersonal(true)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setIsEditingPersonal(false)}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button onClick={() => setIsEditingPersonal(false)}>
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input
                      value={profileData.name}
                      disabled={!isEditingPersonal}
                      className={!isEditingPersonal ? 'bg-muted' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <Input
                      type="email"
                      value={profileData.email}
                      disabled={!isEditingPersonal}
                      className={!isEditingPersonal ? 'bg-muted' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input
                      value={profileData.phone}
                      disabled={!isEditingPersonal}
                      className={!isEditingPersonal ? 'bg-muted' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Alternate Phone</Label>
                    <Input
                      value={profileData.alternatePhone}
                      disabled={!isEditingPersonal}
                      className={!isEditingPersonal ? 'bg-muted' : ''}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Address</Label>
                  <Textarea
                    value={profileData.address}
                    disabled={!isEditingPersonal}
                    className={!isEditingPersonal ? 'bg-muted' : ''}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input
                      value={profileData.city}
                      disabled={!isEditingPersonal}
                      className={!isEditingPersonal ? 'bg-muted' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Select disabled={!isEditingPersonal} defaultValue={profileData.state}>
                      <SelectTrigger className={!isEditingPersonal ? 'bg-muted' : ''}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Karnataka">Karnataka</SelectItem>
                        <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                        <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Pincode</Label>
                    <Input
                      value={profileData.pincode}
                      disabled={!isEditingPersonal}
                      className={!isEditingPersonal ? 'bg-muted' : ''}
                    />
                  </div>
                </div>

                <div className="border-t pt-6 space-y-4">
                  <h3 className="font-semibold">Business Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Shop Name</Label>
                      <Input
                        value={profileData.shopName}
                        disabled={!isEditingPersonal}
                        className={!isEditingPersonal ? 'bg-muted' : ''}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>GST Number</Label>
                      <Input
                        value={profileData.gstNumber}
                        disabled={!isEditingPersonal}
                        className={!isEditingPersonal ? 'bg-muted font-mono' : 'font-mono'}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>PAN Number</Label>
                      <Input
                        value={profileData.panNumber}
                        disabled={!isEditingPersonal}
                        className={!isEditingPersonal ? 'bg-muted font-mono' : 'font-mono'}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Aadhar Number</Label>
                      <Input
                        value={profileData.aadharNumber}
                        disabled={!isEditingPersonal}
                        className={!isEditingPersonal ? 'bg-muted font-mono' : 'font-mono'}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bank Details Tab */}
          <TabsContent value="bank" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Bank Account Details</CardTitle>
                    <CardDescription>Manage your bank account for settlements</CardDescription>
                  </div>
                  {!isEditingBank ? (
                    <Button onClick={() => setIsEditingBank(true)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => setIsEditingBank(false)}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                      <Button onClick={() => setIsEditingBank(false)}>
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Account Holder Name</Label>
                    <Input
                      value={bankDetails.accountName}
                      disabled={!isEditingBank}
                      className={!isEditingBank ? 'bg-muted' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input
                      value={bankDetails.accountNumber}
                      disabled={!isEditingBank}
                      className={!isEditingBank ? 'bg-muted font-mono' : 'font-mono'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>IFSC Code</Label>
                    <Input
                      value={bankDetails.ifscCode}
                      disabled={!isEditingBank}
                      className={!isEditingBank ? 'bg-muted font-mono' : 'font-mono'}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Type</Label>
                    <Select disabled={!isEditingBank} defaultValue={bankDetails.accountType}>
                      <SelectTrigger className={!isEditingBank ? 'bg-muted' : ''}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Savings">Savings</SelectItem>
                        <SelectItem value="Current">Current</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input
                      value={bankDetails.bankName}
                      disabled={!isEditingBank}
                      className={!isEditingBank ? 'bg-muted' : ''}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Branch Name</Label>
                    <Input
                      value={bankDetails.branchName}
                      disabled={!isEditingBank}
                      className={!isEditingBank ? 'bg-muted' : ''}
                    />
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium mb-1">Important Note</p>
                      <p className="text-muted-foreground">
                        Bank account details are used for settlement transfers. Ensure all information is accurate.
                        Changes to bank details may require re-verification.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* KYC Documents Tab */}
          <TabsContent value="kyc" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>KYC Documents</CardTitle>
                <CardDescription>Upload and manage your verification documents</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {kycDocuments.map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-muted-foreground">Uploaded on {doc.uploadDate}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(doc.status)}
                        <Button variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-2" />
                          Re-upload
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 border-2 border-dashed border-border rounded-lg text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-medium mb-1">Upload Additional Documents</p>
                  <p className="text-sm text-muted-foreground mb-3">
                    Drag and drop files here or click to browse
                  </p>
                  <Button variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Files
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Device Tab */}
          <TabsContent value="device" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Biometric Device</CardTitle>
                <CardDescription>Manage your AEPS biometric device</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    {deviceConnected ? (
                      <Wifi className="h-8 w-8 text-success" />
                    ) : (
                      <WifiOff className="h-8 w-8 text-destructive" />
                    )}
                    <div>
                      <p className="font-semibold">Device Status</p>
                      <p className="text-sm text-muted-foreground">{deviceInfo.status}</p>
                    </div>
                  </div>
                  <Badge
                    className={
                      deviceConnected
                        ? 'bg-success text-success-foreground'
                        : 'bg-destructive text-destructive-foreground'
                    }
                  >
                    {deviceInfo.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Device Name</Label>
                    <Input value={deviceInfo.deviceName} disabled className="bg-muted" />
                  </div>
                  <div className="space-y-2">
                    <Label>Serial Number</Label>
                    <Input value={deviceInfo.serialNumber} disabled className="bg-muted font-mono" />
                  </div>
                  <div className="space-y-2">
                    <Label>Firmware Version</Label>
                    <Input value={deviceInfo.firmwareVersion} disabled className="bg-muted font-mono" />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Connected</Label>
                    <Input value={deviceInfo.lastConnected} disabled className="bg-muted" />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => setDeviceConnected(!deviceConnected)}>
                    Test Device
                  </Button>
                  <Button variant="outline">Register New Device</Button>
                  <Button variant="outline">Update Firmware</Button>
                </div>

                <div className="bg-muted p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium mb-1">Device Guidelines</p>
                      <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                        <li>Ensure device is properly connected before starting transactions</li>
                        <li>Keep firmware updated for optimal performance</li>
                        <li>Clean the fingerprint sensor regularly</li>
                        <li>Contact support if device shows connection issues</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RoleBasedDashboard>
  );
}
