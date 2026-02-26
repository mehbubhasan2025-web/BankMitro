# Commission Package System - Testing Guide

This guide provides step-by-step instructions to test the complete commission package system, including package creation, user assignment, and commission calculation.

## Overview

The commission package system allows Super Admins to:
1. Create reusable commission packages with predefined rates for all services
2. Assign packages to admins instead of configuring individual slabs
3. Automatically calculate commissions based on package settings

## Prerequisites

- Super Admin account access
- At least one admin account created
- Test wallet balance for transactions
- Access to recharge/DTH services

## Test Flow

### Phase 1: Create Commission Package

1. **Login as Super Admin**
   - Navigate to `/super-admin/login`
   - Use super admin credentials

2. **Navigate to Commission Packages**
   - Go to `/super-admin/commission-packages`
   - Click "Create Package" button

3. **Create Test Package**
   - **Package Name**: "Test Admin Package"
   - **Description**: "Testing package with operator-wise rates"
   - **User Role**: Select "Admin"
   - Click "Create Package"

4. **Configure Service Rates**
   
   **For AEPS Services:**
   - Click "Configure" on AEPS Withdrawal
   - Min Amount: 100
   - Max Amount: 50000
   - Type: Commission
   - Rate Type: Percentage
   - Rate Value: 0.5
   - Click "Save"
   
   **For Recharge (Operator-Wise):**
   - Click "Configure" on Recharge
   - Click "Add Operator Configuration"
   - Select Operator: "Airtel"
   - Min Amount: 10
   - Max Amount: 10000
   - Type: Commission
   - Rate Type: Percentage
   - Rate Value: 2.5
   - Click "Save"
   
   - Add another operator:
   - Select Operator: "Jio"
   - Min Amount: 10
   - Max Amount: 10000
   - Type: Commission
   - Rate Type: Percentage
   - Rate Value: 3.0
   - Click "Save"

5. **Verify Package Configuration**
   - Check that all configured services show "Configured" badge
   - Verify operator-specific rates are displayed correctly

### Phase 2: Assign Package to Admin

1. **Navigate to Admin Management**
   - Go to `/super-admin/admins`

2. **Edit Existing Admin**
   - Click "Edit" button on an admin row
   - Scroll to "Commission Package" dropdown
   - Select "Test Admin Package"
   - Click "Save Changes"

3. **Verify Assignment**
   - Check that admin's package is saved
   - Note the admin's email for testing

### Phase 3: Test Commission Calculation

#### Test 3A: Recharge with Operator-Specific Commission

1. **Login as Admin**
   - Logout from Super Admin
   - Login with the admin account that has the package assigned

2. **Check Initial Wallet Balance**
   - Note the current wallet balance
   - Example: ₹1000.00

3. **Perform Airtel Recharge**
   - Navigate to `/recharge`
   - Select "Prepaid Recharge"
   - Select Operator: "Airtel"
   - Enter Mobile: 9999999999 (test number)
   - Enter Amount: 100
   - Click "Proceed to Recharge"
   - Confirm transaction

4. **Expected Results:**
   - Transaction initiated successfully
   - Wallet debited: ₹100.00
   - New balance: ₹900.00
   - Transaction status: Pending

5. **Simulate Webhook Success**
   - In production, Eko will send webhook
   - For testing, you can manually trigger webhook or wait for Eko response
   - Expected commission: 100 × 2.5% = ₹2.50

6. **Verify Commission Credit**
   - Navigate to `/wallet` or `/transactions`
   - Check for commission credit transaction
   - Amount: ₹2.50
   - Description: "Commission for recharge transaction #[ID]"
   - Final balance: ₹902.50

#### Test 3B: Different Operator (Jio)

1. **Perform Jio Recharge**
   - Navigate to `/recharge`
   - Select Operator: "Jio"
   - Enter Amount: 200
   - Complete transaction

2. **Expected Commission:**
   - Amount: 200 × 3.0% = ₹6.00
   - Should be higher than Airtel due to different package rate

#### Test 3C: AEPS Transaction

1. **Perform AEPS Withdrawal**
   - Navigate to `/aeps`
   - Select "Cash Withdrawal"
   - Enter Amount: 500
   - Complete biometric authentication
   - Submit transaction

2. **Expected Commission:**
   - Amount: 500 × 0.5% = ₹2.50
   - Verify commission is credited after success

### Phase 4: Verify Fallback to Slabs

1. **Create Admin Without Package**
   - As Super Admin, create a new admin
   - Do NOT assign a commission package
   - Leave "Commission Package" as "No Package"

2. **Create Commission Slab**
   - Navigate to `/super-admin/commission-slabs`
   - Create slab for "Admin" role, "Recharge" service
   - Set generic rates (no operator specified)

3. **Test Transaction**
   - Login as the new admin (without package)
   - Perform a recharge transaction
   - Verify commission is calculated from slab, not package

### Phase 5: Package Priority Testing

1. **Admin with Both Package and Slabs**
   - Assign package to an admin
   - Ensure commission slabs also exist for same service
   - Perform transaction
   - **Expected**: Package rates take priority over slabs

2. **Verify in Logs**
   - Check server logs for commission calculation
   - Should see: `[Commission] Using package operator config`
   - Not: `[Commission] No package config, checking commission slabs`

## Verification Checklist

### Package Creation
- [ ] Package created successfully
- [ ] Service configurations saved
- [ ] Operator-specific rates stored correctly
- [ ] Package appears in list with correct details

### Package Assignment
- [ ] Package dropdown shows available packages
- [ ] Package assigned to admin successfully
- [ ] Assignment persists after page reload
- [ ] Can change package assignment
- [ ] Can remove package (set to "No Package")

### Commission Calculation
- [ ] Operator-specific commission calculated correctly
- [ ] Different operators get different rates
- [ ] Generic service commission works (AEPS, DMT, etc.)
- [ ] Commission credited to wallet after success
- [ ] Wallet transaction created with correct description
- [ ] Falls back to slabs when no package assigned
- [ ] Package takes priority over slabs when both exist

### Edge Cases
- [ ] Transaction outside amount range (no commission)
- [ ] Service not configured in package (falls back to slab)
- [ ] Invalid package ID (falls back to slab)
- [ ] Package deleted but still assigned (graceful handling)

## Database Verification

You can verify the data directly in the database:

```sql
-- Check package configuration
SELECT id, packageName, userRole, configuration 
FROM commission_packages 
WHERE packageName = 'Test Admin Package';

-- Check admin package assignment
SELECT id, email, fullName, role, commissionPackageId 
FROM users 
WHERE role = 'admin' AND commissionPackageId IS NOT NULL;

-- Check commission transactions
SELECT * FROM wallet_transactions 
WHERE description LIKE '%Commission%' 
ORDER BY createdAt DESC 
LIMIT 10;
```

## Troubleshooting

### Commission Not Credited

1. **Check webhook logs:**
   ```
   [Commission] Processing commission for transaction: TXN123
   [Commission] Looking for commission: { service, operator, amount, userRole, packageId }
   ```

2. **Verify package configuration:**
   - Check that service is configured in package
   - Verify amount is within min/max range
   - Ensure operator matches (for recharge/DTH)

3. **Check transaction status:**
   - Commission only credited on "success" status
   - Pending transactions don't get commission yet

### Wrong Commission Amount

1. **Verify package rates:**
   - Check configuration in database
   - Ensure correct rate type (percentage vs flat)
   - Verify operator-specific vs generic rates

2. **Check calculation logs:**
   ```
   [Commission] Calculated commission: 2.50
   [Commission] ✅ Commission credited: { amount, balanceBefore, balanceAfter }
   ```

### Package Not Appearing

1. **Check user role match:**
   - Package userRole must match admin's role
   - "Admin" packages only show for admin users

2. **Verify package is active:**
   - Check `isActive` field in database
   - Inactive packages don't appear in dropdown

## Success Criteria

✅ **All tests pass when:**
1. Packages can be created with multiple service configurations
2. Operator-specific rates work for recharge/DTH
3. Generic rates work for other services
4. Packages can be assigned to admins
5. Commission calculated correctly based on package
6. Falls back to slabs when no package assigned
7. Package takes priority over slabs
8. Wallet transactions created with correct amounts
9. All edge cases handled gracefully

## Next Steps

After successful testing:
1. Create production commission packages
2. Assign packages to all admins
3. Monitor commission calculations in production
4. Adjust rates as needed
5. Create packages for other roles (distributor, retailer)

## Support

For issues or questions:
- Check server logs for detailed commission processing
- Review webhook logs for transaction status updates
- Verify database records for package configuration
- Test with small amounts first before production use
