import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, XCircle, Loader2, AlertCircle, Fingerprint, Send, Zap, Banknote } from 'lucide-react';
import { toast } from 'sonner';
import DocumentUpload from './DocumentUpload';

interface Service {
  service: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
  activatedAt: string | null;
}

interface OnboardingStatus {
  services: Service[];
  businessDetails: {
    businessName: string | null;
    gstNumber: string | null;
    panNumber: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
  };
  isOnboarded: boolean;
}

const serviceIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  aeps: Fingerprint,
  dmt: Send,
  bbps: Zap,
  cms: Banknote,
};

export default function EkoOnboarding() {
  const [loading, setLoading] = useState(true);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);
  const [showOnboardingDialog, setShowOnboardingDialog] = useState(false);
  // const [onboarding, setOnboarding] = useState(false); // Removed - using kycSubmitStatus instead
  const [currentStep, setCurrentStep] = useState<'services' | 'details' | 'documents'>('services');
  const [uploadedDocuments, setUploadedDocuments] = useState<Record<string, string>>({});
  const [documentStatus, setDocumentStatus] = useState<Record<string, any>>({});
  const [submittingKYC, setSubmittingKYC] = useState(false);
  const [kycSubmitStatus, setKycSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [kycErrorMessage, setKycErrorMessage] = useState('');
  const [kycSuccessData, setKycSuccessData] = useState<any>(null);

  // Form state
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [legalName, setLegalName] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [email, setEmail] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    fetchOnboardingStatus();
    fetchDocumentStatus();
  }, []);

  const fetchDocumentStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/eko/documents', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDocumentStatus(data.data.documents);
      }
    } catch (error) {
      console.error('Fetch document status error:', error);
    }
  };

  const fetchOnboardingStatus = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/aeps/onboard', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setOnboardingStatus(data.data);

        // Pre-fill form with existing data
        if (data.data.businessDetails) {
          setLegalName(data.data.businessDetails.legalName || '');
          setAadhaarNumber(data.data.businessDetails.aadhaarNumber || '');
          setEmail(data.data.businessDetails.email || '');
          setLatitude(data.data.businessDetails.latitude || '');
          setLongitude(data.data.businessDetails.longitude || '');
          setBusinessName(data.data.businessDetails.businessName || '');
          setGstNumber(data.data.businessDetails.gstNumber || '');
          setPanNumber(data.data.businessDetails.panNumber || '');
          setAddress(data.data.businessDetails.address || '');
          setCity(data.data.businessDetails.city || '');
          setState(data.data.businessDetails.state || '');
          setPincode(data.data.businessDetails.pincode || '');
        }
      } else {
        toast.error('Failed to fetch onboarding status');
      }
    } catch (error) {
      console.error('Fetch onboarding status error:', error);
      toast.error('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentUpload = (documentType: string, fileUrl: string) => {
    setUploadedDocuments((prev) => ({
      ...prev,
      [documentType]: fileUrl,
    }));
    // Reset KYC status when new document is uploaded
    setKycSubmitStatus('idle');
    setKycErrorMessage('');
    toast.success(`${documentType.replace('_', ' ').toUpperCase()} uploaded successfully`);
  };

  const handleSubmitKYC = async () => {
    // Check if all required documents are uploaded
    const requiredDocs = ['aadhaar_front', 'aadhaar_back', 'pan_card', 'photo'];
    const missingDocs = requiredDocs.filter((doc) => !uploadedDocuments[doc]);

    if (missingDocs.length > 0) {
      const missingLabels = missingDocs.map(doc => doc.replace('_', ' ').toUpperCase());
      toast.error(`Please upload all required documents: ${missingLabels.join(', ')}`);
      setKycSubmitStatus('error');
      setKycErrorMessage(`Missing documents: ${missingLabels.join(', ')}`);
      return;
    }

    setSubmittingKYC(true);
    setKycSubmitStatus('submitting');
    setKycErrorMessage('');
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/eko/submit-kyc', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          services: selectedServices,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setKycSubmitStatus('success');
        setKycSuccessData(data.data); // Store success data
        toast.success(data.data.message || 'KYC submitted successfully! Services are being activated.');
        
        // Show success message for 2 seconds before closing
        setTimeout(() => {
          setShowOnboardingDialog(false);
          fetchOnboardingStatus();
          // Reset states
          setKycSubmitStatus('idle');
          setKycSuccessData(null);
          setCurrentStep('services');
        }, 2000);
      } else {
        setKycSubmitStatus('error');
        const errorMsg = data.error || data.message || 'KYC submission failed. Please try again.';
        setKycErrorMessage(errorMsg);
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('KYC submission error:', error);
      setKycSubmitStatus('error');
      const errorMsg = error instanceof Error ? error.message : 'Failed to connect to server. Please check your internet connection.';
      setKycErrorMessage(errorMsg);
      toast.error(errorMsg);
    } finally {
      setSubmittingKYC(false);
    }
  };

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Loading onboarding status...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!onboardingStatus) {
    return null;
  }

  return (
    <>
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                Eko Service Onboarding
                {onboardingStatus.isOnboarded ? (
                  <Badge variant="default" className="bg-green-500">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Active
                  </Badge>
                ) : (
                  <Badge variant="secondary">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Pending
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {onboardingStatus.isOnboarded
                  ? 'Your services are activated and ready to use'
                  : 'Complete onboarding to activate AEPS, DMT, BBPS, and CMS services'}
              </CardDescription>
            </div>
            <Button
              onClick={() => setShowOnboardingDialog(true)}
              variant={onboardingStatus.isOnboarded ? 'outline' : 'default'}
            >
              {onboardingStatus.isOnboarded ? 'Manage Services' : 'Start Onboarding'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {onboardingStatus.services.map((service) => {
              const Icon = serviceIcons[service.service];
              return (
                <div
                  key={service.service}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border"
                >
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                      service.status === 'active' ? 'bg-green-500/10' : 'bg-muted'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${
                        service.status === 'active' ? 'text-green-500' : 'text-muted-foreground'
                      }`}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{service.name}</p>
                    <p className="text-xs text-muted-foreground">{service.description}</p>
                  </div>
                  {service.status === 'active' ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Onboarding Dialog */}
      <Dialog open={showOnboardingDialog} onOpenChange={setShowOnboardingDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Eko Service Onboarding</DialogTitle>
            <DialogDescription>
              Select services to activate and provide your business details
            </DialogDescription>
          </DialogHeader>

          <Tabs value={currentStep} onValueChange={(value) => setCurrentStep(value as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>

            <TabsContent value="services" className="space-y-6 mt-6">
            {/* Service Selection */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Select Services</Label>
              <div className="grid grid-cols-2 gap-3">
                {onboardingStatus.services.map((service) => {
                  const Icon = serviceIcons[service.service];
                  const isSelected = selectedServices.includes(service.service);
                  const isActive = service.status === 'active';

                  return (
                    <button
                      key={service.service}
                      onClick={() => toggleService(service.service)}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <Checkbox checked={isSelected} className="pointer-events-none" />
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <p className="font-semibold text-sm">{service.name}</p>
                          {isActive && (
                            <Badge variant="default" className="bg-green-500 text-xs">
                              Active
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{service.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Details */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Personal Details</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="legalName">
                    Legal Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="legalName"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    placeholder="Enter your legal name as per Aadhaar"
                  />
                </div>
                <div>
                  <Label htmlFor="aadhaarNumber">
                    Aadhaar Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="aadhaarNumber"
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    placeholder="123456789012"
                    maxLength={12}
                  />
                </div>
                <div>
                  <Label htmlFor="email">
                    Email ID <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="latitude">Latitude (Optional)</Label>
                  <Input
                    id="latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    placeholder="28.7041"
                  />
                </div>
                <div>
                  <Label htmlFor="longitude">Longitude (Optional)</Label>
                  <Input
                    id="longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    placeholder="77.1025"
                  />
                </div>
              </div>
            </div>

            {/* Business Details */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Business Details</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="businessName">
                    Business Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="businessName"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Enter business name"
                  />
                </div>
                <div>
                  <Label htmlFor="gstNumber">GST Number (Optional)</Label>
                  <Input
                    id="gstNumber"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="22AAAAA0000A1Z5"
                  />
                </div>
                <div>
                  <Label htmlFor="panNumber">
                    PAN Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="panNumber"
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value)}
                    placeholder="AAAAA0000A"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="address">
                    Address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter complete address"
                  />
                </div>
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Enter state"
                  />
                </div>
                <div>
                  <Label htmlFor="pincode">Pincode</Label>
                  <Input
                    id="pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter pincode"
                  />
                </div>
              </div>
            </div>
            </TabsContent>

            <TabsContent value="details" className="space-y-6 mt-6">
            {/* Personal Details */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Personal Details</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="legalName">
                    Legal Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="legalName"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    placeholder="Enter your legal name as per Aadhaar"
                  />
                </div>
                <div>
                  <Label htmlFor="aadhaarNumber">
                    Aadhaar Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="aadhaarNumber"
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    placeholder="123456789012"
                    maxLength={12}
                  />
                </div>
                <div>
                  <Label htmlFor="email">
                    Email ID <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your.email@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="latitude">Latitude (Optional)</Label>
                  <Input
                    id="latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    placeholder="28.7041"
                  />
                </div>
                <div>
                  <Label htmlFor="longitude">Longitude (Optional)</Label>
                  <Input
                    id="longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    placeholder="77.1025"
                  />
                </div>
              </div>
            </div>

            {/* Business Details */}
            <div>
              <Label className="text-base font-semibold mb-3 block">Business Details</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="businessName">
                    Business Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="businessName"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Enter business name"
                  />
                </div>
                <div>
                  <Label htmlFor="gstNumber">GST Number (Optional)</Label>
                  <Input
                    id="gstNumber"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="22AAAAA0000A1Z5"
                  />
                </div>
                <div>
                  <Label htmlFor="panNumber">
                    PAN Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="panNumber"
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value)}
                    placeholder="AAAAA0000A"
                  />
                </div>
                <div className="col-span-2">
                  <Label htmlFor="address">
                    Address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter complete address"
                  />
                </div>
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Enter state"
                  />
                </div>
                <div>
                  <Label htmlFor="pincode">Pincode</Label>
                  <Input
                    id="pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter pincode"
                  />
                </div>
              </div>
            </div>
            </TabsContent>

            <TabsContent value="documents" className="space-y-6 mt-6">
              <div>
                <Label className="text-base font-semibold mb-3 block">Upload KYC Documents</Label>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload clear photos of your documents. All documents are required for instant activation.
                </p>
                
                {/* Document Upload Progress */}
                <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Upload Progress</span>
                    <span className="text-sm text-muted-foreground">
                      {Object.keys(uploadedDocuments).length} / 4 required documents
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <div className={`flex items-center gap-2 text-sm ${
                      uploadedDocuments.aadhaar_front ? 'text-green-600' : 'text-muted-foreground'
                    }`}>
                      {uploadedDocuments.aadhaar_front ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
                      )}
                      Aadhaar Front
                    </div>
                    <div className={`flex items-center gap-2 text-sm ${
                      uploadedDocuments.aadhaar_back ? 'text-green-600' : 'text-muted-foreground'
                    }`}>
                      {uploadedDocuments.aadhaar_back ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
                      )}
                      Aadhaar Back
                    </div>
                    <div className={`flex items-center gap-2 text-sm ${
                      uploadedDocuments.pan_card ? 'text-green-600' : 'text-muted-foreground'
                    }`}>
                      {uploadedDocuments.pan_card ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
                      )}
                      PAN Card
                    </div>
                    <div className={`flex items-center gap-2 text-sm ${
                      uploadedDocuments.photo ? 'text-green-600' : 'text-muted-foreground'
                    }`}>
                      {uploadedDocuments.photo ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border-2 border-muted-foreground" />
                      )}
                      Passport Photo
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <DocumentUpload
                    documentType="aadhaar_front"
                    label="Aadhaar Card (Front)"
                    description="Upload front side of your Aadhaar card"
                    onUploadComplete={handleDocumentUpload}
                    existingDocument={documentStatus.aadhaar_front}
                  />
                  <DocumentUpload
                    documentType="aadhaar_back"
                    label="Aadhaar Card (Back)"
                    description="Upload back side of your Aadhaar card"
                    onUploadComplete={handleDocumentUpload}
                    existingDocument={documentStatus.aadhaar_back}
                  />
                  <DocumentUpload
                    documentType="pan_card"
                    label="PAN Card"
                    description="Upload your PAN card"
                    onUploadComplete={handleDocumentUpload}
                    existingDocument={documentStatus.pan_card}
                  />
                  <DocumentUpload
                    documentType="photo"
                    label="Passport Photo"
                    description="Upload a recent passport-size photo"
                    onUploadComplete={handleDocumentUpload}
                    existingDocument={documentStatus.photo}
                  />
                  {/* Business proof is optional, so we can hide it or keep it */}
                  {/* <DocumentUpload
                    documentType="business_proof"
                    label="Business Proof (Optional)"
                    description="Upload business registration or shop photo"
                    onUploadComplete={handleDocumentUpload}
                    existingDocument={documentStatus.business_proof}
                  /> */}
                </div>
              </div>
              
              {/* KYC Submission Status */}
              {kycSubmitStatus !== 'idle' && (
                <div className="mt-6">
                  {kycSubmitStatus === 'submitting' && (
                    <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">Submitting KYC Documents...</p>
                        <p className="text-sm text-blue-700">Please wait while we process your documents</p>
                      </div>
                    </div>
                  )}
                  
                  {kycSubmitStatus === 'success' && (
                    <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium text-green-900">KYC Submitted Successfully!</p>
                        <p className="text-sm text-green-700">Your services are being activated. Redirecting...</p>
                        {kycSuccessData && (
                          <div className="mt-3 space-y-1 text-xs text-green-800 bg-green-100/50 p-2 rounded">
                            {kycSuccessData.ekoUserCode && (
                              <p><strong>Eko User Code:</strong> {kycSuccessData.ekoUserCode}</p>
                            )}
                            {kycSuccessData.mode && (
                              <p><strong>Mode:</strong> ✅ Production (Live)</p>
                            )}
                            {kycSuccessData.documentsVerified && (
                              <p><strong>Documents Verified:</strong> {kycSuccessData.documentsVerified}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {kycSubmitStatus === 'error' && (
                    <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-red-900">Submission Failed</p>
                        <p className="text-sm text-red-700">{kycErrorMessage}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowOnboardingDialog(false)} disabled={kycSubmitStatus === 'submitting'}>
              Cancel
            </Button>
            {currentStep === 'services' && (
              <Button onClick={() => setCurrentStep('details')}>
                Next: Business Details
              </Button>
            )}
            {currentStep === 'details' && (
              <>
                <Button variant="outline" onClick={() => setCurrentStep('services')}>
                  Back
                </Button>
                <Button onClick={() => setCurrentStep('documents')}>
                  Next: Upload Documents
                </Button>
              </>
            )}
            {currentStep === 'documents' && (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep('details')}
                  disabled={submittingKYC || kycSubmitStatus === 'success'}
                >
                  Back
                </Button>
                <Button 
                  onClick={handleSubmitKYC} 
                  disabled={submittingKYC || kycSubmitStatus === 'success'}
                  className={kycSubmitStatus === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
                >
                  {submittingKYC ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting KYC...
                    </>
                  ) : kycSubmitStatus === 'success' ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Submitted Successfully
                    </>
                  ) : (
                    'Submit & Activate Services'
                  )}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
