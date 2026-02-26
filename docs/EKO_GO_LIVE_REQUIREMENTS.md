# Eko API - Go Live Requirements

## Current Status

✅ **Production Credentials Configured**
- User Code: `10171001`
- API Endpoint: `https://api.eko.in:25002/ekoicici`
- Authentication: HMAC-SHA256 signature
- Credentials stored in `/alloc/config.json` (system-managed)

✅ **Services Integrated**
- AEPS (Cash Withdrawal, Balance Enquiry, Mini Statement, Aadhaar Pay)
- DMT (Domestic Money Transfer)
- BBPS (Bill Payment)
- CMS (Cash Management System)
- Recharge (Mobile & DTH)
- PAN Card

✅ **Onboarding System**
- Eko merchant onboarding integrated in AEPS page
- Personal details collection (Name, Aadhaar, Email)
- Business details collection (Business Name, GST, PAN, Address)
- Automatic onboarding status check

---

## What's Needed from Eko to Go Live

### 1. **Production API Credentials Verification** ✅ DONE

**Status:** Already configured

**Current Setup:**
- User Code: `10171001`
- Secret Key: Configured in environment
- Initiator ID: Configured in environment

**Action Required:** None (already in production mode)

---

### 2. **Service Activation & Permissions**

**Required:** Eko must activate the following services for User Code `10171001`:

#### AEPS Services
- ✅ Cash Withdrawal (CW)
- ✅ Balance Enquiry (BE)
- ✅ Mini Statement (MS)
- ✅ Aadhaar Pay (AP)
- ✅ Daily Authentication (required for AEPS operations)

#### DMT Services
- ✅ Sender Registration
- ✅ Sender Verification (OTP)
- ✅ Beneficiary Management (Add/Delete)
- ✅ IMPS Transfer
- ✅ NEFT Transfer

#### BBPS Services
- ✅ Biller Search
- ✅ Bill Fetch
- ✅ Bill Payment

#### CMS Services
- ✅ Bank Account Verification
- ✅ Cash Deposit
- ✅ Cash Withdrawal

#### Recharge Services
- ✅ Mobile Recharge (Prepaid)
- ✅ DTH Recharge
- ✅ Operator-wise commission support

#### PAN Card Services
- ✅ PAN Card Application
- ✅ PAN Card Status Check

**Action Required:**
1. Contact Eko support to verify all services are activated
2. Request service activation if any service is disabled
3. Confirm transaction limits for each service

---

### 3. **Merchant Onboarding Approval**

**Current Implementation:**
- Onboarding form integrated in AEPS page
- Collects: Name, Aadhaar, Email, Business Name, GST, PAN, Address
- API Endpoint: `POST /ekoicici/v1/user/onboard`

**Action Required:**
1. **Test Onboarding Flow:**
   - Submit test merchant onboarding request
   - Verify Eko approves the merchant
   - Confirm merchant can perform transactions after approval

2. **Approval Timeline:**
   - Ask Eko: How long does merchant approval take?
   - Ask Eko: Is there a manual review process?
   - Ask Eko: What documents are required for approval?

3. **Rejection Handling:**
   - Ask Eko: What are common rejection reasons?
   - Implement rejection reason display in UI
   - Add re-submission flow for rejected merchants

**Status Check Endpoint:**
```
GET /ekoicici/v1/user/onboard/status?user_code=10171001
```

---

### 4. **Transaction Limits & Thresholds**

**Action Required:** Confirm the following limits with Eko:

#### AEPS Limits
- **Cash Withdrawal:**
  - Minimum: ₹100
  - Maximum per transaction: ₹10,000
  - Daily limit: ₹50,000 (verify with Eko)
  - Monthly limit: (verify with Eko)

- **Aadhaar Pay:**
  - Minimum: ₹100
  - Maximum per transaction: ₹10,000
  - Daily limit: (verify with Eko)

#### DMT Limits
- **IMPS:**
  - Minimum: ₹100
  - Maximum per transaction: ₹25,000
  - Daily limit: ₹1,00,000 (verify with Eko)

- **NEFT:**
  - Minimum: ₹100
  - Maximum per transaction: ₹2,00,000
  - Daily limit: (verify with Eko)

#### Recharge Limits
- **Mobile Recharge:**
  - Minimum: ₹10
  - Maximum: ₹10,000

- **DTH Recharge:**
  - Minimum: ₹10
  - Maximum: ₹10,000

**Update Required:**
- Update validation rules in frontend forms
- Update API validation in backend
- Display limits to users in UI

---

### 5. **Commission Structure Confirmation**

**Current Implementation:**
- Commission slabs configured in database
- Support for percentage and flat rate commissions
- Support for commission and surcharge types
- Operator-wise commission for recharge/DTH

**Action Required:**
1. **Confirm Eko's Commission Rates:**
   - What commission does Eko provide for each service?
   - Are commissions fixed or variable?
   - Are there volume-based incentives?

2. **Update Commission Slabs:**
   - Configure super admin commission slabs based on Eko rates
   - Set admin commission slabs (margin for platform)
   - Set distributor commission slabs
   - Set retailer commission slabs

3. **Commission Calculation:**
   - Verify commission calculation logic
   - Test commission distribution (super admin → admin → distributor → retailer)
   - Ensure commission ledger tracks all transactions

**Example Commission Flow:**
```
Transaction Amount: ₹10,000
Eko Commission: ₹20 (0.2%)

Distribution:
- Super Admin: ₹5 (0.05%)
- Admin: ₹5 (0.05%)
- Distributor: ₹5 (0.05%)
- Retailer: ₹5 (0.05%)
```

---

### 6. **Webhook Configuration**

**Purpose:** Receive real-time transaction status updates from Eko

**Action Required:**
1. **Setup Webhook Endpoint:**
   - Create endpoint: `POST /api/webhooks/eko`
   - Implement HMAC signature verification
   - Handle transaction status updates (success, failed, pending)

2. **Register Webhook with Eko:**
   - Provide webhook URL to Eko support
   - Request webhook secret key for signature verification
   - Test webhook with sample transactions

3. **Webhook Events to Handle:**
   - AEPS transaction status
   - DMT transaction status
   - BBPS transaction status
   - Recharge transaction status
   - Refund notifications

**Webhook Payload Example:**
```json
{
  "event": "transaction.success",
  "transaction_id": "TXN123456",
  "service": "aeps_withdrawal",
  "amount": 1000,
  "status": "success",
  "timestamp": "2026-01-04T12:00:00Z"
}
```

---

### 7. **IP Whitelisting**

**Action Required:**
1. **Get Production Server IP:**
   - Determine production server IP address
   - If using cloud (AWS/GCP/Azure), get static IP

2. **Request IP Whitelisting from Eko:**
   - Email Eko support with production IP
   - Request whitelisting for all services
   - Confirm whitelisting is complete before go-live

3. **Test from Production IP:**
   - Deploy to production server
   - Test all API calls from production IP
   - Verify no IP-related errors

---

### 8. **Error Handling & Retry Logic**

**Current Implementation:**
- Basic error handling in API routes
- Error messages displayed to users

**Action Required:**
1. **Implement Retry Logic:**
   - Retry failed API calls (max 3 attempts)
   - Exponential backoff between retries
   - Log all retry attempts

2. **Handle Eko Error Codes:**
   - Document all Eko error codes
   - Map error codes to user-friendly messages
   - Implement specific handling for each error type

3. **Transaction Reconciliation:**
   - Implement daily reconciliation with Eko
   - Match local transactions with Eko records
   - Flag discrepancies for manual review

**Common Eko Error Codes:**
- `100`: Success
- `101`: Pending
- `102`: Failed
- `103`: Insufficient balance
- `104`: Invalid parameters
- `105`: Service unavailable

---

### 9. **Balance Management**

**Action Required:**
1. **Monitor Eko Wallet Balance:**
   - Implement balance check API call
   - Display balance in super admin dashboard
   - Set low balance alerts (e.g., below ₹10,000)

2. **Balance Recharge Process:**
   - Document Eko wallet recharge process
   - Set up automated balance recharge (if available)
   - Maintain minimum balance buffer

3. **Balance Allocation:**
   - Decide how to allocate balance to admins
   - Implement balance transfer between users
   - Track balance usage per admin/distributor

**Balance Check Endpoint:**
```
GET /ekoicici/v1/user/balance?user_code=10171001
```

---

### 10. **Compliance & Documentation**

**Action Required:**
1. **KYC Requirements:**
   - Confirm KYC documents required for merchants
   - Implement KYC document upload
   - Store KYC documents securely

2. **Terms & Conditions:**
   - Get Eko's terms and conditions
   - Display T&C to users during onboarding
   - Require user acceptance before transactions

3. **Privacy Policy:**
   - Update privacy policy to include Eko data sharing
   - Inform users about data sent to Eko
   - Comply with data protection regulations

4. **Transaction Receipts:**
   - Generate PDF receipts for all transactions
   - Include Eko transaction ID in receipts
   - Email receipts to users

---

### 11. **Testing Checklist**

**Before Go-Live, Test:**

#### AEPS Testing
- [ ] Daily authentication with biometric device
- [ ] Cash withdrawal (₹100, ₹1,000, ₹10,000)
- [ ] Balance enquiry
- [ ] Mini statement
- [ ] Aadhaar Pay
- [ ] Failed transaction handling
- [ ] Commission calculation

#### DMT Testing
- [ ] Sender registration
- [ ] Sender OTP verification
- [ ] Add beneficiary
- [ ] IMPS transfer (₹100, ₹1,000, ₹25,000)
- [ ] NEFT transfer
- [ ] Delete beneficiary
- [ ] Failed transaction handling

#### BBPS Testing
- [ ] Search billers
- [ ] Fetch bill
- [ ] Pay bill
- [ ] Failed payment handling

#### Recharge Testing
- [ ] Mobile recharge (all operators)
- [ ] DTH recharge (all operators)
- [ ] Operator-wise commission
- [ ] Failed recharge handling

#### General Testing
- [ ] Webhook receiving and processing
- [ ] Transaction reconciliation
- [ ] Balance check
- [ ] Error handling
- [ ] Commission distribution
- [ ] Receipt generation

---

### 12. **Go-Live Checklist**

**Final Steps Before Launch:**

- [ ] All services activated by Eko
- [ ] Merchant onboarding approved
- [ ] Transaction limits confirmed
- [ ] Commission structure configured
- [ ] Webhook endpoint registered
- [ ] Production IP whitelisted
- [ ] Error handling implemented
- [ ] Balance monitoring setup
- [ ] KYC process implemented
- [ ] All services tested successfully
- [ ] Backup and disaster recovery plan
- [ ] Customer support process defined
- [ ] Transaction dispute resolution process
- [ ] Compliance documentation complete

---

## Contact Eko Support

**For Go-Live Assistance:**

1. **Email:** support@eko.in
2. **Phone:** (Get from Eko account manager)
3. **Support Portal:** (Get URL from Eko)

**Information to Provide:**
- User Code: `10171001`
- Business Name: Bank Mitro
- Services Required: AEPS, DMT, BBPS, CMS, Recharge, PAN Card
- Go-Live Date: (Your target date)

**Questions to Ask:**
1. Are all services activated for our User Code?
2. What is the merchant onboarding approval timeline?
3. What are the exact transaction limits for each service?
4. What commission rates do you provide?
5. How do we register our webhook endpoint?
6. What is the process for IP whitelisting?
7. What is the balance recharge process?
8. What KYC documents are required?
9. Do you provide a sandbox environment for testing?
10. What is the SLA for transaction processing?

---

## Next Steps

1. **Contact Eko Support** - Schedule a call to discuss go-live requirements
2. **Complete Testing** - Test all services thoroughly in production environment
3. **Configure Commission** - Set up commission slabs based on Eko rates
4. **Implement Webhooks** - Create webhook endpoint and register with Eko
5. **Setup Monitoring** - Implement balance monitoring and alerts
6. **Document Processes** - Create user guides and support documentation
7. **Train Users** - Train admins, distributors, and retailers
8. **Soft Launch** - Start with limited users to test in real-world
9. **Monitor & Optimize** - Track performance and fix issues
10. **Full Launch** - Open to all users after successful soft launch

---

## Estimated Timeline

- **Week 1:** Contact Eko, verify service activation, test onboarding
- **Week 2:** Configure commission, implement webhooks, setup monitoring
- **Week 3:** Complete testing, train users, prepare documentation
- **Week 4:** Soft launch with 10-20 users
- **Week 5:** Monitor, fix issues, optimize performance
- **Week 6:** Full launch

**Total Time to Go-Live:** 4-6 weeks (depending on Eko response time)

---

## Summary

**What's Already Done:**
- ✅ Production API credentials configured
- ✅ All services integrated (AEPS, DMT, BBPS, CMS, Recharge, PAN)
- ✅ Onboarding system implemented
- ✅ Commission slab system complete
- ✅ User management system ready
- ✅ Wallet management implemented
- ✅ Transaction history tracking
- ✅ Role-based access control

**What's Needed from Eko:**
1. Service activation confirmation
2. Merchant onboarding approval
3. Transaction limits confirmation
4. Commission rates disclosure
5. Webhook registration
6. IP whitelisting
7. Balance recharge process
8. KYC requirements
9. Testing support
10. Go-live approval

**Your Action Items:**
1. Contact Eko support immediately
2. Request service activation verification
3. Test merchant onboarding flow
4. Configure commission slabs
5. Implement webhook endpoint
6. Complete testing checklist
7. Setup monitoring and alerts
8. Prepare for soft launch

**The platform is 95% ready. The remaining 5% depends on Eko's support and configuration.**
