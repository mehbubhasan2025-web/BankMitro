# My Commission Feature - User Guide

**Last Updated**: January 29, 2026  
**Status**: ✅ Implemented  
**Available For**: Admin, Distributor, Retailer

---

## Overview

The **My Commission** feature allows users (Admin, Distributor, Retailer) to view the commission rates configured by their upline for all services and operators.

### Key Features

✅ **View Commission Rates**: See all commission rates set by upline  
✅ **Service-wise Filtering**: Filter by service type (AEPS, DMT, BBPS, etc.)  
✅ **Operator-wise Rates**: View operator-specific commission rates  
✅ **Amount Range Slabs**: See commission rates for different amount ranges  
✅ **Commission Type**: Distinguish between commission and surcharge  
✅ **Active Status**: Only active rates are displayed  
✅ **Summary Statistics**: View total services, active rates, and operator-specific rates

---

## Access

### Navigation

**Admin Dashboard**:
- Left Sidebar → **My Commission** (Percent icon)
- URL: `/my-commission`

**Distributor Dashboard**:
- Left Sidebar → **My Commission** (Percent icon)
- URL: `/my-commission`

**Retailer Dashboard**:
- Left Sidebar → **My Commission** (Percent icon)
- URL: `/my-commission`

---

## Page Layout

### Header Section

- **Title**: "My Commission Rates" with Percent icon
- **Description**: "View commission rates set by your upline for all services"
- **Role Badge**: Displays current user role (Admin/Distributor/Retailer)

### Info Alert

**Commission Information**:
- Explains that rates are configured by upline
- Notes that commission is automatically credited after successful transactions

### Service Type Tabs

**Available Tabs**:
1. **All** - Shows all commission rates
2. **AEPS - Cash Withdrawal**
3. **AEPS - Balance Enquiry**
4. **AEPS - Mini Statement**
5. **AEPS - Aadhaar Pay**
6. **DMT**
7. **BBPS**
8. **CMS**
9. **Mobile Recharge**
10. **DTH Recharge**
11. **PAN Card**

### Commission Table

**Columns**:
- **Service**: Service type name
- **Operator**: Operator name (if operator-specific) or "All"
- **Type**: Commission or Surcharge badge
- **Amount Range**: Min - Max amount (e.g., ₹0 - ₹10,000)
- **Rate**: Commission rate (percentage or flat amount)
- **Status**: Active/Inactive badge

### Summary Cards (Bottom)

**Three Cards**:
1. **Total Services**: Number of services with commission configured
2. **Active Rates**: Number of currently active commission rates
3. **Operator Specific**: Number of operator-wise commission rates

---

## Commission Rate Types

### Commission

**Definition**: Amount earned by the user on successful transactions

**Example**:
- Service: AEPS Cash Withdrawal
- Amount Range: ₹500 - ₹5,000
- Rate: 0.40% (percentage)
- Transaction Amount: ₹2,000
- **Commission Earned**: ₹8 (₹2,000 × 0.40%)

### Surcharge

**Definition**: Additional charge added to customer's transaction amount

**Example**:
- Service: DMT
- Amount Range: ₹1,000 - ₹25,000
- Rate: ₹5 (flat)
- Transaction Amount: ₹10,000
- **Surcharge Added**: ₹5 (flat amount)

---

## Rate Types

### Percentage Rate

**Format**: `X.XX%`

**Examples**:
- `0.40%` - 0.40% of transaction amount
- `2.50%` - 2.50% of transaction amount
- `1.00%` - 1.00% of transaction amount

**Calculation**:
```
Commission = Transaction Amount × (Rate / 100)
```

### Flat Rate

**Format**: `₹X.XX`

**Examples**:
- `₹5` - Fixed ₹5 per transaction
- `₹10` - Fixed ₹10 per transaction
- `₹2.50` - Fixed ₹2.50 per transaction

**Calculation**:
```
Commission = Fixed Rate (regardless of transaction amount)
```

---

## Operator-Specific Rates

### Mobile Recharge Operators

- **Airtel**
- **Jio**
- **Vi (Vodafone Idea)**
- **BSNL**
- **MTNL**

### DTH Operators

- **Tata Play (Tata Sky)**
- **Airtel Digital TV**
- **Dish TV**
- **D2H**
- **Sun Direct**

### How It Works

**Scenario 1: Operator-Specific Rate**
- Service: Mobile Recharge
- Operator: Airtel
- Rate: 2.00%
- **Result**: 2.00% commission on Airtel recharges only

**Scenario 2: All Operators**
- Service: Mobile Recharge
- Operator: All
- Rate: 1.50%
- **Result**: 1.50% commission on all mobile recharges (Airtel, Jio, Vi, etc.)

**Priority**: Operator-specific rates take precedence over "All" rates

---

## Amount Range Slabs

### How Slabs Work

**Example Configuration**:

| Service | Amount Range | Rate |
|---------|-------------|------|
| AEPS Withdrawal | ₹100 - ₹1,000 | 0.50% |
| AEPS Withdrawal | ₹1,001 - ₹5,000 | 0.40% |
| AEPS Withdrawal | ₹5,001 - ₹10,000 | 0.30% |

**Transaction Examples**:

1. **Transaction: ₹500**
   - Falls in: ₹100 - ₹1,000 slab
   - Rate: 0.50%
   - Commission: ₹2.50

2. **Transaction: ₹3,000**
   - Falls in: ₹1,001 - ₹5,000 slab
   - Rate: 0.40%
   - Commission: ₹12

3. **Transaction: ₹8,000**
   - Falls in: ₹5,001 - ₹10,000 slab
   - Rate: 0.30%
   - Commission: ₹24

---

## Empty State Messages

### No Commission Rates Configured

**Message**:
```
No commission rates configured
Please contact your upline to set up commission rates for your account
```

**What to Do**:
1. Contact your upline (Admin or Distributor)
2. Request them to configure commission rates
3. They can set rates in their Commission Management page

### No Rates for Specific Service

**Message**:
```
No commission rates configured for [Service Name]
Please contact your upline to set up commission rates
```

**What to Do**:
1. Contact your upline
2. Request commission rates for specific service
3. They can add service-specific rates

---

## API Endpoint

### GET /api/my-commission

**Authentication**: Required (Bearer token)

**Request Headers**:
```
Authorization: Bearer <token>
```

**Response (Success)**:
```json
{
  "success": true,
  "slabs": [
    {
      "id": 1,
      "serviceType": "aeps_withdrawal",
      "userRole": "retailer",
      "operator": null,
      "type": "commission",
      "minAmount": "100.00",
      "maxAmount": "10000.00",
      "rateType": "percentage",
      "rateValue": "0.40",
      "isActive": true,
      "createdAt": "2026-01-29T10:00:00.000Z"
    }
  ],
  "userInfo": {
    "role": "retailer",
    "name": "John Doe",
    "mobile": "9876543210",
    "userId": "BMR20261"
  }
}
```

**Response (No Rates)**:
```json
{
  "success": true,
  "slabs": [],
  "userInfo": {
    "role": "retailer",
    "name": "John Doe",
    "mobile": "9876543210",
    "userId": "BMR20261"
  }
}
```

**Response (Error)**:
```json
{
  "success": false,
  "error": "Unauthorized"
}
```

---

## User Roles & Permissions

### Admin

**Can View**:
- Commission rates set by Super Admin for Admin role
- All services and operators
- Amount-wise slabs

**Cannot**:
- Edit or delete rates (only upline can modify)
- View other users' commission rates

### Distributor

**Can View**:
- Commission rates set by Admin for Distributor role
- All services and operators
- Amount-wise slabs

**Cannot**:
- Edit or delete rates (only upline can modify)
- View other users' commission rates

### Retailer

**Can View**:
- Commission rates set by Distributor or Admin for Retailer role
- All services and operators
- Amount-wise slabs

**Cannot**:
- Edit or delete rates (only upline can modify)
- View other users' commission rates

---

## Commission Crediting

### Automatic Crediting

**When**: After successful transaction completion

**Process**:
1. User performs transaction (AEPS, DMT, BBPS, etc.)
2. Transaction succeeds
3. System calculates commission based on configured rates
4. Commission amount is credited to user's wallet
5. Commission ledger entry is created
6. User receives notification (if enabled)

### Commission Calculation Logic

**Step 1**: Identify service type and transaction amount

**Step 2**: Find matching commission slab:
- Match service type
- Match user role
- Match operator (if operator-specific)
- Check if amount falls in slab range
- Verify slab is active

**Step 3**: Calculate commission:
- **Percentage**: `Amount × (Rate / 100)`
- **Flat**: `Fixed Rate`

**Step 4**: Credit to wallet:
- Update wallet balance
- Create wallet transaction entry
- Create commission ledger entry
- Update transaction record with commission amount

---

## Frequently Asked Questions

### Q1: Why don't I see any commission rates?

**Answer**: Your upline has not configured commission rates for your account yet. Contact your Admin or Distributor to set up rates.

---

### Q2: Can I edit my commission rates?

**Answer**: No, only your upline (Admin or Distributor) can configure commission rates. You can only view the rates set for you.

---

### Q3: Why are some services missing?

**Answer**: Your upline has not configured commission rates for those services. Contact them to add rates for specific services.

---

### Q4: What's the difference between Commission and Surcharge?

**Answer**:
- **Commission**: Amount you earn on transactions (credited to your wallet)
- **Surcharge**: Additional charge added to customer's bill (you keep this amount)

---

### Q5: How do operator-specific rates work?

**Answer**: If a rate is set for a specific operator (e.g., Airtel), it applies only to that operator. If set to "All", it applies to all operators. Operator-specific rates take priority over "All" rates.

---

### Q6: When is commission credited to my wallet?

**Answer**: Commission is automatically credited immediately after a successful transaction.

---

### Q7: Can I have different rates for different amount ranges?

**Answer**: Yes, your upline can configure multiple slabs with different rates for different amount ranges (e.g., 0.50% for ₹100-₹1,000, 0.40% for ₹1,001-₹5,000).

---

### Q8: What if my transaction amount doesn't fall in any slab?

**Answer**: If no matching slab is found, no commission is credited. Contact your upline to configure appropriate slabs.

---

### Q9: Can I view commission history?

**Answer**: Yes, go to **Transactions** page and filter by transaction type. Commission amounts are shown in transaction details.

---

### Q10: Why is a rate showing as "Inactive"?

**Answer**: Your upline has temporarily disabled that rate. Only active rates are used for commission calculation. Inactive rates are shown for reference only.

---

## Technical Details

### Database Schema

**Table**: `commission_slabs`

**Columns**:
- `id` - Primary key
- `serviceType` - Service type (enum)
- `userRole` - User role (admin/distributor/retailer)
- `operator` - Operator code (nullable)
- `type` - Commission or surcharge
- `minAmount` - Minimum amount (decimal)
- `maxAmount` - Maximum amount (decimal)
- `rateType` - Percentage or flat
- `rateValue` - Rate value (decimal)
- `isActive` - Active status (boolean)
- `createdAt` - Creation timestamp
- `updatedAt` - Update timestamp

### API Implementation

**File**: `src/server/api/my-commission/GET.ts`

**Logic**:
1. Authenticate user via JWT token
2. Get user details from database
3. Verify user role (admin/distributor/retailer)
4. Fetch commission slabs matching user role
5. Filter only active slabs
6. Order by service type and amount range
7. Return slabs with user info

### Frontend Implementation

**File**: `src/pages/my-commission.tsx`

**Features**:
- Service-wise tabs for filtering
- Responsive table layout
- Empty state handling
- Summary statistics cards
- Role badge display
- Loading states
- Error handling with toast notifications

---

## Related Features

### Commission Management (Admin/Distributor)

**Purpose**: Configure commission rates for downline users

**Access**:
- Admin: `/admin/commission`
- Distributor: `/distributor/commission`

**Features**:
- Create/Edit/Delete commission slabs
- Set operator-specific rates
- Configure amount-wise slabs
- Manage commission types

### Transactions Page

**Purpose**: View transaction history with commission details

**Access**: `/transactions`

**Features**:
- View all transactions
- Filter by service type
- See commission earned per transaction
- Download transaction reports

### Wallet Page

**Purpose**: View wallet balance and transaction history

**Access**: `/wallet`

**Features**:
- Current wallet balance
- Commission credits
- Wallet transaction history
- Add money to wallet

---

## Support

For issues or questions:

1. **Contact Upline**: For commission rate configuration
2. **Support Page**: `/support` - Submit support tickets
3. **Documentation**: Refer to this guide

---

**Document Version**: 1.0  
**Last Updated**: January 29, 2026  
**Status**: ✅ Production Ready
