import { useState, useEffect } from 'react';
import { generateTransactionId, formatReceiptTimestamp, formatAmount, parseApiTransactionId } from '@/lib/transaction-utils';
import TransactionReceipt from '@/components/TransactionReceipt';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Send,
  UserPlus,
  Users,
  Trash2,
  CheckCircle2,
  Building2,
  CreditCard,
  Plus,
  Loader2,
  AlertCircle,
  Phone,
  User,
} from 'lucide-react';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Sender {
  sender_id: string;
  name: string;
  mobile: string;
  available_limit: number;
  used_limit: number;
}

interface Beneficiary {
  recipient_id: string;
  recipient_name: string;
  account: string;
  ifsc: string;
  bank: string;
  recipient_mobile: string;
  verified: boolean;
}

interface Transaction {
  id: string;
  beneficiaryName: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  date: string;
  utr: string;
  bankName: string;
  channel: string;
}

export default function DMTPage() {
  // Sender Management
  const [senderMobile, setSenderMobile] = useState('');
  const [senderName, setSenderName] = useState('');

  const [currentSender, setCurrentSender] = useState<Sender | null>(null);
  const [loadingSender, setLoadingSender] = useState(false);
  const [registeringSender, setRegisteringSender] = useState(false);

  // Beneficiary Management
  const [showAddBeneficiary, setShowAddBeneficiary] = useState(false);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [loadingBeneficiaries, setLoadingBeneficiaries] = useState(false);
  const [addingBeneficiary, setAddingBeneficiary] = useState(false);

  const [newBeneficiary, setNewBeneficiary] = useState({
    name: '',
    accountNumber: '',
    confirmAccount: '',
    ifsc: '',
    bankName: '',
    mobile: '',
  });

  // Transfer
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null);
  const [transferAmount, setTransferAmount] = useState('');
  const [transferChannel, setTransferChannel] = useState<'IMPS' | 'NEFT'>('IMPS');
  const [processingTransfer, setProcessingTransfer] = useState(false);

  // Receipt
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'TXN001',
      beneficiaryName: 'Amit Sharma',
      amount: 5000,
      status: 'success',
      date: '2026-01-08 14:30',
      utr: 'UTR123456789',
      bankName: 'State Bank of India',
      channel: 'IMPS',
    },
    {
      id: 'TXN002',
      beneficiaryName: 'Priya Patel',
      amount: 10000,
      status: 'success',
      date: '2026-01-07 10:15',
      utr: 'UTR987654321',
      bankName: 'HDFC Bank',
      channel: 'NEFT',
    },
  ]);

  // Load beneficiaries when sender is verified
  useEffect(() => {
    if (currentSender) {
      loadBeneficiaries();
    }
  }, [currentSender]);

  const handleVerifySender = async () => {
    if (!senderMobile || senderMobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    setLoadingSender(true);
    try {
      const response = await fetch('/api/dmt/verify-sender', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: senderMobile }),
      });

      const result = await response.json();
      
      if (result.success && result.exists && result.data) {
        // Sender found
        setCurrentSender(result.data);
        toast.success(`Welcome back, ${result.data.name}!`);
      } else if (result.success && !result.exists) {
        // Sender not registered, show registration form
        toast.info('Sender not found. Please register.');
      } else if (result.details?.errorCode === 'IP_NOT_WHITELISTED') {
        // IP whitelisting error
        toast.error(result.message || 'Connection blocked by Eko API', {
          duration: 8000,
        });
      } else {
        toast.error(result.error || 'Failed to verify sender');
      }
    } catch (error) {
      console.error('Error verifying sender:', error);
      toast.error('Failed to verify sender');
    } finally {
      setLoadingSender(false);
    }
  };

  const handleRegisterSender = async () => {
    if (!senderName || !senderMobile) {
      toast.error('Please fill all required fields');
      return;
    }

    setRegisteringSender(true);
    try {
      const response = await fetch('/api/dmt/register-sender', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mobile: senderMobile,
          name: senderName,
        }),
      });

      const result = await response.json();
      
      if (result.success && result.data) {
        setCurrentSender(result.data);
        toast.success(`Sender registered successfully! Available limit: ₹${result.data.available_limit}`);
        setSenderName('');
      } else if (result.details?.errorCode === 'IP_NOT_WHITELISTED') {
        // IP whitelisting error
        toast.error(result.message || 'Connection blocked by Eko API', {
          duration: 8000,
        });
      } else {
        toast.error(result.error || 'Failed to register sender');
      }
    } catch (error) {
      console.error('Error registering sender:', error);
      toast.error('Failed to register sender');
    } finally {
      setRegisteringSender(false);
    }
  };

  const loadBeneficiaries = async () => {
    if (!currentSender) return;

    setLoadingBeneficiaries(true);
    try {
      const response = await fetch('/api/dmt/beneficiaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender_mobile: currentSender.mobile }),
      });

      const result = await response.json();
      if (result.success && result.data) {
        setBeneficiaries(result.data);
      } else {
        toast.error('Failed to load beneficiaries');
      }
    } catch (error) {
      console.error('Error loading beneficiaries:', error);
      toast.error('Failed to load beneficiaries');
    } finally {
      setLoadingBeneficiaries(false);
    }
  };

  const handleAddBeneficiary = async () => {
    if (!currentSender) return;

    // Validation
    if (!newBeneficiary.name || !newBeneficiary.accountNumber || !newBeneficiary.ifsc || !newBeneficiary.mobile) {
      toast.error('Please fill all required fields');
      return;
    }

    if (newBeneficiary.accountNumber !== newBeneficiary.confirmAccount) {
      toast.error('Account numbers do not match');
      return;
    }

    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(newBeneficiary.ifsc)) {
      toast.error('Invalid IFSC code');
      return;
    }

    setAddingBeneficiary(true);
    try {
      const response = await fetch('/api/dmt/add-beneficiary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_mobile: currentSender.mobile,
          recipient_name: newBeneficiary.name,
          recipient_mobile: newBeneficiary.mobile,
          account: newBeneficiary.accountNumber,
          ifsc: newBeneficiary.ifsc,
          bank: newBeneficiary.bankName,
        }),
      });

      const result = await response.json();
      if (result.success && result.data) {
        toast.success('Beneficiary added successfully!');
        setShowAddBeneficiary(false);
        setNewBeneficiary({
          name: '',
          accountNumber: '',
          confirmAccount: '',
          ifsc: '',
          bankName: '',
          mobile: '',
        });
        loadBeneficiaries();
      } else {
        toast.error(result.error || 'Failed to add beneficiary');
      }
    } catch (error) {
      console.error('Error adding beneficiary:', error);
      toast.error('Failed to add beneficiary');
    } finally {
      setAddingBeneficiary(false);
    }
  };

  const handleDeleteBeneficiary = async (recipientId: string) => {
    if (!currentSender) return;

    if (!confirm('Are you sure you want to delete this beneficiary?')) return;

    try {
      const response = await fetch('/api/dmt/delete-beneficiary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_mobile: currentSender.mobile,
          recipient_id: recipientId,
        }),
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Beneficiary deleted successfully');
        loadBeneficiaries();
      } else {
        toast.error(result.error || 'Failed to delete beneficiary');
      }
    } catch (error) {
      console.error('Error deleting beneficiary:', error);
      toast.error('Failed to delete beneficiary');
    }
  };

  const handleTransfer = async () => {
    if (!currentSender || !selectedBeneficiary) return;

    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Invalid amount');
      return;
    }

    if (amount > currentSender.available_limit) {
      toast.error('Amount exceeds available limit');
      return;
    }

    // IMPS limit: ₹25,000 per transaction
    // NEFT: No limit
    if (transferChannel === 'IMPS' && amount > 25000) {
      toast.error('IMPS limit is ₹25,000 per transaction. Please use NEFT for higher amounts.');
      return;
    }

    setProcessingTransfer(true);
    try {
      const response = await fetch('/api/dmt/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_mobile: currentSender.mobile,
          recipient_id: selectedBeneficiary.recipient_id,
          amount: amount,
          channel: transferChannel,
        }),
      });

      const result = await response.json();
      if (result.success && result.data) {
        toast.success('Transfer successful!');
        
        // Generate system transaction ID
        const systemTxnId = generateTransactionId();
        const apiTxnId = parseApiTransactionId(result) || result.data.tid;
        const txnStatus = result.data.txn_status === 0 ? 'success' : 'failed';
        
        // Add to transactions
        const newTransaction: Transaction = {
          id: result.data.tid,
          beneficiaryName: selectedBeneficiary.recipient_name,
          amount: amount,
          status: txnStatus,
          date: new Date().toLocaleString('en-IN'),
          utr: result.data.bank_ref || '',
          bankName: selectedBeneficiary.bank,
          channel: transferChannel,
        };
        setTransactions([newTransaction, ...transactions]);

        // Update sender limits
        setCurrentSender({
          ...currentSender,
          available_limit: currentSender.available_limit - amount,
          used_limit: currentSender.used_limit + amount,
        });
        
        // Prepare receipt data
        const receiptItems = [
          { label: 'Beneficiary Name', value: selectedBeneficiary.recipient_name },
          { label: 'Account Number', value: selectedBeneficiary.account },
          { label: 'IFSC Code', value: selectedBeneficiary.ifsc },
          { label: 'Bank Name', value: selectedBeneficiary.bank },
          { label: 'Transfer Mode', value: transferChannel },
          { label: 'UTR Number', value: result.data.bank_ref || 'N/A' },
        ];
        
        setReceiptData({
          transactionId: systemTxnId,
          apiTransactionId: apiTxnId,
          transactionType: 'Domestic Money Transfer (DMT)',
          amount: formatAmount(amount),
          status: txnStatus,
          timestamp: formatReceiptTimestamp(),
          items: receiptItems,
        });
        
        // Show receipt
        setShowReceipt(true);

        // Reset form
        setTransferAmount('');
        setSelectedBeneficiary(null);
      } else {
        toast.error(result.error || 'Transfer failed');
      }
    } catch (error) {
      console.error('Error processing transfer:', error);
      toast.error('Transfer failed');
    } finally {
      setProcessingTransfer(false);
    }
  };

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Domestic Money Transfer (DMT)</h1>
          <p className="text-muted-foreground">Send money instantly to any bank account</p>
        </div>

        {!currentSender ? (
          // Sender Verification/Registration
          <Card>
            <CardHeader>
              <CardTitle>Verify Sender</CardTitle>
              <CardDescription>Enter sender's mobile number to continue</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Mobile Number</Label>
                <Input
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={senderMobile}
                  onChange={(e) => setSenderMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                />
              </div>

              <Button
                onClick={handleVerifySender}
                disabled={loadingSender || senderMobile.length !== 10}
                className="w-full"
              >
                {loadingSender ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify Sender'
                )}
              </Button>

              {/* Registration Form (shown if sender not found) */}
              {!currentSender && senderMobile.length === 10 && (
                <div className="border-t pt-4 space-y-4">
                  <h3 className="font-semibold">New Sender Registration</h3>
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input
                      placeholder="Enter sender's full name"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                    />
                  </div>

                  <Button
                    onClick={handleRegisterSender}
                    disabled={registeringSender || !senderName}
                    className="w-full"
                    variant="secondary"
                  >
                    {registeringSender ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Registering...
                      </>
                    ) : (
                      <>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Register Sender
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Sender Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{currentSender.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        <Phone className="inline h-3 w-3 mr-1" />
                        {currentSender.mobile}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Available Limit</p>
                    <p className="text-2xl font-bold text-primary">
                      ₹{currentSender.available_limit.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Used: ₹{currentSender.used_limit.toLocaleString('en-IN')} / ₹
                      {(currentSender.available_limit + currentSender.used_limit).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setCurrentSender(null);
                    setSenderMobile('');
                    setBeneficiaries([]);
                  }}
                >
                  Change Sender
                </Button>
              </CardContent>
            </Card>

            <Tabs defaultValue="transfer" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="transfer">
                  <Send className="mr-2 h-4 w-4" />
                  Transfer
                </TabsTrigger>
                <TabsTrigger value="beneficiaries">
                  <Users className="mr-2 h-4 w-4" />
                  Beneficiaries
                </TabsTrigger>
                <TabsTrigger value="history">
                  <CreditCard className="mr-2 h-4 w-4" />
                  History
                </TabsTrigger>
              </TabsList>

              {/* Transfer Tab */}
              <TabsContent value="transfer" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Send Money</CardTitle>
                    <CardDescription>Transfer money to beneficiary account</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Select Beneficiary */}
                    <div className="space-y-2">
                      <Label>Select Beneficiary</Label>
                      <Select
                        value={selectedBeneficiary?.recipient_id || ''}
                        onValueChange={(value) => {
                          const ben = beneficiaries.find((b) => b.recipient_id === value);
                          setSelectedBeneficiary(ben || null);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose beneficiary" />
                        </SelectTrigger>
                        <SelectContent>
                          {beneficiaries.map((ben) => (
                            <SelectItem key={ben.recipient_id} value={ben.recipient_id}>
                              {ben.recipient_name} - {ben.bank}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedBeneficiary && (
                      <>
                        {/* Beneficiary Details */}
                        <div className="border rounded-lg p-4 space-y-2 bg-muted/50">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Account Number</span>
                            <span className="font-mono font-medium">{selectedBeneficiary.account}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">IFSC Code</span>
                            <span className="font-mono font-medium">{selectedBeneficiary.ifsc}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Bank</span>
                            <span className="font-medium">{selectedBeneficiary.bank}</span>
                          </div>
                        </div>

                        {/* Amount */}
                        <div className="space-y-2">
                          <Label>Amount</Label>
                          <Input
                            type="number"
                            placeholder="Enter amount"
                            value={transferAmount}
                            onChange={(e) => setTransferAmount(e.target.value)}
                            min="1"
                            max={currentSender.available_limit}
                          />
                        </div>

                        {/* Transfer Channel */}
                        <div className="space-y-2">
                          <Label>Transfer Mode</Label>
                          <Select value={transferChannel} onValueChange={(value: 'IMPS' | 'NEFT') => setTransferChannel(value)}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="IMPS">IMPS (Instant, up to ₹25,000)</SelectItem>
                              <SelectItem value="NEFT">NEFT (Within 2 hours, no limit)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Transfer Info */}
                        {transferAmount && (
                          <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                              <div className="space-y-1 text-sm">
                                <div className="flex justify-between">
                                  <span>Transfer Amount:</span>
                                  <span className="font-bold">₹{parseFloat(transferAmount).toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Charges:</span>
                                  <span className="font-bold">₹5</span>
                                </div>
                                <div className="flex justify-between border-t pt-1">
                                  <span>Total Deduction:</span>
                                  <span className="font-bold">₹{(parseFloat(transferAmount) + 5).toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            </AlertDescription>
                          </Alert>
                        )}

                        {/* Transfer Button */}
                        <Button
                          onClick={handleTransfer}
                          disabled={processingTransfer || !transferAmount}
                          className="w-full"
                          size="lg"
                        >
                          {processingTransfer ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Send className="mr-2 h-4 w-4" />
                              Transfer ₹{transferAmount || '0'}
                            </>
                          )}
                        </Button>
                      </>
                    )}

                    {beneficiaries.length === 0 && (
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          No beneficiaries found. Please add a beneficiary first.
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Beneficiaries Tab */}
              <TabsContent value="beneficiaries" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Beneficiaries</CardTitle>
                        <CardDescription>Manage your beneficiary accounts</CardDescription>
                      </div>
                      <Dialog open={showAddBeneficiary} onOpenChange={setShowAddBeneficiary}>
                        <DialogTrigger asChild>
                          <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Beneficiary
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Add New Beneficiary</DialogTitle>
                            <DialogDescription>Enter beneficiary account details</DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>Beneficiary Name</Label>
                              <Input
                                placeholder="Full name as per bank"
                                value={newBeneficiary.name}
                                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, name: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Account Number</Label>
                              <Input
                                placeholder="Enter account number"
                                value={newBeneficiary.accountNumber}
                                onChange={(e) =>
                                  setNewBeneficiary({ ...newBeneficiary, accountNumber: e.target.value })
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Confirm Account Number</Label>
                              <Input
                                placeholder="Re-enter account number"
                                value={newBeneficiary.confirmAccount}
                                onChange={(e) =>
                                  setNewBeneficiary({ ...newBeneficiary, confirmAccount: e.target.value })
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>IFSC Code</Label>
                              <Input
                                placeholder="e.g., SBIN0001234"
                                value={newBeneficiary.ifsc}
                                onChange={(e) =>
                                  setNewBeneficiary({ ...newBeneficiary, ifsc: e.target.value.toUpperCase() })
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Bank Name</Label>
                              <Input
                                placeholder="Enter bank name"
                                value={newBeneficiary.bankName}
                                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, bankName: e.target.value })}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Mobile Number</Label>
                              <Input
                                type="tel"
                                placeholder="10-digit mobile number"
                                value={newBeneficiary.mobile}
                                onChange={(e) =>
                                  setNewBeneficiary({
                                    ...newBeneficiary,
                                    mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                                  })
                                }
                                maxLength={10}
                              />
                            </div>
                            <Button
                              onClick={handleAddBeneficiary}
                              disabled={addingBeneficiary}
                              className="w-full"
                            >
                              {addingBeneficiary ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Adding...
                                </>
                              ) : (
                                'Add Beneficiary'
                              )}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loadingBeneficiaries ? (
                      <div className="text-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                        <p className="text-muted-foreground mt-2">Loading beneficiaries...</p>
                      </div>
                    ) : beneficiaries.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                        <p className="text-muted-foreground">No beneficiaries added yet</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {beneficiaries.map((ben) => (
                          <div
                            key={ben.recipient_id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <Building2 className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-semibold">{ben.recipient_name}</p>
                                <p className="text-sm text-muted-foreground">{ben.bank}</p>
                                <p className="text-xs text-muted-foreground font-mono">
                                  {ben.account} • {ben.ifsc}
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteBeneficiary(ben.recipient_id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* History Tab */}
              <TabsContent value="history" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>Your recent money transfers</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {transactions.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No transactions yet</p>
                      ) : (
                        transactions.map((txn) => (
                          <div
                            key={txn.id}
                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <div
                                className={`p-2 rounded-full ${
                                  txn.status === 'success'
                                    ? 'bg-green-500'
                                    : txn.status === 'failed'
                                    ? 'bg-red-500'
                                    : 'bg-yellow-500'
                                }`}
                              >
                                {txn.status === 'success' && <CheckCircle2 className="h-4 w-4 text-white" />}
                                {txn.status === 'pending' && <Loader2 className="h-4 w-4 text-white animate-spin" />}
                              </div>
                              <div>
                                <p className="font-medium">{txn.beneficiaryName}</p>
                                <p className="text-sm text-muted-foreground">
                                  {txn.bankName} • {txn.channel}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {txn.date} • UTR: {txn.utr}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">₹{txn.amount.toLocaleString('en-IN')}</p>
                              <Badge
                                variant={
                                  txn.status === 'success'
                                    ? 'default'
                                    : txn.status === 'failed'
                                    ? 'destructive'
                                    : 'secondary'
                                }
                              >
                                {txn.status}
                              </Badge>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
        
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
          />
        )}
      </div>
    </RetailerDashboard>
  );
}
