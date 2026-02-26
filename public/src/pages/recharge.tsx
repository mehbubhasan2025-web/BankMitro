import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Smartphone,
  Tv,
  Zap,
  Clock,
  Star,
  Search,
  IndianRupee,
} from 'lucide-react';
import RetailerDashboard from '@/layouts/RetailerDashboard';
import { toast } from 'sonner';

interface Operator {
  id: string;
  name: string;
  type: 'prepaid' | 'postpaid' | 'dth';
  logo?: string;
}

interface Plan {
  id: string;
  amount: number;
  validity: string;
  data: string;
  description: string;
  popular?: boolean;
}

interface Transaction {
  id: string;
  mobile: string;
  operator: string;
  amount: number;
  status: 'success' | 'failed' | 'pending';
  date: string;
}

const mobileOperators: Operator[] = [
  { id: 'airtel', name: 'Airtel', type: 'prepaid' },
  { id: 'jio', name: 'Jio', type: 'prepaid' },
  { id: 'vi', name: 'Vi (Vodafone Idea)', type: 'prepaid' },
  { id: 'bsnl', name: 'BSNL', type: 'prepaid' },
  { id: 'airtel-post', name: 'Airtel Postpaid', type: 'postpaid' },
  { id: 'jio-post', name: 'Jio Postpaid', type: 'postpaid' },
  { id: 'vi-post', name: 'Vi Postpaid', type: 'postpaid' },
];

const dthOperators: Operator[] = [
  { id: 'tatasky', name: 'Tata Play', type: 'dth' },
  { id: 'airtel-dth', name: 'Airtel Digital TV', type: 'dth' },
  { id: 'dish', name: 'Dish TV', type: 'dth' },
  { id: 'd2h', name: 'D2H', type: 'dth' },
  { id: 'sun', name: 'Sun Direct', type: 'dth' },
];

const samplePlans: Plan[] = [
  { id: '1', amount: 239, validity: '28 days', data: '1.5GB/day', description: 'Unlimited calls + 100 SMS/day', popular: true },
  { id: '2', amount: 299, validity: '28 days', data: '2GB/day', description: 'Unlimited calls + 100 SMS/day', popular: true },
  { id: '3', amount: 479, validity: '56 days', data: '1.5GB/day', description: 'Unlimited calls + 100 SMS/day' },
  { id: '4', amount: 666, validity: '84 days', data: '1.5GB/day', description: 'Unlimited calls + 100 SMS/day' },
  { id: '5', amount: 719, validity: '84 days', data: '2GB/day', description: 'Unlimited calls + 100 SMS/day', popular: true },
  { id: '6', amount: 839, validity: '84 days', data: '2GB/day', description: 'Unlimited calls + Disney+ Hotstar' },
];

export default function RechargePage() {
  const [serviceType, setServiceType] = useState<'mobile' | 'dth'>('mobile');
  const [rechargeType, setRechargeType] = useState<'prepaid' | 'postpaid'>('prepaid');
  const [mobile, setMobile] = useState('');
  const [operator, setOperator] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [showPlans, setShowPlans] = useState(false);

  const [transactions] = useState<Transaction[]>([
    {
      id: 'TXN001',
      mobile: '9876543210',
      operator: 'Airtel',
      amount: 299,
      status: 'success',
      date: '2026-01-01 14:30',
    },
    {
      id: 'TXN002',
      mobile: '9876543211',
      operator: 'Jio',
      amount: 239,
      status: 'success',
      date: '2026-01-01 12:15',
    },
    {
      id: 'TXN003',
      mobile: '9876543212',
      operator: 'Vi',
      amount: 479,
      status: 'pending',
      date: '2026-01-01 10:00',
    },
  ]);

  const handleFetchPlans = () => {
    if (!mobile || mobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!operator) {
      toast.error('Please select an operator');
      return;
    }
    setShowPlans(true);
    toast.success('Plans loaded successfully!');
  };

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setAmount(plan.amount.toString());
    setShowPlans(false);
    toast.success(`Plan selected: ₹${plan.amount}`);
  };

  const handleRecharge = () => {
    if (!mobile || mobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!operator) {
      toast.error('Please select an operator');
      return;
    }
    if (!amount || parseFloat(amount) < 10) {
      toast.error('Minimum recharge amount is ₹10');
      return;
    }
    toast.success('Recharge initiated successfully!');
    setMobile('');
    setOperator('');
    setAmount('');
    setSelectedPlan(null);
  };

  const currentOperators = serviceType === 'mobile' 
    ? mobileOperators.filter(op => op.type === rechargeType)
    : dthOperators;

  return (
    <RetailerDashboard>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Recharge Services</h1>
          <p className="text-muted-foreground mt-1">Mobile & DTH recharge with instant processing</p>
        </div>

        {/* Service Type Selector */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant={serviceType === 'mobile' ? 'default' : 'outline'}
            onClick={() => {
              setServiceType('mobile');
              setOperator('');
              setShowPlans(false);
            }}
            className="h-20 flex-col gap-2"
          >
            <Smartphone className="h-6 w-6" />
            <span className="font-bold">Mobile Recharge</span>
          </Button>
          <Button
            variant={serviceType === 'dth' ? 'default' : 'outline'}
            onClick={() => {
              setServiceType('dth');
              setOperator('');
              setShowPlans(false);
            }}
            className="h-20 flex-col gap-2"
          >
            <Tv className="h-6 w-6" />
            <span className="font-bold">DTH Recharge</span>
          </Button>
        </div>

        <Tabs defaultValue="recharge" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="recharge" className="gap-2">
              <Zap className="h-4 w-4" />
              Recharge Now
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <Clock className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          {/* Recharge Tab */}
          <TabsContent value="recharge" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  {serviceType === 'mobile' ? 'Mobile Recharge' : 'DTH Recharge'}
                </CardTitle>
                <CardDescription>
                  {serviceType === 'mobile'
                    ? 'Recharge your mobile with instant confirmation'
                    : 'Recharge your DTH connection instantly'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Mobile Recharge Type */}
                {serviceType === 'mobile' && (
                  <div className="space-y-2">
                    <Label>Recharge Type</Label>
                    <RadioGroup
                      value={rechargeType}
                      onValueChange={(value: 'prepaid' | 'postpaid') => {
                        setRechargeType(value);
                        setOperator('');
                        setShowPlans(false);
                      }}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="prepaid" id="prepaid" />
                        <Label htmlFor="prepaid" className="cursor-pointer">Prepaid</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="postpaid" id="postpaid" />
                        <Label htmlFor="postpaid" className="cursor-pointer">Postpaid</Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {/* Mobile/DTH Number */}
                <div className="space-y-2">
                  <Label htmlFor="mobile">
                    {serviceType === 'mobile' ? 'Mobile Number' : 'Customer ID / Subscriber ID'} *
                  </Label>
                  <Input
                    id="mobile"
                    type="tel"
                    placeholder={serviceType === 'mobile' ? 'Enter 10-digit mobile' : 'Enter customer ID'}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    maxLength={serviceType === 'mobile' ? 10 : 20}
                    className="text-lg md:text-xl font-bold h-12 md:h-14"
                  />
                </div>

                {/* Operator Selection */}
                <div className="space-y-2">
                  <Label htmlFor="operator">Select Operator *</Label>
                  <Select value={operator} onValueChange={setOperator}>
                    <SelectTrigger className="h-12 md:h-14">
                      <SelectValue placeholder="Choose operator" />
                    </SelectTrigger>
                    <SelectContent>
                      {currentOperators.map((op) => (
                        <SelectItem key={op.id} value={op.id}>
                          {op.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Browse Plans Button (Prepaid only) */}
                {serviceType === 'mobile' && rechargeType === 'prepaid' && (
                  <Button
                    onClick={handleFetchPlans}
                    variant="outline"
                    className="w-full gap-2"
                  >
                    <Search className="h-4 w-4" />
                    Browse Plans
                  </Button>
                )}

                {/* Plans Display */}
                {showPlans && (
                  <Card className="border-primary">
                    <CardHeader>
                      <CardTitle className="text-lg">Available Plans</CardTitle>
                      <CardDescription>Select a plan or enter custom amount</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {samplePlans.map((plan) => (
                          <Card
                            key={plan.id}
                            className="cursor-pointer hover:border-primary transition-colors relative"
                            onClick={() => handleSelectPlan(plan)}
                          >
                            {plan.popular && (
                              <Badge className="absolute -top-2 -right-2 gap-1">
                                <Star className="h-3 w-3" />
                                Popular
                              </Badge>
                            )}
                            <CardContent className="pt-6">
                              <div className="text-center">
                                <p className="text-3xl font-bold text-primary">₹{plan.amount}</p>
                                <p className="text-sm text-muted-foreground mt-1">{plan.validity}</p>
                                <div className="mt-4 space-y-1 text-sm">
                                  <p className="font-semibold">{plan.data}</p>
                                  <p className="text-muted-foreground">{plan.description}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Amount Input */}
                <div className="space-y-2">
                  <Label htmlFor="amount">Recharge Amount *</Label>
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
                          setSelectedPlan(null);
                        }
                      }}
                      className="pl-12 text-lg md:text-2xl font-bold h-12 md:h-14"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Min: ₹10 | Max: ₹10,000
                  </p>
                </div>

                {/* Quick Amount Buttons */}
                <div className="space-y-2">
                  <Label>Quick Amounts</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[100, 200, 500, 1000].map((amt) => (
                      <Button
                        key={amt}
                        variant="outline"
                        onClick={() => {
                          setAmount(amt.toString());
                          setSelectedPlan(null);
                        }}
                        className="h-12"
                      >
                        ₹{amt}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Selected Plan Info */}
                {selectedPlan && (
                  <Card className="bg-primary/5 border-primary">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">Selected Plan</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedPlan.data} • {selectedPlan.validity}
                          </p>
                        </div>
                        <p className="text-2xl font-bold text-primary">₹{selectedPlan.amount}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Recharge Summary */}
                {amount && (
                  <Card className="bg-muted">
                    <CardContent className="pt-4">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Recharge Amount</span>
                          <span className="font-bold">₹{parseFloat(amount).toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Commission</span>
                          <span className="font-bold text-green-600">+₹{(parseFloat(amount) * 0.02).toFixed(2)}</span>
                        </div>
                        <div className="border-t pt-2 flex justify-between">
                          <span className="font-semibold">Total Deduction</span>
                          <span className="text-xl font-bold text-primary">
                            ₹{parseFloat(amount).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Recharge Button */}
                <Button onClick={handleRecharge} className="w-full gap-2" size="lg">
                  <Zap className="h-5 w-5" />
                  Recharge Now
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Recharges</CardTitle>
                <CardDescription>View your recharge transaction history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {transactions.map((txn) => (
                    <div key={txn.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Smartphone className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{txn.mobile}</h4>
                          <p className="text-sm text-muted-foreground">{txn.operator}</p>
                          <p className="text-xs text-muted-foreground">{txn.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">₹{txn.amount.toLocaleString('en-IN')}</p>
                        <Badge
                          variant={txn.status === 'success' ? 'default' : txn.status === 'failed' ? 'destructive' : 'secondary'}
                        >
                          {txn.status}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">ID: {txn.id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </RetailerDashboard>
  );
}
