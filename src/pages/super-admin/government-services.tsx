import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Building2,
  Save,
  Loader2,
  ExternalLink,
  Car,
  Plane,
  CreditCard,
  Vote,
  Utensils,
  AlertCircle,
  FileText,
} from 'lucide-react';
import SuperAdminDashboard from '@/layouts/SuperAdminDashboard';
import { toast } from 'sonner';

interface GovernmentService {
  id?: number;
  serviceName: string;
  displayName: string;
  serviceUrl: string;
  icon: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
}

const iconOptions = [
  { value: 'Car', label: 'Car (Driving Licence)', icon: <Car className="h-4 w-4" /> },
  { value: 'Plane', label: 'Plane (Passport)', icon: <Plane className="h-4 w-4" /> },
  { value: 'CreditCard', label: 'Card (Aadhaar)', icon: <CreditCard className="h-4 w-4" /> },
  { value: 'Vote', label: 'Vote (Voter Card)', icon: <Vote className="h-4 w-4" /> },
  { value: 'Utensils', label: 'Utensils (Ration Card)', icon: <Utensils className="h-4 w-4" /> },
  { value: 'AlertCircle', label: 'Alert (Bike Chalan)', icon: <AlertCircle className="h-4 w-4" /> },
  { value: 'Building2', label: 'Building (MSME)', icon: <Building2 className="h-4 w-4" /> },
  { value: 'FileText', label: 'Document (Trade Licence)', icon: <FileText className="h-4 w-4" /> },
];

const defaultServices: GovernmentService[] = [
  {
    serviceName: 'driving_licence',
    displayName: 'Driving Licence',
    serviceUrl: '',
    icon: 'Car',
    description: 'Apply for or renew driving licence',
    isActive: true,
    displayOrder: 1,
  },
  {
    serviceName: 'passport_seva',
    displayName: 'Passport Seva',
    serviceUrl: '',
    icon: 'Plane',
    description: 'Passport application and services',
    isActive: true,
    displayOrder: 2,
  },
  {
    serviceName: 'aadhar_services',
    displayName: 'Aadhar Services',
    serviceUrl: '',
    icon: 'CreditCard',
    description: 'Aadhaar card services and updates',
    isActive: true,
    displayOrder: 3,
  },
  {
    serviceName: 'voter_card',
    displayName: 'Voter Card Service',
    serviceUrl: '',
    icon: 'Vote',
    description: 'Voter ID card application',
    isActive: true,
    displayOrder: 4,
  },
  {
    serviceName: 'ration_card',
    displayName: 'Ration Card Service',
    serviceUrl: '',
    icon: 'Utensils',
    description: 'Ration card application and services',
    isActive: true,
    displayOrder: 5,
  },
  {
    serviceName: 'bike_chalan',
    displayName: 'Bike Chalan',
    serviceUrl: '',
    icon: 'AlertCircle',
    description: 'Check and pay traffic challans',
    isActive: true,
    displayOrder: 6,
  },
  {
    serviceName: 'msme_registration',
    displayName: 'MSME Registration',
    serviceUrl: '',
    icon: 'Building2',
    description: 'MSME/Udyam registration',
    isActive: true,
    displayOrder: 7,
  },
  {
    serviceName: 'trade_licence',
    displayName: 'Trade Licence',
    serviceUrl: '',
    icon: 'FileText',
    description: 'Trade licence application',
    isActive: true,
    displayOrder: 8,
  },
];

export default function SuperAdminGovernmentServicesPage() {
  const [services, setServices] = useState<GovernmentService[]>(defaultServices);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/super-admin/government-services');
      if (!response.ok) throw new Error('Failed to fetch services');
      const data = await response.json();
      
      if (data.services && data.services.length > 0) {
        setServices(data.services);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await fetch('/api/super-admin/government-services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services }),
      });

      if (!response.ok) throw new Error('Failed to save services');
      
      toast.success('Government services updated successfully!');
      fetchServices();
    } catch (error) {
      console.error('Error saving services:', error);
      toast.error('Failed to save services');
    } finally {
      setSaving(false);
    }
  };

  const updateService = (index: number, field: keyof GovernmentService, value: any) => {
    const updated = [...services];
    updated[index] = { ...updated[index], [field]: value };
    setServices(updated);
  };

  return (
    <SuperAdminDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Government Services Management</h1>
            <p className="text-muted-foreground mt-1">
              Configure government service URLs for all users
            </p>
          </div>
          <Button onClick={handleSave} disabled={saving} size="lg" className="gap-2">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save All Changes
              </>
            )}
          </Button>
        </div>

        {/* Services Configuration */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center space-y-2">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-sm text-muted-foreground">Loading services...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {services.map((service, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{service.displayName}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`active-${index}`} className="text-sm">
                        Active
                      </Label>
                      <Switch
                        id={`active-${index}`}
                        checked={service.isActive}
                        onCheckedChange={(checked) => updateService(index, 'isActive', checked)}
                      />
                    </div>
                  </div>
                  <CardDescription>Order: {service.displayOrder}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Service Name (Internal)</Label>
                    <Input
                      value={service.serviceName}
                      onChange={(e) => updateService(index, 'serviceName', e.target.value)}
                      placeholder="e.g., driving_licence"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Display Name</Label>
                    <Input
                      value={service.displayName}
                      onChange={(e) => updateService(index, 'displayName', e.target.value)}
                      placeholder="e.g., Driving Licence"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Service URL *</Label>
                    <div className="flex gap-2">
                      <Input
                        value={service.serviceUrl}
                        onChange={(e) => updateService(index, 'serviceUrl', e.target.value)}
                        placeholder="https://example.com/service"
                        className="flex-1"
                      />
                      {service.serviceUrl && (
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => window.open(service.serviceUrl, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Icon</Label>
                    <Select
                      value={service.icon}
                      onValueChange={(value) => updateService(index, 'icon', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {iconOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center gap-2">
                              {option.icon}
                              {option.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={service.description}
                      onChange={(e) => updateService(index, 'description', e.target.value)}
                      placeholder="Brief description of the service"
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Display Order</Label>
                    <Input
                      type="number"
                      value={service.displayOrder}
                      onChange={(e) => updateService(index, 'displayOrder', parseInt(e.target.value))}
                      min="1"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Configuration Guide
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              • <strong>Service URL:</strong> Enter the complete URL including https://
            </p>
            <p>
              • <strong>Display Order:</strong> Lower numbers appear first (1, 2, 3...)
            </p>
            <p>
              • <strong>Active Status:</strong> Only active services will be visible to users
            </p>
            <p>
              • <strong>Icons:</strong> Choose appropriate icons for each service type
            </p>
            <p>
              • Click "Save All Changes" to apply your configuration
            </p>
          </CardContent>
        </Card>
      </div>
    </SuperAdminDashboard>
  );
}
