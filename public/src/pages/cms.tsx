import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Banknote,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  Clock,
  IndianRupee,
} from 'lucide-react';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import { toast } from 'sonner';

interface Transaction {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  bank: string;
  accountNumber: string;
  status: 'success' | 'failed' | 'pending';
  date: string;
  referenceNumber: string;
}

// Comprehensive list of all major Indian banks
const banks = [
  // Public Sector Banks
  'State Bank of India',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'Bank of India',
  'Central Bank of India',
  'Indian Bank',
  'Indian Overseas Bank',
  'UCO Bank',
  'Bank of Maharashtra',
  'Punjab & Sind Bank',
  
  // Private Sector Banks
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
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
  'Dhanlaxmi Bank',
  'Jammu & Kashmir Bank',
  'Karnataka Bank',
  'Lakshmi Vilas Bank',
  'Nainital Bank',
  'Tamilnad Mercantile Bank',
  
  // Small Finance Banks
  'AU Small Finance Bank',
  'Equitas Small Finance Bank',
  'Ujjivan Small Finance Bank',
  'Suryoday Small Finance Bank',
  'Utkarsh Small Finance Bank',
  'ESAF Small Finance Bank',
  'Fincare Small Finance Bank',
  'Jana Small Finance Bank',
  'North East Small Finance Bank',
  'Shivalik Small Finance Bank',
  
  // Payment Banks
  'Paytm Payments Bank',
  'Airtel Payments Bank',
  'India Post Payments Bank',
  'Fino Payments Bank',
  'Jio Payments Bank',
  
  // Foreign Banks
  'Citibank',
  'HSBC Bank',
  'Standard Chartered Bank',
  'Deutsche Bank',
  'Barclays Bank',
  'Bank of America',
  'American Express Banking',
  'DBS Bank',
  
  // Regional Rural Banks (Major ones)
  'Andhra Pradesh Grameena Vikas Bank',
  'Andhra Pragathi Grameena Bank',
  'Arunachal Pradesh Rural Bank',
  'Aryavart Bank',
  'Assam Gramin Vikash Bank',
  'Bangiya Gramin Vikash Bank',
  'Baroda Gujarat Gramin Bank',
  'Baroda Rajasthan Kshetriya Gramin Bank',
  'Baroda UP Bank',
  'Chaitanya Godavari Grameena Bank',
  'Chhattisgarh Rajya Gramin Bank',
  'Dakshin Bihar Gramin Bank',
  'Ellaquai Dehati Bank',
  'Himachal Pradesh Gramin Bank',
  'J&K Grameen Bank',
  'Jharkhand Rajya Gramin Bank',
  'Karnataka Gramin Bank',
  'Karnataka Vikas Grameena Bank',
  'Kerala Gramin Bank',
  'Madhya Pradesh Gramin Bank',
  'Madhyanchal Gramin Bank',
  'Maharashtra Gramin Bank',
  'Manipur Rural Bank',
  'Meghalaya Rural Bank',
  'Mizoram Rural Bank',
  'Nagaland Rural Bank',
  'Odisha Gramya Bank',
  'Paschim Banga Gramin Bank',
  'Prathama UP Gramin Bank',
  'Puduvai Bharathiar Grama Bank',
  'Punjab Gramin Bank',
  'Rajasthan Marudhara Gramin Bank',
  'Saptagiri Grameena Bank',
  'Sarva Haryana Gramin Bank',
  'Saurashtra Gramin Bank',
  'Tamil Nadu Grama Bank',
  'Telangana Grameena Bank',
  'Tripura Gramin Bank',
  'Utkal Grameen Bank',
  'Uttar Bihar Gramin Bank',
  'Uttarakhand Gramin Bank',
  'Uttarbanga Kshetriya Gramin Bank',
  'Vidharbha Konkan Gramin Bank',
];

export default function CMSPage() {
  const [serviceType, setServiceType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [amount, setAmount] = useState('');
  const [bank, setBank] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Fetch transactions on mount
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/wallet/transactions?type=cms');
      const result = await response.json();
      if (result.success && result.data) {
        setTransactions(result.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!amount || parseFloat(amount) < 1000) {
      toast.error('Minimum amount is ₹1,000');
      return;
    }
    if (parseFloat(amount) > 200000) {
      toast.error('Maximum amount is ₹2,00,000 per transaction');
      return;
    }
    if (!bank) {
      toast.error('Please select a bank');
      return;
    }
    if (!accountNumber || accountNumber.length < 9 || accountNumber.length > 18) {
      toast.error('Please enter a valid account number (9-18 digits)');
      return;
    }
    if (!accountName || accountName.trim().length < 3) {
      toast.error('Please enter account holder name (minimum 3 characters)');
      return;
    }
    if (!ifsc || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      toast.error('Please enter a valid IFSC code (e.g., SBIN0001234)');
      return;
    }

    setProcessing(true);
    try {
      const endpoint = serviceType === 'deposit' ? '/api/cms/deposit' : '/api/cms/withdrawal';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_number: accountNumber,
          ifsc: ifsc,
          amount: parseFloat(amount),
          bank_name: bank,
          account_name: accountName,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success(`Cash ${serviceType} successful!`, {
          description: `Transaction ID: ${result.transactionId}`,
        });
        
        // Reset form
        setAmount('');
        setBank('');
        setAccountNumber('');
        setAccountName('');
        setIfsc('');
        setRemarks('');
        
        // Refresh transactions
        fetchTransactions();
      } else {
        toast.error(result.error || `Cash ${serviceType} failed`, {
          description: result.message || 'Please try again',
        });
      }
    } catch (error) {
      console.error('CMS error:', error);
      toast.error('Network error', {
        description: 'Please check your connection and try again',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">CMS - Cash Management Service</h1>
          <p className="text-muted-foreground mt-1">Manage cash deposits and withdrawals efficiently</p>
        </div>

        {/* Service Type Selector */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant={serviceType === 'deposit' ? 'default' : 'outline'}
            onClick={() => setServiceType('deposit')}
            className="h-20 flex-col gap-2"
          >
            <ArrowDownToLine className="h-6 w-6" />
            <span className="font-bold">Cash Deposit</span>
          </Button>
          <Button
            variant={serviceType === 'withdrawal' ? 'default' : 'outline'}
            onClick={() => setServiceType('withdrawal')}
            className="h-20 flex-col gap-2"
          >
            <ArrowUpFromLine className="h-6 w-6" />
            <span className="font-bold">Cash Withdrawal</span>
          </Button>
        </div>

        <Tabs defaultValue="request" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="request" className="gap-2">
              <Banknote className="h-4 w-4" />
              New Request
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <Clock className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          {/* Request Tab */}
          <TabsContent value="request" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {serviceType === 'deposit' ? 'Cash Deposit Request' : 'Cash Withdrawal Request'}
                </CardTitle>
                <CardDescription>
                  {serviceType === 'deposit'
                    ? 'Submit a request to deposit cash into your bank account'
                    : 'Submit a request to withdraw cash from your bank account'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Amount */}
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="text"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d+$/.test(value)) {
                          setAmount(value);
                        }
                      }}
                      className="pl-12 text-lg md:text-2xl font-bold h-12 md:h-14"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Min: ₹1,000 | Max: ₹2,00,000 per transaction</p>
                </div>

                {/* Quick Amounts */}
                <div className="space-y-2">
                  <Label>Quick Amounts</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[5000, 10000, 25000, 50000].map((amt) => (
                      <Button
                        key={amt}
                        variant="outline"
                        onClick={() => setAmount(amt.toString())}
                        className="h-12"
                      >
                        ₹{(amt / 1000).toFixed(0)}k
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Bank Selection */}
                <div className="space-y-2">
                  <Label htmlFor="bank">Select Bank *</Label>
                  <Select value={bank} onValueChange={setBank}>
                    <SelectTrigger className="h-12 md:h-14">
                      <SelectValue placeholder="Choose your bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {banks.map((bankName) => (
                        <SelectItem key={bankName} value={bankName}>
                          {bankName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Account Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="accountNumber">Account Number *</Label>
                    <Input
                      id="accountNumber"
                      placeholder="Enter account number"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ifsc">IFSC Code *</Label>
                    <Input
                      id="ifsc"
                      placeholder="e.g., SBIN0001234"
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      maxLength={11}
                      className="h-12"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountName">Account Holder Name *</Label>
                  <Input
                    id="accountName"
                    placeholder="Enter account holder name"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="h-12"
                  />
                </div>

                {/* Remarks */}
                <div className="space-y-2">
                  <Label htmlFor="remarks">Remarks (Optional)</Label>
                  <Input
                    id="remarks"
                    placeholder="Add any additional notes"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                {/* Summary */}
                {amount && (
                  <Card className="bg-muted">
                    <CardContent className="pt-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Transaction Type</span>
                          <span className="font-bold capitalize">{serviceType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Amount</span>
                          <span className="font-bold">₹{parseFloat(amount).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Processing Fee</span>
                          <span className="font-bold">₹50</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between items-center">
                          <span className="font-semibold">Total Deduction</span>
                          <span className="text-xl font-bold text-primary">
                            ₹{(parseFloat(amount) + 50).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Submit Button */}
                <Button 
                  onClick={handleSubmit} 
                  className="w-full gap-2" 
                  size="lg"
                  disabled={processing || !amount || !bank || !accountNumber || !accountName || !ifsc}
                >
                  <CheckCircle2 className="h-5 w-5" />
                  {processing ? 'Processing...' : 'Submit Request'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>View your CMS transaction records</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center space-y-2">
                      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                      <p className="text-sm text-muted-foreground">Loading transactions...</p>
                    </div>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Banknote className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No Transactions Yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Your CMS transaction history will appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {transactions.map((txn) => (
                    <div key={txn.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          {txn.type === 'deposit' ? (
                            <ArrowDownToLine className="h-5 w-5 text-primary" />
                          ) : (
                            <ArrowUpFromLine className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold capitalize">{txn.type}</h4>
                          <p className="text-sm text-muted-foreground">{txn.bank}</p>
                          <p className="text-xs text-muted-foreground">{txn.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">₹{txn.amount.toLocaleString('en-IN')}</p>
                        <Badge
                          variant={
                            txn.status === 'success' ? 'default' : txn.status === 'failed' ? 'destructive' : 'secondary'
                          }
                        >
                          {txn.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">Ref: {txn.referenceNumber}</p>
                      </div>
                    </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RetailerDashboard>
  );
}
