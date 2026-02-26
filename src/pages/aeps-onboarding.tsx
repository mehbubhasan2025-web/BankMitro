import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, XCircle, Loader2, AlertCircle, FileText, User, Building2, CreditCard, Smartphone, Shield } from 'lucide-react';
import { toast } from 'sonner';
import DocumentUpload from '@/components/DocumentUpload';
import { useNavigate } from 'react-router-dom';

interface MerchantDetails {
  // Personal Details
  fullName: string;
  mobile: string;
  email: string;
  aadhaarNumber: string;
  panNumber: string;
  dateOfBirth: string;
  
  // Business Details
  businessName: string;
  businessType: string;
  shopAddress: string;
  city: string;
  state: string;
  pincode: string;
  
  // Bank Details
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  accountHolderName: string;
}

interface DocumentStatus {
  aadhaar_front?: any;
  aadhaar_back?: any;
  pan_card?: any;
  photo?: any;
  business_proof?: any;
}

export default function AepsOnboarding() {
  const navigate = useNavigate();
  // const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [mobileRegistered, setMobileRegistered] = useState(false);
  const [registrationOtp, setRegistrationOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [activationStatus, setActivationStatus] = useState<'idle' | 'validating' | 'submitting' | 'success' | 'error'>('idle');
  const [activationMessage, setActivationMessage] = useState('');
  const [apiMode, setApiMode] = useState<'production' | 'loading'>('loading');
  
  // Form state
  const [merchantDetails, setMerchantDetails] = useState<MerchantDetails>({
    fullName: '',
    mobile: '',
    email: '',
    aadhaarNumber: '',
    panNumber: '',
    dateOfBirth: '',
    businessName: '',
    businessType: 'retailer',
    shopAddress: '',
    city: '',
    state: '',
    pincode: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    accountHolderName: '',
  });
  
  // const [uploadedDocuments, setUploadedDocuments] = useState<Record<string, string>>({});
  const [documentStatus, setDocumentStatus] = useState<DocumentStatus>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchUserData();
    fetchDocumentStatus();
    checkApiMode();
  }, []);

  const checkApiMode = async () => {
    try {
      const response = await fetch('/api/eko/check-mode');
      if (response.ok) {
        const data = await response.json();
        setApiMode(data.mode);
      }
    } catch (error) {
      console.error('Failed to check API mode:', error);
      setApiMode('sandbox');
    }
  };

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/auth/verify', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setMerchantDetails((prev) => ({
          ...prev,
          fullName: data.data.user.fullName || '',
          mobile: data.data.user.mobile || '',
          email: data.data.user.email || '',
          panNumber: data.data.user.panNumber || '',
          shopAddress: data.data.user.address || '',
          businessName: data.data.user.businessName || '',
        }));
      }
    } catch (error) {
      console.error('Fetch user data error:', error);
    }
  };

  const fetchDocumentStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/eko/documents', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setDocumentStatus(data.data.documents);
      }
    } catch (error) {
      console.error('Fetch document status error:', error);
    }
  };

  const handleInputChange = (field: keyof MerchantDetails, value: string) => {
    setMerchantDetails((prev) => ({ ...prev, [field]: value }));
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleDocumentUpload = (_documentType: string, _fileUrl: string) => {
    // setUploadedDocuments((prev) => ({ ...prev, [documentType]: fileUrl }));
    fetchDocumentStatus(); // Refresh document status
  };

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!merchantDetails.fullName.trim()) errors.fullName = 'Full name is required';
    if (!merchantDetails.mobile.trim()) errors.mobile = 'Mobile number is required';
    else if (!/^[6-9]\d{9}$/.test(merchantDetails.mobile)) errors.mobile = 'Invalid mobile number';
    
    if (!merchantDetails.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(merchantDetails.email)) errors.email = 'Invalid email';
    
    if (!merchantDetails.aadhaarNumber.trim()) errors.aadhaarNumber = 'Aadhaar number is required';
    else if (!/^\d{12}$/.test(merchantDetails.aadhaarNumber)) errors.aadhaarNumber = 'Invalid Aadhaar number (12 digits)';
    
    if (!merchantDetails.panNumber.trim()) errors.panNumber = 'PAN number is required';
    else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(merchantDetails.panNumber.toUpperCase())) errors.panNumber = 'Invalid PAN number';
    
    if (!merchantDetails.dateOfBirth.trim()) errors.dateOfBirth = 'Date of birth is required';
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!merchantDetails.businessName.trim()) errors.businessName = 'Business name is required';
    if (!merchantDetails.shopAddress.trim()) errors.shopAddress = 'Shop address is required';
    if (!merchantDetails.city.trim()) errors.city = 'City is required';
    if (!merchantDetails.state.trim()) errors.state = 'State is required';
    if (!merchantDetails.pincode.trim()) errors.pincode = 'Pincode is required';
    else if (!/^\d{6}$/.test(merchantDetails.pincode)) errors.pincode = 'Invalid pincode (6 digits)';
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!merchantDetails.accountNumber.trim()) errors.accountNumber = 'Account number is required';
    if (!merchantDetails.ifscCode.trim()) errors.ifscCode = 'IFSC code is required';
    else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(merchantDetails.ifscCode.toUpperCase())) errors.ifscCode = 'Invalid IFSC code';
    
    if (!merchantDetails.bankName.trim()) errors.bankName = 'Bank name is required';
    if (!merchantDetails.accountHolderName.trim()) errors.accountHolderName = 'Account holder name is required';
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep4 = (): boolean => {
    const requiredDocs = ['aadhaar_front', 'aadhaar_back', 'pan_card', 'photo'];
    const uploadedTypes = Object.keys(documentStatus);
    const missingDocs = requiredDocs.filter((type) => !uploadedTypes.includes(type));
    
    if (missingDocs.length > 0) {
      toast.error(`Please upload: ${missingDocs.join(', ').replace(/_/g, ' ')}`);
      return false;
    }
    
    return true;
  };

  const handleNextStep = () => {
    let isValid = false;
    
    switch (currentStep) {
      case 0:
        isValid = mobileRegistered;
        if (!isValid) {
          toast.error('Please complete mobile registration first');
        }
        break;
      case 1:
        isValid = validateStep1();
        break;
      case 2:
        isValid = validateStep2();
        break;
      case 3:
        isValid = validateStep3();
        break;
      case 4:
        isValid = validateStep4();
        break;
      default:
        isValid = true;
    }
    
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    if (!validateStep4()) return;
    
    setSubmitting(true);
    setActivationStatus('validating');
    setActivationMessage('Validating documents...');

    try {
      const token = localStorage.getItem('token');
      
      // Step 1: Validate documents with Eko
      setActivationMessage('Submitting to Eko for verification...');
      
      const response = await fetch('/api/eko/merchant-onboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          merchantDetails,
          documents: documentStatus,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setActivationStatus('success');
        
        // Build detailed success message
        const successDetails = [
          data.message,
          `\n\n🆔 Eko User Code: ${data.data?.ekoUserCode || 'N/A'}`,
          `🎯 Mode: ✅ Production`,
          `📄 Documents Submitted: ${data.data?.documentsSubmitted || 0}`,
          `✅ Status: ${data.data?.verificationStatus || 'Verified'}`,
        ].join('\n');
        
        setActivationMessage(successDetails);
        
        // Show toast
        toast.success('✅ Activated with Eko Production API!');
        
        // Redirect to AEPS page after 4 seconds
        setTimeout(() => {
          navigate('/aeps');
        }, 4000);
      } else {
        setActivationStatus('error');
        
        // Build detailed error message
        const errorDetails = [
          data.error || 'Failed to activate merchant',
          data.ekoResponse?.message ? `\n\nEko Response: ${data.ekoResponse.message}` : '',
        ].filter(Boolean).join('');
        
        setActivationMessage(errorDetails);
        toast.error(data.error || 'Failed to activate merchant');
      }
    } catch (error) {
      console.error('Merchant onboarding error:', error);
      setActivationStatus('error');
      setActivationMessage('Network error. Please try again.');
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStepProgress = () => {
    return (currentStep / 5) * 100;
  };

  const handleSendOtp = async () => {
    if (!merchantDetails.mobile || !/^[6-9]\d{9}$/.test(merchantDetails.mobile)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/eko/register-mobile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mobile: merchantDetails.mobile }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setOtpSent(true);
        toast.success('OTP sent to your mobile number');
      } else {
        toast.error(data.error || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!registrationOtp || registrationOtp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setVerifyingOtp(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/eko/verify-mobile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mobile: merchantDetails.mobile,
          otp: registrationOtp,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMobileRegistered(true);
        toast.success('Mobile number verified successfully!');
      } else {
        toast.error(data.error || 'Invalid OTP. Please try again.');
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const renderMobileRegistration = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-primary/10 rounded-lg">
          <Smartphone className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Mobile Number Registration</h3>
          <p className="text-sm text-muted-foreground">Register your mobile number with Eko</p>
        </div>
      </div>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Your mobile number will be registered with Eko for secure transactions. You'll receive an OTP for verification.
        </AlertDescription>
      </Alert>

      {!mobileRegistered ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mobile-registration">Mobile Number *</Label>
            <div className="flex gap-2">
              <Input
                id="mobile-registration"
                value={merchantDetails.mobile}
                onChange={(e) => handleInputChange('mobile', e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 10-digit mobile number"
                maxLength={10}
                disabled={otpSent}
                className="flex-1"
              />
              {!otpSent && (
                <Button
                  onClick={handleSendOtp}
                  disabled={submitting || !merchantDetails.mobile || merchantDetails.mobile.length !== 10}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send OTP'
                  )}
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Enter the mobile number you want to use for AePS transactions
            </p>
          </div>

          {otpSent && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Label htmlFor="otp-input">Enter OTP *</Label>
              <div className="flex gap-2">
                <Input
                  id="otp-input"
                  value={registrationOtp}
                  onChange={(e) => setRegistrationOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  className="flex-1"
                />
                <Button
                  onClick={handleVerifyOtp}
                  disabled={verifyingOtp || !registrationOtp || registrationOtp.length !== 6}
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify OTP'
                  )}
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  OTP sent to {merchantDetails.mobile}
                </p>
                <Button
                  variant="link"
                  size="sm"
                  onClick={handleSendOtp}
                  disabled={submitting}
                  className="h-auto p-0 text-xs"
                >
                  Resend OTP
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <Alert className="border-green-500 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            ✅ Mobile number {merchantDetails.mobile} verified successfully! You can now proceed with KYC.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );

  const renderPersonalDetails = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-primary/10 rounded-lg">
          <User className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Personal Details</h3>
          <p className="text-sm text-muted-foreground">Enter your personal information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            value={merchantDetails.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
            placeholder="Enter full name as per Aadhaar"
            className={validationErrors.fullName ? 'border-red-500' : ''}
          />
          {validationErrors.fullName && (
            <p className="text-sm text-red-500">{validationErrors.fullName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="mobile">Mobile Number *</Label>
          <Input
            id="mobile"
            value={merchantDetails.mobile}
            onChange={(e) => handleInputChange('mobile', e.target.value)}
            placeholder="10-digit mobile number"
            maxLength={10}
            className={validationErrors.mobile ? 'border-red-500' : ''}
          />
          {validationErrors.mobile && (
            <p className="text-sm text-red-500">{validationErrors.mobile}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            value={merchantDetails.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            placeholder="your.email@example.com"
            className={validationErrors.email ? 'border-red-500' : ''}
          />
          {validationErrors.email && (
            <p className="text-sm text-red-500">{validationErrors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateOfBirth">Date of Birth *</Label>
          <Input
            id="dateOfBirth"
            type="date"
            value={merchantDetails.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            className={validationErrors.dateOfBirth ? 'border-red-500' : ''}
          />
          {validationErrors.dateOfBirth && (
            <p className="text-sm text-red-500">{validationErrors.dateOfBirth}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="aadhaarNumber">Aadhaar Number *</Label>
          <Input
            id="aadhaarNumber"
            value={merchantDetails.aadhaarNumber}
            onChange={(e) => handleInputChange('aadhaarNumber', e.target.value.replace(/\D/g, ''))}
            placeholder="12-digit Aadhaar number"
            maxLength={12}
            className={validationErrors.aadhaarNumber ? 'border-red-500' : ''}
          />
          {validationErrors.aadhaarNumber && (
            <p className="text-sm text-red-500">{validationErrors.aadhaarNumber}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="panNumber">PAN Number *</Label>
          <Input
            id="panNumber"
            value={merchantDetails.panNumber}
            onChange={(e) => handleInputChange('panNumber', e.target.value.toUpperCase())}
            placeholder="ABCDE1234F"
            maxLength={10}
            className={validationErrors.panNumber ? 'border-red-500' : ''}
          />
          {validationErrors.panNumber && (
            <p className="text-sm text-red-500">{validationErrors.panNumber}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderBusinessDetails = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-primary/10 rounded-lg">
          <Building2 className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Business Details</h3>
          <p className="text-sm text-muted-foreground">Enter your business information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="businessName">Business Name *</Label>
          <Input
            id="businessName"
            value={merchantDetails.businessName}
            onChange={(e) => handleInputChange('businessName', e.target.value)}
            placeholder="Enter business/shop name"
            className={validationErrors.businessName ? 'border-red-500' : ''}
          />
          {validationErrors.businessName && (
            <p className="text-sm text-red-500">{validationErrors.businessName}</p>
          )}
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="shopAddress">Shop Address *</Label>
          <Input
            id="shopAddress"
            value={merchantDetails.shopAddress}
            onChange={(e) => handleInputChange('shopAddress', e.target.value)}
            placeholder="Complete shop address"
            className={validationErrors.shopAddress ? 'border-red-500' : ''}
          />
          {validationErrors.shopAddress && (
            <p className="text-sm text-red-500">{validationErrors.shopAddress}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="city">City *</Label>
          <Input
            id="city"
            value={merchantDetails.city}
            onChange={(e) => handleInputChange('city', e.target.value)}
            placeholder="Enter city"
            className={validationErrors.city ? 'border-red-500' : ''}
          />
          {validationErrors.city && (
            <p className="text-sm text-red-500">{validationErrors.city}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="state">State *</Label>
          <Input
            id="state"
            value={merchantDetails.state}
            onChange={(e) => handleInputChange('state', e.target.value)}
            placeholder="Enter state"
            className={validationErrors.state ? 'border-red-500' : ''}
          />
          {validationErrors.state && (
            <p className="text-sm text-red-500">{validationErrors.state}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pincode">Pincode *</Label>
          <Input
            id="pincode"
            value={merchantDetails.pincode}
            onChange={(e) => handleInputChange('pincode', e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit pincode"
            maxLength={6}
            className={validationErrors.pincode ? 'border-red-500' : ''}
          />
          {validationErrors.pincode && (
            <p className="text-sm text-red-500">{validationErrors.pincode}</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderBankDetails = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-primary/10 rounded-lg">
          <CreditCard className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Bank Details</h3>
          <p className="text-sm text-muted-foreground">Enter your bank account information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="accountHolderName">Account Holder Name *</Label>
          <Input
            id="accountHolderName"
            value={merchantDetails.accountHolderName}
            onChange={(e) => handleInputChange('accountHolderName', e.target.value)}
            placeholder="As per bank records"
            className={validationErrors.accountHolderName ? 'border-red-500' : ''}
          />
          {validationErrors.accountHolderName && (
            <p className="text-sm text-red-500">{validationErrors.accountHolderName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="accountNumber">Account Number *</Label>
          <Input
            id="accountNumber"
            value={merchantDetails.accountNumber}
            onChange={(e) => handleInputChange('accountNumber', e.target.value)}
            placeholder="Enter account number"
            className={validationErrors.accountNumber ? 'border-red-500' : ''}
          />
          {validationErrors.accountNumber && (
            <p className="text-sm text-red-500">{validationErrors.accountNumber}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="ifscCode">IFSC Code *</Label>
          <Input
            id="ifscCode"
            value={merchantDetails.ifscCode}
            onChange={(e) => handleInputChange('ifscCode', e.target.value.toUpperCase())}
            placeholder="ABCD0123456"
            maxLength={11}
            className={validationErrors.ifscCode ? 'border-red-500' : ''}
          />
          {validationErrors.ifscCode && (
            <p className="text-sm text-red-500">{validationErrors.ifscCode}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bankName">Bank Name *</Label>
          <Input
            id="bankName"
            value={merchantDetails.bankName}
            onChange={(e) => handleInputChange('bankName', e.target.value)}
            placeholder="Enter bank name"
            className={validationErrors.bankName ? 'border-red-500' : ''}
          />
          {validationErrors.bankName && (
            <p className="text-sm text-red-500">{validationErrors.bankName}</p>
          )}
        </div>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Ensure bank details are accurate. Settlement amounts will be credited to this account.
        </AlertDescription>
      </Alert>
    </div>
  );

  const renderDocumentUpload = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-primary/10 rounded-lg">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">KYC Documents</h3>
          <p className="text-sm text-muted-foreground">Upload clear images of your documents</p>
        </div>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          All documents will be verified by Eko for instant activation. Ensure images are clear and readable.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 gap-6">
        <DocumentUpload
          documentType="aadhaar_front"
          label="Aadhaar Card (Front) *"
          description="Upload front side of your Aadhaar card"
          onUploadComplete={handleDocumentUpload}
          existingDocument={documentStatus.aadhaar_front}
        />
        <DocumentUpload
          documentType="aadhaar_back"
          label="Aadhaar Card (Back) *"
          description="Upload back side of your Aadhaar card"
          onUploadComplete={handleDocumentUpload}
          existingDocument={documentStatus.aadhaar_back}
        />
        <DocumentUpload
          documentType="pan_card"
          label="PAN Card *"
          description="Upload your PAN card"
          onUploadComplete={handleDocumentUpload}
          existingDocument={documentStatus.pan_card}
        />
        <DocumentUpload
          documentType="photo"
          label="Passport Photo *"
          description="Upload a recent passport-size photo"
          onUploadComplete={handleDocumentUpload}
          existingDocument={documentStatus.photo}
        />
        <DocumentUpload
          documentType="business_proof"
          label="Business Proof (Optional)"
          description="Upload business registration or shop photo"
          onUploadComplete={handleDocumentUpload}
          existingDocument={documentStatus.business_proof}
        />
      </div>
    </div>
  );

  const renderActivationStatus = () => {
    if (activationStatus === 'idle') return null;

    return (
      <Alert className={`mt-6 ${
        activationStatus === 'success' ? 'border-green-500 bg-green-50' :
        activationStatus === 'error' ? 'border-red-500 bg-red-50' :
        'border-blue-500 bg-blue-50'
      }`}>
        {activationStatus === 'validating' || activationStatus === 'submitting' ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : activationStatus === 'success' ? (
          <CheckCircle2 className="h-4 w-4 text-green-600" />
        ) : (
          <XCircle className="h-4 w-4 text-red-600" />
        )}
        <AlertDescription className={`${
          activationStatus === 'success' ? 'text-green-800' :
          activationStatus === 'error' ? 'text-red-800' :
          'text-blue-800'
        }`}>
          <pre className="whitespace-pre-wrap font-sans">{activationMessage}</pre>
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between mb-2">
          <h1 className="text-3xl font-bold">AePS Merchant Onboarding</h1>
          {/* API Mode Badge */}
          {apiMode !== 'loading' && (
            <Badge 
              variant="default"
              className="flex items-center gap-2 px-3 py-1.5 text-sm"
            >
              <CheckCircle2 className="h-4 w-4" />
              Production
            </Badge>
          )}
        </div>
        <p className="text-muted-foreground">
          Complete your merchant registration for instant AePS activation through Eko
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium">Step {currentStep} of 5</span>
          <span className="text-sm text-muted-foreground">{Math.round(getStepProgress())}% Complete</span>
        </div>
        <Progress value={getStepProgress()} className="h-2" />
      </div>

      {/* Step Indicators */}
      <div className="flex justify-between mb-8">
        {[
          { num: 0, label: 'Mobile', icon: Smartphone },
          { num: 1, label: 'Personal', icon: User },
          { num: 2, label: 'Business', icon: Building2 },
          { num: 3, label: 'Bank', icon: CreditCard },
          { num: 4, label: 'Documents', icon: FileText },
        ].map((step) => (
          <div key={step.num} className="flex flex-col items-center">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                currentStep >= step.num
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              {currentStep > step.num ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <step.icon className="h-6 w-6" />
              )}
            </div>
            <span className="text-xs font-medium">{step.label}</span>
          </div>
        ))}
      </div>

      {/* Form Content */}
      <Card>
        <CardContent className="pt-6">
          {currentStep === 0 && renderMobileRegistration()}
          {currentStep === 1 && renderPersonalDetails()}
          {currentStep === 2 && renderBusinessDetails()}
          {currentStep === 3 && renderBankDetails()}
          {currentStep === 4 && renderDocumentUpload()}

          {renderActivationStatus()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handlePrevStep}
              disabled={currentStep === 0 || submitting}
            >
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button onClick={handleNextStep} disabled={submitting}>
                Next Step
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submitting || activationStatus === 'success'}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit & Activate'
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Need Help?</CardTitle>
          <CardDescription>
            Contact support if you face any issues during onboarding
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 text-sm">
            <p>📞 Support: 1800-XXX-XXXX</p>
            <p>📧 Email: support@bankmitro.com</p>
            <p>⏰ Available: Mon-Sat, 9 AM - 6 PM</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
