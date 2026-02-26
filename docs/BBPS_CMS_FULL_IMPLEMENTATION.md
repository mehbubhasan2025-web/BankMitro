# BBPS & CMS Full Implementation with Eko API

## ✅ Completed

### 1. BBPS API Routes - Eko Integration

**File:** `src/server/api/bbps/pay-bill/POST.ts`

**Changes:**
- ✅ Switched from RechargeDaddy API to Eko API
- ✅ Added proper wallet balance checking
- ✅ Implemented wallet deduction before API call
- ✅ Added transaction logging to database
- ✅ Implemented automatic refund on failure
- ✅ Added proper error handling
- ✅ Integrated with commission system (ready for commission calculation)

**Key Features:**
- Validates biller_id, customer_params, and amount
- Checks wallet balance before processing
- Deducts amount from wallet
- Creates wallet transaction record
- Creates transaction record in database
- Calls Eko API for bill payment
- Updates transaction status based on Eko response
- Automatic refund on failure

### 2. CMS API Routes - Eko Integration

**Files:**
- `src/server/api/cms/deposit/POST.ts`
- `src/server/api/cms/withdrawal/POST.ts`

**Changes:**
- ✅ Added authentication middleware
- ✅ Implemented wallet balance checking
- ✅ Added wallet deduction (amount + ₹50 processing fee)
- ✅ Added transaction logging to database
- ✅ Implemented automatic refund on failure
- ✅ Enhanced validation (mobile, account, IFSC, amount limits)
- ✅ Added proper error handling

**Key Features:**
- Validates all input fields
- Minimum amount: ₹1,000
- Maximum amount: ₹2,00,000 per transaction
- Processing fee: ₹50
- Checks wallet balance before processing
- Deducts amount + fee from wallet
- Creates wallet transaction record
- Creates transaction record in database
- Calls Eko API for deposit/withdrawal
- Updates transaction status based on Eko response
- Automatic refund on failure

---

## 🚧 Pending Implementation

### 3. Comprehensive Electricity Billers List

**Status:** ❌ Not Started

**Task:** Add all major electricity providers across India (state-wise)

**Approach:**
- Eko API provides billers dynamically via `/bbps/billers?category=Electricity`
- Frontend already calls this API
- No hardcoding needed - billers are fetched from Eko

**What to do:**
- Test biller fetching with Eko API
- Verify all major electricity providers are available
- Add state-wise filtering if needed

**Major Electricity Providers (for reference):**
- **Delhi:** BSES Rajdhani, BSES Yamuna, TATA Power Delhi
- **Mumbai:** BEST, Adani Electricity, TATA Power Mumbai
- **Maharashtra:** MSEDCL
- **Gujarat:** Torrent Power, DGVCL, UGVCL, MGVCL, PGVCL
- **Rajasthan:** Jaipur Vidyut Vitran Nigam, Ajmer Vidyut Vitran Nigam, Jodhpur Vidyut Vitran Nigam
- **Uttar Pradesh:** UPPCL
- **Karnataka:** BESCOM, MESCOM, HESCOM, GESCOM, CESC
- **Tamil Nadu:** TNEB
- **Andhra Pradesh:** APSPDCL, APEPDCL
- **Telangana:** TSSPDCL, TSNPDCL
- **West Bengal:** CESC Kolkata, WBSEDCL
- **Kerala:** KSEB
- **Punjab:** PSPCL
- **Haryana:** DHBVN, UHBVN
- **Madhya Pradesh:** MPCZ
- **Chhattisgarh:** CSPDCL
- **Jharkhand:** JBVNL
- **Odisha:** CESU, NESCO, WESCO, SOUTHCO
- **Assam:** APDCL
- **Bihar:** NBPDCL, SBPDCL

### 4. Comprehensive Gas Billers List

**Status:** ❌ Not Started

**Task:** Add all major gas providers (PNG, LPG) across India

**Approach:**
- Eko API provides billers dynamically via `/bbps/billers?category=Gas`
- Frontend already calls this API
- No hardcoding needed - billers are fetched from Eko

**What to do:**
- Test biller fetching with Eko API
- Verify all major gas providers are available

**Major Gas Providers (for reference):**

**PNG (Piped Natural Gas):**
- Indraprastha Gas Limited (IGL) - Delhi NCR
- Mahanagar Gas Limited (MGL) - Mumbai
- Gujarat Gas Limited - Gujarat
- Adani Gas - Multiple cities
- Sabarmati Gas - Ahmedabad
- Tripura Natural Gas - Tripura
- Assam Gas Company - Assam
- Green Gas Limited - Maharashtra

**LPG (Liquefied Petroleum Gas):**
- Indian Oil Corporation (IOCL)
- Bharat Petroleum Corporation Limited (BPCL)
- Hindustan Petroleum Corporation Limited (HPCL)

### 5. Update BBPS Frontend with Enhanced UI

**Status:** ❌ Not Started

**File:** `src/pages/bbps.tsx`

**Current Issues:**
- Using mock data for transactions
- Not fetching real transaction history from database
- Need to update API call parameters to match new backend

**Required Changes:**

1. **Update API Call Parameters:**
```tsx
// OLD
const response = await fetch('/api/bbps/pay-bill', {
  method: 'POST',
  body: JSON.stringify({
    billerId: selectedBiller.biller_id,
    customerParams: customerParams,
    amount: amount,
  }),
});

// NEW
const response = await fetch('/api/bbps/pay-bill', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    biller_id: selectedBiller.biller_id,
    customer_params: customerParams,
    amount: parseFloat(paymentAmount),
  }),
});
```

2. **Fetch Real Transaction History:**
```tsx
useEffect(() => {
  fetchTransactions();
}, []);

const fetchTransactions = async () => {
  try {
    const response = await fetch('/api/wallet/transactions?type=bbps');
    const result = await response.json();
    if (result.success) {
      setTransactions(result.data);
    }
  } catch (error) {
    console.error('Error fetching transactions:', error);
  }
};
```

3. **Add Loading States:**
- Show spinner while loading billers
- Show spinner while fetching bill
- Show spinner while processing payment
- Disable buttons during processing

4. **Improve Error Handling:**
- Show user-friendly error messages
- Handle network errors gracefully
- Show validation errors inline

5. **Add Success Feedback:**
- Show success toast on payment completion
- Display transaction ID and reference number
- Update wallet balance in UI
- Refresh transaction history

### 6. Update CMS Frontend with Enhanced UI

**Status:** ❌ Not Started

**File:** `src/pages/cms.tsx`

**Current Issues:**
- Using mock data for transactions
- Not calling real API endpoints
- Need to update form fields to match new backend

**Required Changes:**

1. **Update Form Fields:**
```tsx
// Add account_name field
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

// Update bank field to bank_name
<Select value={bankName} onValueChange={setBankName}>
  <SelectTrigger className="h-14">
    <SelectValue placeholder="Choose your bank" />
  </SelectTrigger>
  <SelectContent>
    {banks.map((bank) => (
      <SelectItem key={bank} value={bank}>
        {bank}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

2. **Implement API Calls:**
```tsx
const handleSubmit = async () => {
  // Validation
  if (!amount || parseFloat(amount) < 1000) {
    toast.error('Minimum amount is ₹1,000');
    return;
  }
  // ... other validations

  setProcessing(true);
  try {
    const endpoint = serviceType === 'deposit' ? '/api/cms/deposit' : '/api/cms/withdrawal';
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_mobile: user.mobile, // Get from auth context
        account_number: accountNumber,
        ifsc: ifsc,
        amount: parseFloat(amount),
        bank_name: bankName,
        account_name: accountName,
      }),
    });

    const result = await response.json();
    if (result.success) {
      toast.success(`Cash ${serviceType} successful!`);
      // Reset form
      // Refresh transactions
      // Update wallet balance
    } else {
      toast.error(result.error || `Cash ${serviceType} failed`);
    }
  } catch (error) {
    toast.error('Network error');
  } finally {
    setProcessing(false);
  }
};
```

3. **Fetch Real Transaction History:**
```tsx
useEffect(() => {
  fetchTransactions();
}, []);

const fetchTransactions = async () => {
  try {
    const response = await fetch('/api/wallet/transactions?type=cms');
    const result = await response.json();
    if (result.success) {
      setTransactions(result.data);
    }
  } catch (error) {
    console.error('Error fetching transactions:', error);
  }
};
```

4. **Add Processing Fee Display:**
```tsx
{amount && (
  <Card className="bg-muted">
    <CardContent className="pt-4">
      <div className="space-y-2">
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
```

### 7. Add Transaction Logging to Database

**Status:** ✅ Already Implemented

Both BBPS and CMS API routes now log transactions to the database:
- Transaction record in `transactions` table
- Wallet transaction record in `walletTransactions` table
- Proper status tracking (pending, success, failed)
- External reference from Eko API

### 8. Add Commission Calculation for BBPS and CMS

**Status:** ❌ Not Started

**Task:** Integrate commission system for BBPS and CMS transactions

**Approach:**
1. Use existing commission calculation API: `/api/commission/calculate`
2. Call after successful transaction
3. Credit commission to user's wallet
4. Create commission ledger entry

**Implementation:**

Add to BBPS and CMS API routes after successful transaction:

```typescript
// After successful transaction
if (status === 'success') {
  // Calculate commission
  try {
    const commissionResponse = await fetch('http://localhost:3000/api/commission/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        serviceType: 'bbps', // or 'cms'
        amount,
      }),
    });

    const commissionResult = await commissionResponse.json();
    if (commissionResult.success && commissionResult.commission > 0) {
      // Credit commission to wallet
      const newBalance = parseFloat(user.walletBalance) + commissionResult.commission;
      await db
        .update(users)
        .set({ walletBalance: newBalance.toFixed(2) })
        .where(eq(users.id, userId));

      // Create commission wallet transaction
      await db.insert(walletTransactions).values({
        userId,
        type: 'credit',
        amount: commissionResult.commission.toFixed(2),
        balanceBefore: user.walletBalance,
        balanceAfter: newBalance.toFixed(2),
        description: `Commission for ${serviceType} transaction`,
        transactionId: insertId,
      });

      // Update transaction with commission
      await db
        .update(transactions)
        .set({ commission: commissionResult.commission.toFixed(2) })
        .where(eq(transactions.id, insertId));
    }
  } catch (error) {
    console.error('Commission calculation error:', error);
    // Don't fail transaction if commission fails
  }
}
```

### 9. Create Comprehensive Documentation

**Status:** 🚧 In Progress (this document)

**Required Documentation:**

1. **Eko API Integration Guide** ✅ (this document)
2. **BBPS Service Guide** (user-facing)
3. **CMS Service Guide** (user-facing)
4. **API Endpoint Documentation** (developer-facing)
5. **Testing Guide** (QA team)

---

## 📚 Eko API Documentation Reference

### BBPS Endpoints

**1. Get Billers**
```
GET /bbps/billers?category={category}&state={state}
```

**Categories:**
- Electricity
- Water
- Gas
- Broadband
- DTH
- Mobile Postpaid
- Landline
- Credit Card
- Insurance
- Loan Repayment
- Education
- Housing Society
- FASTag
- Cable TV
- Municipal Tax

**Response:**
```json
{
  "response_status_id": 0,
  "data": [
    {
      "biller_id": "TATA001",
      "biller_name": "TATA Power Delhi",
      "category": "Electricity",
      "parameters": [
        {
          "name": "consumer_number",
          "label": "Consumer Number",
          "type": "ALPHANUMERIC",
          "regex": "^[A-Z0-9]{10,15}$",
          "optional": false
        }
      ]
    }
  ]
}
```

**2. Fetch Bill**
```
POST /bbps/billers/{biller_id}/fetch
```

**Request:**
```json
{
  "initiator_id": "YOUR_INITIATOR_ID",
  "customer_params": {
    "consumer_number": "1234567890"
  }
}
```

**Response:**
```json
{
  "response_status_id": 0,
  "data": {
    "bill_amount": 2500.00,
    "due_date": "2026-02-15",
    "customer_name": "John Doe",
    "bill_number": "BILL123456",
    "bill_date": "2026-01-15"
  }
}
```

**3. Pay Bill**
```
POST /bbps/billers/{biller_id}/pay
```

**Request:**
```json
{
  "initiator_id": "YOUR_INITIATOR_ID",
  "customer_params": {
    "consumer_number": "1234567890"
  },
  "amount": 2500.00,
  "client_ref_id": "UNIQUE_REF_ID"
}
```

**Response:**
```json
{
  "response_status_id": 0,
  "data": {
    "tid": "EKO123456789",
    "amount": 2500.00,
    "txn_status": 0,
    "message": "Bill payment successful",
    "operator_ref": "OP987654321"
  }
}
```

### CMS Endpoints

**1. Cash Deposit**
```
POST /cms/deposit
```

**Request:**
```json
{
  "initiator_id": "YOUR_INITIATOR_ID",
  "customer_mobile": "9876543210",
  "account_number": "1234567890",
  "ifsc": "SBIN0001234",
  "amount": 50000.00,
  "bank_code": "SBIN",
  "client_ref_id": "UNIQUE_REF_ID"
}
```

**Response:**
```json
{
  "response_status_id": 0,
  "data": {
    "tid": "EKO123456789",
    "amount": 50000.00,
    "fee": 50.00,
    "txn_status": 0,
    "bank_ref": "BANK987654321",
    "message": "Cash deposit successful"
  }
}
```

**2. Cash Withdrawal**
```
POST /cms/withdrawal
```

**Request:** Same as deposit

**Response:** Same as deposit

### Transaction Status Codes

- `txn_status: 0` = Success
- `txn_status: 1` = Pending
- `txn_status: 2` = Failed

### Response Status Codes

- `response_status_id: 0` = Success
- `response_status_id: 1` = Failure
- `response_status_id: -1` = Error

---

## 🧪 Testing Checklist

### BBPS Testing

**Prerequisites:**
- [ ] Eko API credentials configured
- [ ] User has sufficient wallet balance
- [ ] User is authenticated

**Test Cases:**

1. **Fetch Billers**
   - [ ] Select Electricity category
   - [ ] Verify billers load
   - [ ] Select a biller
   - [ ] Verify biller parameters display

2. **Fetch Bill**
   - [ ] Enter valid consumer number
   - [ ] Click "Fetch Bill"
   - [ ] Verify bill details display
   - [ ] Verify amount is correct

3. **Pay Bill - Success**
   - [ ] Enter payment amount
   - [ ] Click "Pay"
   - [ ] Verify wallet balance deducted
   - [ ] Verify transaction created
   - [ ] Verify success message
   - [ ] Verify transaction appears in history

4. **Pay Bill - Insufficient Balance**
   - [ ] Enter amount > wallet balance
   - [ ] Click "Pay"
   - [ ] Verify error message
   - [ ] Verify wallet balance unchanged

5. **Pay Bill - API Failure**
   - [ ] Simulate API failure
   - [ ] Verify wallet refunded
   - [ ] Verify transaction marked as failed
   - [ ] Verify error message

### CMS Testing

**Prerequisites:**
- [ ] Eko API credentials configured
- [ ] User has sufficient wallet balance
- [ ] User is authenticated

**Test Cases:**

1. **Cash Deposit - Success**
   - [ ] Select "Cash Deposit"
   - [ ] Enter amount (₹1,000 - ₹2,00,000)
   - [ ] Select bank
   - [ ] Enter account details
   - [ ] Enter IFSC code
   - [ ] Enter account holder name
   - [ ] Click "Submit Request"
   - [ ] Verify wallet balance deducted (amount + ₹50)
   - [ ] Verify transaction created
   - [ ] Verify success message

2. **Cash Withdrawal - Success**
   - [ ] Select "Cash Withdrawal"
   - [ ] Follow same steps as deposit
   - [ ] Verify success

3. **Validation Tests**
   - [ ] Test amount < ₹1,000 (should fail)
   - [ ] Test amount > ₹2,00,000 (should fail)
   - [ ] Test invalid mobile number (should fail)
   - [ ] Test invalid account number (should fail)
   - [ ] Test invalid IFSC code (should fail)

4. **Insufficient Balance**
   - [ ] Enter amount > wallet balance
   - [ ] Verify error message
   - [ ] Verify wallet balance unchanged

5. **API Failure**
   - [ ] Simulate API failure
   - [ ] Verify wallet refunded
   - [ ] Verify transaction marked as failed

---

## 🚀 Deployment Checklist

### Before Going Live

1. **Eko API Configuration**
   - [ ] Production credentials configured
   - [ ] IP whitelisting completed
   - [ ] Test all endpoints in production

2. **Database**
   - [ ] All migrations applied
   - [ ] Indexes created for performance
   - [ ] Backup strategy in place

3. **Testing**
   - [ ] All test cases passed
   - [ ] Load testing completed
   - [ ] Security audit completed

4. **Monitoring**
   - [ ] Error logging configured
   - [ ] Transaction monitoring setup
   - [ ] Alert system configured

5. **Documentation**
   - [ ] User guides created
   - [ ] API documentation updated
   - [ ] Support team trained

---

## 📝 Summary

### Completed ✅
- BBPS API routes with Eko integration
- CMS API routes with Eko integration
- Wallet balance management
- Transaction logging
- Automatic refund on failure
- Proper error handling

### Pending ❌
- Update BBPS frontend to use new API
- Update CMS frontend to use new API
- Add commission calculation
- Test with real Eko API
- Complete documentation

### Next Steps
1. Update BBPS frontend (`src/pages/bbps.tsx`)
2. Update CMS frontend (`src/pages/cms.tsx`)
3. Add commission calculation to API routes
4. Test with Eko sandbox/production API
5. Complete user-facing documentation

**Estimated Time:** 4-6 hours for remaining tasks

---

**Document Created:** January 24, 2026
**Last Updated:** January 24, 2026
**Status:** In Progress
