import { useState } from 'react';
import { getBankCode } from '@/lib/bank-utils';
import { validateImageQuality, formatForEkoAPI } from '@/lib/biometric-utils';
import { rdDeviceService, type RDDeviceInfo } from '@/lib/rd-device-service';
import { generateTransactionId, formatReceiptTimestamp, formatAmount, parseApiTransactionId, parseAvailableBalance } from '@/lib/transaction-utils';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import CameraCapture from '@/components/CameraCapture';
import RDDeviceSelector from '@/components/RDDeviceSelector';
import EkoOnboarding from '@/components/EkoOnboarding';
import TransactionReceipt from '@/components/TransactionReceipt';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Wallet, 
  FileText, 
  CreditCard, 
  Fingerprint,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Printer,
  RefreshCw,
  IndianRupee,
  Scan,
  Usb
} from 'lucide-react';


type TransactionType = 'withdrawal' | 'balance' | 'ministatement' | 'aadharpay';
type TransactionStatus = 'idle' | 'processing' | 'success' | 'failed';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  time: string;
  aadhaar: string;
  bank: string;
}

const transactionTypes = {
  withdrawal: {
    id: 'withdrawal',
    title: 'Cash Withdrawal',
    description: 'Withdraw cash using Aadhaar authentication',
    icon: Wallet,
    requiresAmount: true,
  },
  balance: {
    id: 'balance',
    title: 'Balance Enquiry',
    description: 'Check account balance instantly',
    icon: CreditCard,
    requiresAmount: false,
  },
  ministatement: {
    id: 'ministatement',
    title: 'Mini Statement',
    description: 'Get last 5 transactions',
    icon: FileText,
    requiresAmount: false,
  },
  aadharpay: {
    id: 'aadharpay',
    title: 'Aadhaar Pay',
    description: 'Merchant payment via Aadhaar',
    icon: Fingerprint,
    requiresAmount: true,
  },
};

const banks = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'Bank of India',
  'Indian Bank',
  'Central Bank of India',
  'Indian Overseas Bank',
  'UCO Bank',
  'Bank of Maharashtra',
  'Punjab & Sind Bank',
  'Kotak Mahindra Bank',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC First Bank',
  'Federal Bank',
  'RBL Bank',
  'South Indian Bank',
  'Karur Vysya Bank',
  'City Union Bank',
  'DCB Bank',
  'Jammu & Kashmir Bank',
  'Karnataka Bank',
  'Lakshmi Vilas Bank',
  'Nainital Bank',
  'Tamilnad Mercantile Bank',
  'Andhra Bank',
  'Corporation Bank',
  'Oriental Bank of Commerce',
  'United Bank of India',
  'Vijaya Bank',
  'Dena Bank',
  'Allahabad Bank',
  'Syndicate Bank',
  'IDBI Bank',
  'Bandhan Bank',
  'Dhanlaxmi Bank',
  'Saraswat Bank',
  'Equitas Small Finance Bank',
  'AU Small Finance Bank',
  'Ujjivan Small Finance Bank',
  'Suryoday Small Finance Bank',
  'ESAF Small Finance Bank',
  'Utkarsh Small Finance Bank',
  'North East Small Finance Bank',
  'Jana Small Finance Bank',
  'Capital Small Finance Bank',
  'Fincare Small Finance Bank',
];

const mockTransactions: Transaction[] = [];

export default function AepsPage() {
  const [activeTab, setActiveTab] = useState<TransactionType>('withdrawal');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [amount, setAmount] = useState('');
  const [fingerprintCaptured, setFingerprintCaptured] = useState(false);
  const [fingerprintData, setFingerprintData] = useState<string>('');
  const [irisCaptured, setIrisCaptured] = useState(false);
  const [irisData, setIrisData] = useState<string>('');
  const [showCameraCapture, setShowCameraCapture] = useState(false);
  const [cameraMode, setCameraMode] = useState<'fingerprint' | 'iris'>('fingerprint');
  const [rdDevice, setRdDevice] = useState<RDDeviceInfo | null>(null);
  const [captureMode, setCaptureMode] = useState<'rd' | 'camera'>('rd'); // Default to RD device
  const [showDeviceSelector, setShowDeviceSelector] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [transactionStatus, setTransactionStatus] = useState<TransactionStatus>('idle');
  const [transactionResult, setTransactionResult] = useState<any>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  const currentType = transactionTypes[activeTab];

  const handleTabChange = (value: string) => {
    setActiveTab(value as TransactionType);
    // Reset form when switching tabs
    setAadhaarNumber('');
    setMobileNumber('');
    setSelectedBank('');
    setAmount('');
    setFingerprintCaptured(false);
    setFingerprintData('');
    setIrisCaptured(false);
    setIrisData('');
    setTransactionStatus('idle');
    setTransactionResult(null);
  };

  const handleCaptureFinger = async () => {
    if (captureMode === 'rd' && rdDevice) {
      // Use RD device for capture
      try {
        const capture = await rdDeviceService.captureBiometric('FMR', 10000);
        setFingerprintData(capture.pidData);
        setFingerprintCaptured(true);
        // Auto-proceed with transaction after successful capture
        setTimeout(() => handleConfirmTransaction(), 500);
      } catch (error) {
        console.error('RD capture error:', error);
        alert(`Failed to capture fingerprint: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } else {
      // Fallback to camera
      setCameraMode('fingerprint');
      setShowCameraCapture(true);
    }
  };

  const handleCaptureIris = async () => {
    if (captureMode === 'rd' && rdDevice) {
      // Use RD device for capture (iris mode)
      try {
        const capture = await rdDeviceService.captureBiometric('FIR', 10000);
        setIrisData(capture.pidData);
        setIrisCaptured(true);
        // Auto-proceed with transaction after successful capture
        setTimeout(() => handleConfirmTransaction(), 500);
      } catch (error) {
        console.error('RD capture error:', error);
        alert(`Failed to capture iris: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } else {
      // Fallback to camera
      setCameraMode('iris');
      setShowCameraCapture(true);
    }
  };

  const handleCameraCapture = async (imageData: string) => {
    try {
      // Validate image quality
      const quality = await validateImageQuality(imageData, cameraMode);
      
      if (!quality.isValid) {
        alert(`Image quality issues:\n${quality.issues.join('\n')}`);
        return;
      }

      // Store the captured image
      if (cameraMode === 'fingerprint') {
        setFingerprintData(imageData);
        setFingerprintCaptured(true);
      } else {
        setIrisData(imageData);
        setIrisCaptured(true);
      }
      setShowCameraCapture(false);
      // Auto-proceed with transaction after successful capture
      setTimeout(() => handleConfirmTransaction(), 500);
    } catch (error) {
      console.error('Error processing biometric capture:', error);
      alert('Failed to process captured image. Please try again.');
    }
  };


  const handleConfirmTransaction = async () => {
    setShowConfirmDialog(false);
    setTransactionStatus('processing');

    try {
      // Determine which biometric type was used
      const biometricType = fingerprintCaptured ? 'FMR' : 'FIR';
      const biometricImageData = fingerprintCaptured ? fingerprintData : irisData;
      
      // Format biometric data for Eko API
      // If RD device was used, biometricImageData is already PID XML
      // If camera was used, format the image data
      let biometricData: string;
      if (captureMode === 'rd') {
        // RD device returns PID XML directly
        biometricData = biometricImageData;
      } else {
        // Camera capture needs formatting
        biometricData = await formatForEkoAPI(biometricImageData, biometricType);
      }
      
      // Get bank code from bank name
      const bankCode = getBankCode(selectedBank);

      // Determine API endpoint based on transaction type
      let endpoint = '';
      const requestBody: any = {
        aadhaarNumber,
        mobileNumber,
        bankCode,
        biometricData,
        biometricType,
      };

      switch (activeTab) {
        case 'withdrawal':
          endpoint = '/api/aeps/cash-withdrawal';
          requestBody.amount = amount;
          break;
        case 'balance':
          endpoint = '/api/aeps/balance-enquiry';
          break;
        case 'ministatement':
          endpoint = '/api/aeps/mini-statement';
          break;
        case 'aadharpay':
          endpoint = '/api/aeps/aadhaar-pay';
          requestBody.amount = amount;
          break;
      }

      // Call backend API
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (result.success && result.data) {
        setTransactionStatus('success');
        
        // Generate system transaction ID
        const systemTxnId = generateTransactionId();
        const apiTxnId = parseApiTransactionId(result);
        const availableBalance = parseAvailableBalance(result);
        
        setTransactionResult({
          transactionId: result.data.transactionId,
          amount: result.data.amount?.toString() || '0',
          balance: result.data.balance || '0',
          charges: currentType.requiresAmount ? '10.00' : '5.00',
          commission: currentType.requiresAmount ? '8.50' : '3.00',
          timestamp: new Date(result.data.timestamp).toLocaleString(),
          miniStatement: result.data.miniStatement,
        });
        
        // Prepare receipt data
        const receiptItems = [
          { label: 'Aadhaar Number', value: `XXXX XXXX ${aadhaarNumber.slice(-4)}` },
          { label: 'Mobile Number', value: mobileNumber },
          { label: 'Bank', value: selectedBank },
        ];
        
        if (currentType.requiresAmount) {
          receiptItems.push({ label: 'Transaction Amount', value: `₹${formatAmount(amount)}` });
        }
        
        setReceiptData({
          transactionId: systemTxnId,
          apiTransactionId: apiTxnId,
          transactionType: currentType.title,
          amount: currentType.requiresAmount ? formatAmount(amount) : '0.00',
          status: 'success',
          timestamp: formatReceiptTimestamp(),
          items: receiptItems,
          availableBalance: availableBalance,
        });
        
        // Show receipt
        setShowReceipt(true);
      } else {
        setTransactionStatus('failed');
        setTransactionResult({
          error: result.error || 'Transaction failed',
          reason: result.message || result.error || 'Unknown error occurred',
          solution: result.solution,
          technicalDetails: result.technicalDetails,
        });
      }
    } catch (error) {
      console.error('Transaction error:', error);
      setTransactionStatus('failed');
      
      // Extract error message from response
      let errorMessage = 'Network error or server unavailable';
      let errorDetails = '';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      setTransactionResult({
        error: 'Transaction failed',
        reason: errorMessage,
        details: errorDetails,
      });
    }
  };

  const handleNewTransaction = () => {
    setAadhaarNumber('');
    setMobileNumber('');
    setSelectedBank('');
    setAmount('');
    setFingerprintCaptured(false);
    setFingerprintData('');
    setIrisCaptured(false);
    setIrisData('');
    setTransactionStatus('idle');
    setTransactionResult(null);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Eko Onboarding */}
        <EkoOnboarding />

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">AEPS Transactions</h1>
            <p className="text-muted-foreground mt-1">
              Aadhaar Enabled Payment System - Secure biometric transactions
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setCaptureMode(captureMode === 'rd' ? 'camera' : 'rd')}
            >
              {captureMode === 'rd' ? '📱 RD Device' : '📷 Camera'}
            </Button>
            <Button
              variant={rdDevice ? "default" : "outline"}
              size="sm"
              className="gap-2"
              onClick={() => setShowDeviceSelector(true)}
            >
              <Usb className="h-4 w-4" />
              {rdDevice ? `${rdDevice.manufacturer} ${rdDevice.model}` : 'Select Device'}
            </Button>
          </div>
        </div>

        {/* Transaction Form with Tabs */}
        {transactionStatus === 'idle' && (
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-auto">
              <TabsTrigger value="withdrawal" className="flex flex-col items-center gap-2 py-3">
                <Wallet className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Cash Withdrawal</span>
              </TabsTrigger>
              <TabsTrigger value="balance" className="flex flex-col items-center gap-2 py-3">
                <CreditCard className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Balance Enquiry</span>
              </TabsTrigger>
              <TabsTrigger value="ministatement" className="flex flex-col items-center gap-2 py-3">
                <FileText className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Mini Statement</span>
              </TabsTrigger>
              <TabsTrigger value="aadharpay" className="flex flex-col items-center gap-2 py-3">
                <Fingerprint className="h-5 w-5" />
                <span className="text-xs sm:text-sm">Aadhaar Pay</span>
              </TabsTrigger>
            </TabsList>

            {/* Common Content for All Tabs */}
            <TabsContent value={activeTab} className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Customer Details Form */}
                  <Card>
                    <CardContent className="space-y-4 pt-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="aadhaar">Aadhaar Number *</Label>
                          <Input
                            id="aadhaar"
                            placeholder="Enter 12-digit Aadhaar"
                            value={aadhaarNumber}
                            onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                            maxLength={12}
                            className="text-lg md:text-2xl font-bold h-12 md:h-14 font-mono placeholder:opacity-25"
                          />
                          {aadhaarNumber && aadhaarNumber.length !== 12 && (
                            <p className="text-xs text-destructive">Aadhaar must be 12 digits</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="mobile">Mobile Number *</Label>
                          <Input
                            id="mobile"
                            placeholder="Enter 10-digit mobile"
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            maxLength={10}
                            className="text-lg md:text-2xl font-bold h-12 md:h-14 font-mono placeholder:opacity-25"
                          />
                          {mobileNumber && mobileNumber.length !== 10 && (
                            <p className="text-xs text-destructive">Mobile must be 10 digits</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="bank">Select Bank *</Label>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={`h-9 px-4 text-base font-bold min-w-[80px] ${
                                selectedBank === 'State Bank of India'
                                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                                  : 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                              }`}
                              onClick={() => setSelectedBank('State Bank of India')}
                            >
                              SBI
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={`h-9 px-4 text-base font-bold min-w-[80px] ${
                                selectedBank === 'Canara Bank'
                                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                                  : 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                              }`}
                              onClick={() => setSelectedBank('Canara Bank')}
                            >
                              Canara
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={`h-9 px-4 text-base font-bold min-w-[80px] ${
                                selectedBank === 'Punjab National Bank'
                                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                                  : 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                              }`}
                              onClick={() => setSelectedBank('Punjab National Bank')}
                            >
                              PNB
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={`h-9 px-4 text-base font-bold min-w-[80px] ${
                                selectedBank === 'Union Bank of India'
                                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                                  : 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                              }`}
                              onClick={() => setSelectedBank('Union Bank of India')}
                            >
                              Union
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={`h-9 px-4 text-base font-bold min-w-[80px] ${
                                selectedBank === 'Bank of Baroda'
                                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                                  : 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                              }`}
                              onClick={() => setSelectedBank('Bank of Baroda')}
                            >
                              BOB
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={`h-9 px-4 text-base font-bold min-w-[80px] ${
                                selectedBank === 'Bank of India'
                                  ? 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                                  : 'bg-red-600 text-white border-red-600 hover:bg-red-700 hover:text-white'
                              }`}
                              onClick={() => setSelectedBank('Bank of India')}
                            >
                              BOI
                            </Button>
                          </div>
                        </div>
                        <Select value={selectedBank} onValueChange={setSelectedBank}>
                          <SelectTrigger id="bank" className="text-lg md:text-2xl font-bold h-12 md:h-14">
                            <SelectValue placeholder="Choose bank" />
                          </SelectTrigger>
                          <SelectContent>
                            {banks.map((bank) => (
                              <SelectItem key={bank} value={bank}>
                                {bank}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {currentType.requiresAmount && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between mb-2">
                            <Label htmlFor="amount">Amount *</Label>
                            {/* Favorite Amount Tabs - Inline with Label */}
                            <div className="flex flex-wrap gap-2">
                              {[500, 1000, 2000, 3000, 5000, 10000].map((favoriteAmount) => (
                                <Button
                                  key={favoriteAmount}
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  className="h-9 md:h-12 px-3 md:px-4 text-sm md:text-base font-bold bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  onClick={() => setAmount(favoriteAmount.toString())}
                                >
                                  ₹{favoriteAmount.toLocaleString('en-IN')}
                                </Button>
                              ))}
                            </div>
                          </div>
                          <div className="relative">
                            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="amount"
                              type="text"
                              placeholder="Enter amount"
                              value={amount}
                              onChange={(e) => {
                                const value = e.target.value;
                                // Allow empty value (for erasing)
                                if (value === '') {
                                  setAmount('');
                                  return;
                                }
                                // Only allow numeric input
                                if (!/^\d+$/.test(value)) {
                                  return;
                                }
                                // Allow any numeric input while typing
                                setAmount(value);
                              }}
                              onFocus={(e) => {
                                // Select all text on focus for easy replacement
                                e.target.select();
                              }}
                              onBlur={(e) => {
                                const value = e.target.value;
                                if (value === '') return;
                                const numValue = parseInt(value, 10);
                                // Round to nearest multiple of 50
                                const rounded = Math.round(numValue / 50) * 50;
                                const clamped = Math.max(100, Math.min(10000, rounded));
                                setAmount(clamped.toString());
                              }}
                              className="text-lg md:text-2xl font-bold h-12 md:h-14 pl-10 font-mono placeholder:opacity-25"
                            />
                          </div>
                          {amount && (parseFloat(amount) < 100 || parseFloat(amount) > 10000) && (
                            <p className="text-xs text-destructive">Amount must be between ₹100 and ₹10,000</p>
                          )}
                          {amount && parseFloat(amount) % 50 !== 0 && (
                            <p className="text-xs text-destructive">Amount must be in multiples of ₹50</p>
                          )}
                          <p className="text-xs text-muted-foreground">Min: ₹100 | Max: ₹10,000 | Multiples of ₹50</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Biometric Section */}
                  <Card>
                    <CardContent className="pt-6">
                      <div className="grid grid-cols-4 gap-4">
                        {/* Fingerprint Scanner - 75% width (3 columns) */}
                        <div className="col-span-3 flex flex-col items-center justify-center p-2 border rounded-lg">
                          {!fingerprintCaptured ? (
                            <>
                              <Fingerprint className="h-8 w-8 text-muted-foreground mb-2" />
                              <p className="text-xs text-muted-foreground mb-2 text-center">Place finger on device</p>
                              <Button
                                onClick={handleCaptureFinger}
                                disabled={captureMode === 'rd' && !rdDevice}
                                size="sm"
                                className="gap-2 w-full"
                              >
                                <Fingerprint className="h-4 w-4" />
                                Capture
                              </Button>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-8 w-8 text-green-600 mb-2" />
                              <p className="text-xs font-medium text-green-600 mb-1">Captured</p>
                              <Button variant="outline" size="sm" onClick={() => setFingerprintCaptured(false)} className="w-full">
                                Recapture
                              </Button>
                            </>
                          )}
                        </div>

                        {/* Iris Scanner - 25% width (1 column) */}
                        <div className="col-span-1 flex flex-col items-center justify-center p-2 border rounded-lg">
                          {!irisCaptured ? (
                            <>
                              <Scan className="h-8 w-8 text-muted-foreground mb-2" />
                              <p className="text-xs text-muted-foreground mb-2 text-center">Look at scanner</p>
                              <Button
                                onClick={handleCaptureIris}
                                disabled={captureMode === 'rd' && !rdDevice}
                                size="sm"
                                className="gap-2 w-full"
                              >
                                <Scan className="h-4 w-4" />
                                Scan
                              </Button>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-8 w-8 text-green-600 mb-2" />
                              <p className="text-xs font-medium text-green-600 mb-1">Captured</p>
                              <Button variant="outline" size="sm" onClick={() => setIrisCaptured(false)} className="w-full">
                                Rescan
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Summary Sidebar */}
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Transaction Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Type</span>
                        <span className="font-medium">{currentType.title}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Bank</span>
                        <span className="font-medium">{selectedBank || '-'}</span>
                      </div>
                      {currentType.requiresAmount && (
                        <>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Amount</span>
                            <span className="font-medium font-mono">₹{amount || '0'}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Charges</span>
                            <span className="font-medium font-mono">₹10.00</span>
                          </div>
                          <div className="border-t pt-3 flex justify-between">
                            <span className="font-semibold">Total Amount</span>
                            <span className="font-bold font-mono">₹{amount ? (parseFloat(amount) + 10).toFixed(2) : '10.00'}</span>
                          </div>
                        </>
                      )}
                      {!currentType.requiresAmount && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Service Charge</span>
                          <span className="font-medium font-mono">₹5.00</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Important Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex gap-2">
                          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          <span>Ensure customer's Aadhaar is linked to bank account</span>
                        </li>
                        <li className="flex gap-2">
                          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          <span>Verify mobile number registered with bank</span>
                        </li>
                        <li className="flex gap-2">
                          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                          <span>Transaction charges will be deducted from your wallet</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        )}

        {/* Processing State */}
        {transactionStatus === 'processing' && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <RefreshCw className="h-16 w-16 text-primary animate-spin mb-4" />
              <h3 className="text-xl font-semibold mb-2">Processing Transaction</h3>
              <p className="text-muted-foreground">Please wait while we process your request...</p>
            </CardContent>
          </Card>
        )}

        {/* Success/Failure Result */}
        {(transactionStatus === 'success' || transactionStatus === 'failed') && transactionResult && (
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  {transactionStatus === 'success' ? (
                    <>
                      <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                        <CheckCircle2 className="h-10 w-10 text-green-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-green-600 mb-2">Transaction Successful</h3>
                      <p className="text-muted-foreground mb-6">Your transaction has been completed successfully</p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                        <XCircle className="h-10 w-10 text-red-600" />
                      </div>
                      <h3 className="text-2xl font-bold text-red-600 mb-2">Transaction Failed</h3>
                      <div className="w-full max-w-md space-y-4 mb-6">
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-left">
                          <p className="text-sm font-semibold text-red-900 mb-2">Error Details:</p>
                          <p className="text-sm text-red-700">{transactionResult.reason}</p>
                          {transactionResult.reason?.includes('Network Access Restricted') && (
                            <div className="mt-4 pt-4 border-t border-red-200">
                              <p className="text-sm font-semibold text-red-900 mb-2">Why this happened:</p>
                              <p className="text-sm text-red-700 mb-3">
                                The hosting environment blocks connections to Eko API ports (25004/25002). This is a security restriction in containerized environments.
                              </p>
                              <p className="text-sm font-semibold text-red-900 mb-2">Solutions:</p>
                              <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
                                <li>Deploy to production environment with unrestricted access</li>
                                <li>Contact Eko support for alternative API endpoints</li>
                                <li>Use a proxy service to route requests</li>
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  {transactionStatus === 'success' && (
                    <div className="w-full max-w-md space-y-4">
                      <div className="bg-muted p-6 rounded-lg space-y-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Transaction ID</span>
                          <span className="font-mono font-semibold">{transactionResult.transactionId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type</span>
                          <span className="font-medium">{currentType.title}</span>
                        </div>
                        {currentType.requiresAmount && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Amount</span>
                              <span className="font-mono font-semibold">₹{transactionResult.amount}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Available Balance</span>
                              <span className="font-mono font-semibold">₹{transactionResult.balance}</span>
                            </div>
                          </>
                        )}
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Charges</span>
                          <span className="font-mono">₹{transactionResult.charges}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Your Commission</span>
                          <span className="font-mono text-green-600">₹{transactionResult.commission}</span>
                        </div>
                        <div className="border-t pt-3 flex justify-between">
                          <span className="text-muted-foreground">Date & Time</span>
                          <span className="text-sm">{transactionResult.timestamp}</span>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button onClick={handlePrintReceipt} variant="outline" className="flex-1 gap-2">
                          <Printer className="h-4 w-4" />
                          Print Receipt
                        </Button>
                        <Button onClick={handleNewTransaction} className="flex-1">
                          New Transaction
                        </Button>
                      </div>
                    </div>
                  )}

                  {transactionStatus === 'failed' && (
                    <Button onClick={handleNewTransaction} size="lg">
                      Try Again
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Last 10 AEPS transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Aadhaar</TableHead>
                  <TableHead>Bank</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTransactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="font-mono text-sm">{txn.id}</TableCell>
                    <TableCell>{txn.type}</TableCell>
                    <TableCell className="font-mono text-sm">{txn.aadhaar}</TableCell>
                    <TableCell>{txn.bank}</TableCell>
                    <TableCell className="font-mono">
                      {txn.amount > 0 ? `₹${txn.amount.toLocaleString()}` : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={txn.status === 'success' ? 'default' : txn.status === 'failed' ? 'destructive' : 'secondary'}
                      >
                        {txn.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{txn.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Confirmation Dialog */}
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Transaction</DialogTitle>
              <DialogDescription>
                Please verify all details before proceeding
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transaction Type</span>
                <span className="font-medium">{currentType.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Aadhaar Number</span>
                <span className="font-mono">****-****-{aadhaarNumber.slice(-4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mobile Number</span>
                <span className="font-mono">******{mobileNumber.slice(-4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bank</span>
                <span className="font-medium">{selectedBank}</span>
              </div>
              {currentType.requiresAmount && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-mono font-semibold">₹{amount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Charges</span>
                    <span className="font-mono">₹10.00</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between">
                    <span className="font-semibold">Total Amount</span>
                    <span className="font-bold font-mono">₹{(parseFloat(amount) + 10).toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmTransaction}>
                Confirm & Process
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Camera Capture Modal */}
        {showCameraCapture && (
          <CameraCapture
            onCapture={handleCameraCapture}
            onClose={() => setShowCameraCapture(false)}
            title={cameraMode === 'fingerprint' ? 'Capture Fingerprint' : 'Capture Iris'}
            guidanceText={
              cameraMode === 'fingerprint'
                ? 'Place your finger in the frame and capture'
                : 'Look at the camera and align your eyes in the frame'
            }
            captureMode={cameraMode}
          />
        )}

        {/* RD Device Selector Dialog */}
        <Dialog open={showDeviceSelector} onOpenChange={setShowDeviceSelector}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Select Biometric Device</DialogTitle>
              <DialogDescription>
                Choose your RD (Registered Device) for biometric capture
              </DialogDescription>
            </DialogHeader>
            <RDDeviceSelector
              onDeviceSelected={(device) => {
                setRdDevice(device);
                setShowDeviceSelector(false);
              }}
            />
          </DialogContent>
        </Dialog>

        {/* Transaction Receipt */}
        {receiptData && (
          <TransactionReceipt
            open={showReceipt}
            onClose={() => setShowReceipt(false)}
            transactionId={receiptData.transactionId}
            apiTransactionId={receiptData.apiTransactionId}
            transactionType={receiptData.transactionType}
            amount={receiptData.amount}
            status={receiptData.status}
            timestamp={receiptData.timestamp}
            items={receiptData.items}
            availableBalance={receiptData.availableBalance}
          />
        )}
      </div>
    </RetailerDashboard>
  );
}
