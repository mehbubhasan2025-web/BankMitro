# Eko Sandbox Testing Log

**Tester:** [Your Name]  
**Date Started:** January 15, 2026  
**Environment:** Sandbox  
**Application URL:** https://a7oe12i1t4.preview.c24.airoapp.ai

---

## Test Configuration

### Environment Variables
- [ ] EKO_API_BASE_URL configured
- [ ] EKO_DEVELOPER_KEY configured
- [ ] EKO_SECRET_KEY configured
- [ ] EKO_INITIATOR_ID configured
- [ ] EKO_USER_CODE configured

### Test Accounts Created
- [ ] Super Admin account
- [ ] Admin account
- [ ] Distributor account
- [ ] Retailer account (for testing)

**Retailer Mobile:** _______________  
**Retailer Password:** _______________

---

## Part 1: AEPS Testing

### Test 1.1: AEPS Onboarding

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data Used:**
```
Shop Name: _______________
Shop Address: _______________
Pincode: _______________
PAN Number: _______________
Email: _______________
```

**Result:**
- [ ] Onboarding successful
- [ ] Success message displayed
- [ ] aepsActivated = true in database
- [ ] ekoUserCode stored in database

**Eko User Code:** _______________

**Issues/Notes:**
```


```

---

### Test 1.2: AEPS Daily Authentication

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Result:**
- [ ] Dialog appeared automatically
- [ ] Authentication successful
- [ ] Success message displayed
- [ ] aepsLastAuthDate updated to today

**Issues/Notes:**
```


```

---

### Test 1.3: AEPS Balance Enquiry

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN
```

**Result:**
- [ ] Transaction successful
- [ ] Balance displayed: ₹_______________
- [ ] Transaction saved in database
- [ ] Commission credited (if configured)

**Transaction ID:** _______________  
**Eko Reference:** _______________

**Issues/Notes:**
```


```

---

### Test 1.4: AEPS Cash Withdrawal

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN
Amount: 500
```

**Result:**
- [ ] Transaction successful
- [ ] Amount withdrawn: ₹_______________
- [ ] Balance displayed: ₹_______________
- [ ] Transaction saved in database
- [ ] Wallet debited (if configured)
- [ ] Commission credited

**Transaction ID:** _______________  
**Eko Reference:** _______________  
**Commission Amount:** ₹_______________

**Issues/Notes:**
```


```

---

### Test 1.5: AEPS Mini Statement

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN
```

**Result:**
- [ ] Transaction successful
- [ ] Mini statement displayed (5 transactions)
- [ ] Current balance shown: ₹_______________
- [ ] Transaction saved in database

**Transaction ID:** _______________  
**Eko Reference:** _______________

**Issues/Notes:**
```


```

---

### Test 1.6: AEPS Aadhaar Pay

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Aadhaar: 999999990019
Mobile: 9999999999
Bank: SBIN
Amount: 1000
```

**Result:**
- [ ] Payment successful
- [ ] Amount: ₹_______________
- [ ] Balance updated
- [ ] Transaction saved in database
- [ ] Commission credited

**Transaction ID:** _______________  
**Eko Reference:** _______________  
**Commission Amount:** ₹_______________

**Issues/Notes:**
```


```

---

## Part 2: DMT Testing

### Test 2.1: DMT Sender Registration

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Mobile: 9876543210
Name: Test Sender
Address: 123 Test Street
Pincode: 110001
DOB: 1990-01-01
```

**Result:**
- [ ] Sender registered successfully
- [ ] Sender ID generated
- [ ] Available limit displayed: ₹_______________

**Sender ID:** _______________  
**Available Limit:** ₹_______________

**Issues/Notes:**
```


```

---

### Test 2.2: DMT Add Beneficiary

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Name: Test Recipient
Mobile: 9999888877
Account: 1234567890
IFSC: SBIN0001234
Bank: State Bank of India
```

**Result:**
- [ ] Beneficiary added successfully
- [ ] Beneficiary ID generated
- [ ] Appears in beneficiary list

**Beneficiary ID:** _______________

**Issues/Notes:**
```


```

---

### Test 2.3: DMT IMPS Transfer

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Amount: 1000
Mode: IMPS
```

**Result:**
- [ ] Transfer successful
- [ ] Transaction ID generated
- [ ] Bank reference received
- [ ] Wallet debited
- [ ] Commission credited

**Transaction ID:** _______________  
**Bank Reference:** _______________  
**Commission Amount:** ₹_______________

**Issues/Notes:**
```


```

---

### Test 2.4: DMT NEFT Transfer

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Test Data:**
```
Amount: 5000
Mode: NEFT
```

**Result:**
- [ ] Transfer successful
- [ ] Transaction ID generated
- [ ] Bank reference received
- [ ] Wallet debited
- [ ] Commission credited

**Transaction ID:** _______________  
**Bank Reference:** _______________  
**Commission Amount:** ₹_______________

**Issues/Notes:**
```


```

---

### Test 2.5: DMT Transaction Status Check

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Transaction ID Checked:** _______________

**Result:**
- [ ] Status retrieved successfully
- [ ] Status displayed: _______________
- [ ] Bank reference shown
- [ ] Timestamp displayed

**Issues/Notes:**
```


```

---

## Part 3: Settlement Testing

### Test 3.1: Settlement Reports

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Date Range:** _______________ to _______________

**Result:**
- [ ] Report generated successfully
- [ ] All transactions listed
- [ ] Total transaction amount: ₹_______________
- [ ] Total commission: ₹_______________
- [ ] Net settlement: ₹_______________
- [ ] Report downloadable

**Issues/Notes:**
```


```

---

### Test 3.2: Transaction Reconciliation

**Date/Time:** _______________  
**Status:** [ ] Pass [ ] Fail [ ] Pending

**Result:**
- [ ] CSV upload successful
- [ ] Reconciliation completed
- [ ] Matched transactions: _______________
- [ ] Unmatched transactions: _______________
- [ ] Discrepancy report generated

**Issues/Notes:**
```


```

---

## Database Verification

### AEPS Activation Check

**Date/Time:** _______________

```sql
SELECT id, mobile, aepsActivated, ekoUserCode, aepsLastAuthDate
FROM users
WHERE mobile = 'your_test_mobile';
```

**Result:**
```
aepsActivated: _______________
ekoUserCode: _______________
aepsLastAuthDate: _______________
```

---

### Transaction Verification

**Date/Time:** _______________

```sql
SELECT COUNT(*) as total_transactions
FROM transactions
WHERE userId = your_user_id
  AND createdAt >= DATE_SUB(NOW(), INTERVAL 1 HOUR);
```

**Result:**
```
Total Transactions: _______________
```

---

### Commission Verification

**Date/Time:** _______________

```sql
SELECT SUM(amount) as total_commission
FROM wallet_transactions
WHERE userId = your_user_id
  AND type = 'credit'
  AND description LIKE '%Commission%';
```

**Result:**
```
Total Commission: ₹_______________
```

---

## Issues Encountered

### Issue 1
**Date/Time:** _______________  
**Test:** _______________  
**Description:**
```


```
**Resolution:**
```


```
**Status:** [ ] Resolved [ ] Pending [ ] Escalated

---

### Issue 2
**Date/Time:** _______________  
**Test:** _______________  
**Description:**
```


```
**Resolution:**
```


```
**Status:** [ ] Resolved [ ] Pending [ ] Escalated

---

### Issue 3
**Date/Time:** _______________  
**Test:** _______________  
**Description:**
```


```
**Resolution:**
```


```
**Status:** [ ] Resolved [ ] Pending [ ] Escalated

---

## Overall Test Summary

**Total Tests:** _______________  
**Passed:** _______________  
**Failed:** _______________  
**Pending:** _______________  
**Success Rate:** _______________%

### AEPS Summary
- Onboarding: [ ] Pass [ ] Fail
- Daily Auth: [ ] Pass [ ] Fail
- Balance Enquiry: [ ] Pass [ ] Fail
- Cash Withdrawal: [ ] Pass [ ] Fail
- Mini Statement: [ ] Pass [ ] Fail
- Aadhaar Pay: [ ] Pass [ ] Fail

### DMT Summary
- Sender Registration: [ ] Pass [ ] Fail
- Add Beneficiary: [ ] Pass [ ] Fail
- IMPS Transfer: [ ] Pass [ ] Fail
- NEFT Transfer: [ ] Pass [ ] Fail
- Status Check: [ ] Pass [ ] Fail

### Settlement Summary
- Reports: [ ] Pass [ ] Fail
- Reconciliation: [ ] Pass [ ] Fail

---

## Recommendations

### For Production
```
1. 
2. 
3. 
```

### For Improvements
```
1. 
2. 
3. 
```

---

## Sign-off

**Tester Name:** _______________  
**Signature:** _______________  
**Date:** _______________

**Reviewed By:** _______________  
**Signature:** _______________  
**Date:** _______________

**Approved By:** _______________  
**Signature:** _______________  
**Date:** _______________

---

**Document Version:** 1.0  
**Last Updated:** January 15, 2026
