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
import {
  Zap,
  Droplet,
  Flame,
  Wifi,
  CreditCard,
  CheckCircle2,
  Clock,
  Search,
  Building2,
  Tv,
  Phone,
  GraduationCap,
  Home,
  Car,
  Shield,
  Loader2,
} from 'lucide-react';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import { toast } from 'sonner';

interface BillCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  ekoCategory: string;
}

interface Biller {
  biller_id: string;
  biller_name: string;
  category: string;
  parameters: Array<{
    name: string;
    label: string;
    type: string;
    regex?: string;
    optional: boolean;
  }>;
}

interface BillDetails {
  bill_amount: number;
  due_date: string;
  customer_name: string;
  bill_number: string;
  bill_date: string;
}

interface Transaction {
  id: string;
  biller: string;
  category: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  date: string;
  billNumber: string;
}

// Complete list of BBPS categories supported by Eko API
const billCategories: BillCategory[] = [
  {
    id: 'electricity',
    name: 'Electricity',
    icon: <Zap className="h-6 w-6" />,
    description: 'Pay electricity bills',
    ekoCategory: 'Electricity',
  },
  {
    id: 'water',
    name: 'Water',
    icon: <Droplet className="h-6 w-6" />,
    description: 'Pay water bills',
    ekoCategory: 'Water',
  },
  {
    id: 'gas',
    name: 'Gas',
    icon: <Flame className="h-6 w-6" />,
    description: 'Pay piped gas bills',
    ekoCategory: 'Gas',
  },
  {
    id: 'lpg-gas',
    name: 'LPG Gas',
    icon: <Flame className="h-6 w-6" />,
    description: 'Book LPG cylinder',
    ekoCategory: 'LPG Gas',
  },
  {
    id: 'broadband',
    name: 'Broadband',
    icon: <Wifi className="h-6 w-6" />,
    description: 'Pay broadband/internet bills',
    ekoCategory: 'Broadband Postpaid',
  },
  {
    id: 'dth',
    name: 'DTH',
    icon: <Tv className="h-6 w-6" />,
    description: 'Recharge DTH services',
    ekoCategory: 'DTH',
  },
  {
    id: 'mobile-postpaid',
    name: 'Mobile Postpaid',
    icon: <Phone className="h-6 w-6" />,
    description: 'Pay mobile postpaid bills',
    ekoCategory: 'Mobile Postpaid',
  },
  {
    id: 'landline',
    name: 'Landline',
    icon: <Phone className="h-6 w-6" />,
    description: 'Pay landline bills',
    ekoCategory: 'Landline Postpaid',
  },
  {
    id: 'credit-card',
    name: 'Credit Card',
    icon: <CreditCard className="h-6 w-6" />,
    description: 'Pay credit card bills',
    ekoCategory: 'Credit Card',
  },
  {
    id: 'insurance',
    name: 'Insurance',
    icon: <Shield className="h-6 w-6" />,
    description: 'Pay insurance premiums',
    ekoCategory: 'Insurance',
  },
  {
    id: 'loan',
    name: 'Loan Repayment',
    icon: <Building2 className="h-6 w-6" />,
    description: 'Pay loan EMIs',
    ekoCategory: 'Loan Repayment',
  },
  {
    id: 'education',
    name: 'Education',
    icon: <GraduationCap className="h-6 w-6" />,
    description: 'Pay education fees',
    ekoCategory: 'Education Fees',
  },
  {
    id: 'housing-society',
    name: 'Housing Society',
    icon: <Home className="h-6 w-6" />,
    description: 'Pay society maintenance',
    ekoCategory: 'Housing Society',
  },
  {
    id: 'fastag',
    name: 'FASTag',
    icon: <Car className="h-6 w-6" />,
    description: 'Recharge FASTag',
    ekoCategory: 'FASTag',
  },
  {
    id: 'cable-tv',
    name: 'Cable TV',
    icon: <Tv className="h-6 w-6" />,
    description: 'Pay cable TV bills',
    ekoCategory: 'Cable TV',
  },
  {
    id: 'municipal-tax',
    name: 'Municipal Tax',
    icon: <Building2 className="h-6 w-6" />,
    description: 'Pay municipal taxes',
    ekoCategory: 'Municipal Taxes',
  },
  {
    id: 'subscription',
    name: 'Subscription',
    icon: <CreditCard className="h-6 w-6" />,
    description: 'Pay subscription fees',
    ekoCategory: 'Subscription',
  },
  {
    id: 'hospital',
    name: 'Hospital',
    icon: <Building2 className="h-6 w-6" />,
    description: 'Pay hospital bills',
    ekoCategory: 'Hospital',
  },
  {
    id: 'clubs-associations',
    name: 'Clubs & Associations',
    icon: <Building2 className="h-6 w-6" />,
    description: 'Pay club membership fees',
    ekoCategory: 'Clubs and Associations',
  },
];

export default function BBPSPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('electricity');
  const [billers, setBillers] = useState<Biller[]>([]);
  const [selectedBiller, setSelectedBiller] = useState<Biller | null>(null);
  const [loadingBillers, setLoadingBillers] = useState(false);
  const [loadingBill, setLoadingBill] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  
  const [customerParams, setCustomerParams] = useState<Record<string, string>>({});
  const [billDetails, setBillDetails] = useState<BillDetails | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  
  // Receipt
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  // Load billers when category changes
  useEffect(() => {
    if (selectedCategory) {
      loadBillers();
    }
  }, [selectedCategory]);

  // Load transactions on mount
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoadingTransactions(true);
    try {
      const response = await fetch('/api/wallet/transactions?type=bbps');
      const result = await response.json();
      if (result.success && result.data) {
        setTransactions(result.data);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoadingTransactions(false);
    }
  };

  const loadBillers = async () => {
    setLoadingBillers(true);
    try {
      const category = billCategories.find(c => c.id === selectedCategory);
      if (!category) return;

      const response = await fetch('/api/bbps/billers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: category.ekoCategory }),
      });

      const result = await response.json();
      if (result.success && result.data) {
        setBillers(result.data);
      } else {
        toast.error('Failed to load billers');
      }
    } catch (error) {
      console.error('Error loading billers:', error);
      toast.error('Failed to load billers');
    } finally {
      setLoadingBillers(false);
    }
  };

  const handleBillerSelect = (billerId: string) => {
    const biller = billers.find(b => b.biller_id === billerId);
    if (biller) {
      setSelectedBiller(biller);
      setCustomerParams({});
      setBillDetails(null);
      setPaymentAmount('');
    }
  };

  const handleFetchBill = async () => {
    if (!selectedBiller) return;

    // Validate required parameters
    const missingParams = selectedBiller.parameters
      .filter(p => !p.optional && !customerParams[p.name])
      .map(p => p.label);

    if (missingParams.length > 0) {
      toast.error(`Please fill: ${missingParams.join(', ')}`);
      return;
    }

    setLoadingBill(true);
    try {
      const response = await fetch('/api/bbps/fetch-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          biller_id: selectedBiller.biller_id,
          customer_params: customerParams,
        }),
      });

      const result = await response.json();
      if (result.success && result.data) {
        setBillDetails(result.data);
        setPaymentAmount(result.data.bill_amount.toString());
        toast.success('Bill fetched successfully');
      } else {
        toast.error(result.error || 'Failed to fetch bill');
      }
    } catch (error) {
      console.error('Error fetching bill:', error);
      toast.error('Failed to fetch bill');
    } finally {
      setLoadingBill(false);
    }
  };

  const handlePayBill = async () => {
    if (!selectedBiller || !paymentAmount) {
      toast.error('Please enter payment amount');
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Invalid amount');
      return;
    }

    setProcessingPayment(true);
    try {
      const response = await fetch('/api/bbps/pay-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          biller_id: selectedBiller.biller_id,
          customer_params: customerParams,
          amount: amount,
        }),
      });

      const result = await response.json();
      if (result.success) {
        toast.success('Payment successful!', {
          description: `Transaction ID: ${result.transactionId}`,
        });
        
        // Generate system transaction ID
        const systemTxnId = generateTransactionId();
        const apiTxnId = parseApiTransactionId(result) || result.transactionId;
        
        // Prepare receipt data
        const receiptItems = [
          { label: 'Biller Name', value: selectedBiller.biller_name },
          { label: 'Category', value: selectedCategory },
        ];
        
        // Add customer parameters to receipt
        Object.entries(customerParams).forEach(([key, value]) => {
          const param = selectedBiller.parameters.find(p => p.name === key);
          if (param) {
            receiptItems.push({ label: param.label, value: value });
          }
        });
        
        // Add bill details if available
        if (billDetails) {
          receiptItems.push(
            { label: 'Bill Number', value: billDetails.bill_number },
            { label: 'Customer Name', value: billDetails.customer_name },
            { label: 'Due Date', value: billDetails.due_date }
          );
        }
        
        setReceiptData({
          transactionId: systemTxnId,
          apiTransactionId: apiTxnId,
          transactionType: `BBPS - ${selectedCategory}`,
          amount: formatAmount(amount),
          status: 'success',
          timestamp: formatReceiptTimestamp(),
          items: receiptItems,
        });
        
        // Show receipt
        setShowReceipt(true);
        
        // Refresh transactions
        fetchTransactions();

        // Reset form
        setCustomerParams({});
        setBillDetails(null);
        setPaymentAmount('');
        setSelectedBiller(null);
      } else {
        toast.error(result.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error('Payment failed');
    } finally {
      setProcessingPayment(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      case 'pending':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      default:
        return null;
    }
  };

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">BBPS Bill Payments</h1>
          <p className="text-muted-foreground">Pay all your bills in one place</p>
        </div>

        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-6">
          {/* Category Tabs */}
          <TabsList className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-8 gap-2 h-auto bg-transparent">
            {billCategories.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="flex flex-col items-center gap-2 p-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {category.icon}
                <span className="text-xs text-center">{category.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Category Content */}
          {billCategories.map((category) => (
            <TabsContent key={category.id} value={category.id} className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      {category.icon}
                    </div>
                    <div>
                      <CardTitle>{category.name}</CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Biller Selection */}
                  <div className="space-y-2">
                    <Label>Select Biller</Label>
                    <Select
                      value={selectedBiller?.biller_id || ''}
                      onValueChange={handleBillerSelect}
                      disabled={loadingBillers}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={loadingBillers ? 'Loading billers...' : 'Choose your biller'} />
                      </SelectTrigger>
                      <SelectContent>
                        {billers.map((biller) => (
                          <SelectItem key={biller.biller_id} value={biller.biller_id}>
                            {biller.biller_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Customer Parameters */}
                  {selectedBiller && (
                    <div className="space-y-4">
                      <div className="border-t pt-4">
                        <h3 className="font-semibold mb-4">Enter Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedBiller.parameters.map((param) => (
                            <div key={param.name} className="space-y-2">
                              <Label>
                                {param.label}
                                {!param.optional && <span className="text-red-500 ml-1">*</span>}
                              </Label>
                              <Input
                                type={param.type === 'NUMERIC' ? 'number' : 'text'}
                                placeholder={`Enter ${param.label.toLowerCase()}`}
                                value={customerParams[param.name] || ''}
                                onChange={(e) =>
                                  setCustomerParams({ ...customerParams, [param.name]: e.target.value })
                                }
                                pattern={param.regex}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Fetch Bill Button */}
                      <Button
                        onClick={handleFetchBill}
                        disabled={loadingBill}
                        className="w-full"
                      >
                        {loadingBill ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Fetching Bill...
                          </>
                        ) : (
                          <>
                            <Search className="mr-2 h-4 w-4" />
                            Fetch Bill
                          </>
                        )}
                      </Button>

                      {/* Bill Details */}
                      {billDetails && (
                        <div className="border rounded-lg p-4 space-y-3 bg-muted/50">
                          <h3 className="font-semibold">Bill Details</h3>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-muted-foreground">Customer Name</p>
                              <p className="font-medium">{billDetails.customer_name}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Bill Number</p>
                              <p className="font-medium">{billDetails.bill_number}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Bill Date</p>
                              <p className="font-medium">{billDetails.bill_date}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Due Date</p>
                              <p className="font-medium">{billDetails.due_date}</p>
                            </div>
                            <div className="col-span-2">
                              <p className="text-muted-foreground">Bill Amount</p>
                              <p className="text-2xl font-bold text-primary">₹{billDetails.bill_amount.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Payment Amount */}
                      <div className="space-y-2">
                        <Label>Payment Amount</Label>
                        <Input
                          type="number"
                          placeholder="Enter amount to pay"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          min="1"
                          step="0.01"
                        />
                      </div>

                      {/* Pay Button */}
                      <Button
                        onClick={handlePayBill}
                        disabled={processingPayment || !paymentAmount}
                        className="w-full"
                        size="lg"
                      >
                        {processingPayment ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing Payment...
                          </>
                        ) : (
                          <>
                            Pay ₹{paymentAmount || '0'}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Your recent bill payments</CardDescription>
          </CardHeader>
          <CardContent>
            {loadingTransactions ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center space-y-2">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                  <p className="text-sm text-muted-foreground">Loading transactions...</p>
                </div>
              </div>
            ) : transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">No Transactions Yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Your bill payment history will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((txn) => (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${getStatusColor(txn.status)}`}>
                        {getStatusIcon(txn.status)}
                      </div>
                      <div>
                        <p className="font-medium">{txn.biller}</p>
                        <p className="text-sm text-muted-foreground">
                          {txn.category} • {txn.billNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">{txn.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">₹{txn.amount.toFixed(2)}</p>
                      <Badge variant={txn.status === 'success' ? 'default' : txn.status === 'failed' ? 'destructive' : 'secondary'}>
                        {txn.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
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
