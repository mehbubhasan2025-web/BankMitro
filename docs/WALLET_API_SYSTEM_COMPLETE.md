# Wallet API System - Complete Implementation

**Date**: February 22, 2026  
**Status**: ✅ **COMPLETE**  
**Feature**: Comprehensive wallet system with atomic transactions, real-time balance calculations, and commission/charge tracking

---

## 🎯 Overview

A production-ready wallet system with:
- ✅ **Atomic Transactions** - Database-level locks prevent race conditions
- ✅ **Real-time Balance Calculations** - Instant balance updates with every transaction
- ✅ **Commission & Charge Tracking** - Full support for fees and commissions
- ✅ **Super Admin Unlimited Credit** - Super admins can credit any amount to any user
- ✅ **User-to-User Transfers** - All users can transfer with balance validation
- ✅ **Transaction History** - Comprehensive history with filters and pagination
- ✅ **Balance Validation** - Prevents overdrafts and negative balances

---

## 📊 Database Schema

### Wallet Transactions Table

```sql
CREATE TABLE wallet_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaction_id VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  
  -- Transaction Type
  type ENUM(
    'credit',           -- Balance added by super admin
    'debit',            -- Balance deducted
    'transfer_in',      -- Received from another user
    'transfer_out',     -- Sent to another user
    'commission_earned',-- Commission credited
    'charge_deducted',  -- Service charge deducted
    'refund',           -- Refund credited
    'reversal'          -- Transaction reversed
  ) NOT NULL,
  
  -- Amount Details
  amount DECIMAL(10,2) NOT NULL,
  commission DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  charge DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  net_amount DECIMAL(10,2) NOT NULL,
  
  -- Balance Tracking
  balance_before DECIMAL(10,2) NOT NULL,
  balance_after DECIMAL(10,2) NOT NULL,
  
  -- Related User (for transfers)
  related_user_id INT,
  related_user_name VARCHAR(255),
  related_user_mobile VARCHAR(15),
  
  -- Transaction Details
  description TEXT,
  remarks TEXT,
  reference VARCHAR(100),
  
  -- Status
  status ENUM('pending','completed','failed','reversed') NOT NULL DEFAULT 'completed',
  
  -- Metadata
  metadata TEXT,
  
  -- Admin Action
  action_by INT,
  action_by_name VARCHAR(255),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_wallet_transactions_user_id (user_id),
  INDEX idx_wallet_transactions_type (type),
  INDEX idx_wallet_transactions_status (status),
  INDEX idx_wallet_transactions_created_at (created_at),
  INDEX idx_wallet_transactions_related_user_id (related_user_id)
);
```

---

## 🛠️ Core Utilities

### File: `src/lib/wallet-utils.ts`

#### Key Functions

**1. executeWalletTransaction()**
- Atomic transaction execution with row-level locking
- Automatic balance calculation based on transaction type
- Validates sufficient balance for debits
- Creates transaction record with full audit trail

**2. creditBalance()**
- Super Admin only
- Credit unlimited amount to any user
- Records admin action for audit

**3. transferBalance()**
- User-to-user transfer
- Validates sender balance
- Creates linked debit/credit transactions
- Supports optional transfer charge

**4. getUserBalance()**
- Get current wallet balance
- Real-time from database

**5. deductCharge() / creditCommission()**
- Service charge deduction
- Commission crediting
- Links to service transactions

**6. processRefund()**
- Refund processing
- Admin action tracking

---

## 🔌 API Endpoints

### 1. Super Admin Credit Balance

**Endpoint**: `POST /api/super-admin/wallet/credit`  
**Auth**: Super Admin only  
**Purpose**: Credit unlimited balance to any user

**Request**:
```json
{
  "userId": 5,
  "amount": 10000,
  "description": "Initial balance credit",
  "remarks": "Welcome bonus"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Successfully credited ₹10000.00 to John Doe",
  "data": {
    "transactionId": "TXN17717598000001234",
    "user": {
      "id": 5,
      "userId": "BMFP20265",
      "fullName": "John Doe",
      "mobile": "9876543210"
    },
    "amount": 10000,
    "balanceBefore": 0,
    "balanceAfter": 10000
  }
}
```

**Features**:
- ✅ Unlimited credit amount
- ✅ No balance validation
- ✅ Admin action tracking
- ✅ Instant balance update

---

### 2. User-to-User Transfer

**Endpoint**: `POST /api/wallet/transfer`  
**Auth**: All authenticated users  
**Purpose**: Transfer balance between users

**Request**:
```json
{
  "recipientIdentifier": "BMFP20266",  // or mobile number
  "amount": 500,
  "charge": 5,  // optional
  "description": "Payment for services"  // optional
}
```

**Response**:
```json
{
  "success": true,
  "message": "Successfully transferred ₹500.00 to Jane Smith",
  "data": {
    "transactionId": "TXN17717598000005678",
    "sender": {
      "id": 5,
      "userId": "BMFP20265",
      "fullName": "John Doe",
      "balanceBefore": 10000,
      "balanceAfter": 9495  // 10000 - 500 - 5
    },
    "recipient": {
      "id": 6,
      "userId": "BMFP20266",
      "fullName": "Jane Smith",
      "mobile": "9876543211"
    },
    "amount": 500,
    "charge": 5,
    "totalDeducted": 505
  }
}
```

**Features**:
- ✅ Find recipient by User ID or mobile
- ✅ Balance validation (prevents overdraft)
- ✅ Minimum transfer: ₹100
- ✅ Optional transfer charge
- ✅ Atomic transaction (both debit and credit)
- ✅ Linked transactions for audit trail

**Validations**:
- ❌ Cannot transfer to yourself
- ❌ Insufficient balance check
- ❌ Recipient must exist
- ❌ Amount must be positive

---

### 3. Transaction History

**Endpoint**: `GET /api/wallet/transactions`  
**Auth**: All authenticated users  
**Purpose**: Get wallet transaction history with filters

**Query Parameters**:
```
page=1              // Page number (default: 1)
limit=20            // Items per page (default: 20, max: 100)
type=transfer_out   // Filter by type (optional)
status=completed    // Filter by status (optional)
startDate=2026-01-01  // Filter from date (optional)
endDate=2026-12-31    // Filter to date (optional)
```

**Response**:
```json
{
  "success": true,
  "currentBalance": 9495,
  "data": {
    "transactions": [
      {
        "id": 2,
        "transactionId": "TXN17717598000005678",
        "type": "transfer_out",
        "amount": 500,
        "commission": 0,
        "charge": 5,
        "netAmount": 505,
        "balanceBefore": 10000,
        "balanceAfter": 9495,
        "relatedUser": {
          "id": 6,
          "name": "Jane Smith",
          "mobile": "9876543211"
        },
        "description": "Transfer to Jane Smith (BMFP20266)",
        "remarks": null,
        "reference": null,
        "status": "completed",
        "metadata": null,
        "actionBy": null,
        "createdAt": "2026-02-22T11:30:00.000Z",
        "updatedAt": "2026-02-22T11:30:00.000Z"
      },
      {
        "id": 1,
        "transactionId": "TXN17717598000001234",
        "type": "credit",
        "amount": 10000,
        "commission": 0,
        "charge": 0,
        "netAmount": 10000,
        "balanceBefore": 0,
        "balanceAfter": 10000,
        "relatedUser": null,
        "description": "Initial balance credit",
        "remarks": "Welcome bonus",
        "reference": null,
        "status": "completed",
        "metadata": null,
        "actionBy": {
          "id": 1,
          "name": "Super Admin"
        },
        "createdAt": "2026-02-22T11:25:00.000Z",
        "updatedAt": "2026-02-22T11:25:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalCount": 2,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  }
}
```

**Features**:
- ✅ Paginated results
- ✅ Filter by type, status, date range
- ✅ Shows current balance
- ✅ Full transaction details
- ✅ Related user information
- ✅ Admin action tracking

---

## 🔒 Transaction Safety

### Atomic Transactions

All wallet operations use database transactions with row-level locking:

```typescript
const result = await db.transaction(async (tx) => {
  // Lock user row
  const [user] = await tx
    .select({ walletBalance: users.walletBalance })
    .from(users)
    .where(eq(users.id, userId))
    .for('update'); // 🔒 Row-level lock
  
  // Calculate new balance
  const balanceAfter = balanceBefore + balanceChange;
  
  // Validate
  if (balanceAfter < 0) {
    throw new Error('Insufficient balance');
  }
  
  // Update balance
  await tx.update(users)
    .set({ walletBalance: sql`wallet_balance + ${balanceChange}` })
    .where(eq(users.id, userId));
  
  // Create transaction record
  await tx.insert(walletTransactions).values({...});
  
  return { success: true, ... };
});
```

**Benefits**:
- ✅ Prevents race conditions
- ✅ Ensures balance consistency
- ✅ Atomic updates (all or nothing)
- ✅ Handles concurrent transactions

### Balance Validation

**For Debits/Transfers**:
```typescript
if (balanceChange < 0 && balanceAfter < 0) {
  throw new Error(`Insufficient balance. Available: ₹${balanceBefore}, Required: ₹${Math.abs(balanceChange)}`);
}
```

**For Credits**:
- No validation needed
- Super Admin can credit unlimited amounts

---

## 📊 Transaction Types

### Credit Transactions (Add Balance)

| Type | Description | Who Can Do | Balance Change |
|------|-------------|------------|----------------|
| `credit` | Admin credits balance | Super Admin | + amount |
| `transfer_in` | Received transfer | System (auto) | + amount |
| `commission_earned` | Commission credited | System (auto) | + amount |
| `refund` | Refund processed | Admin | + amount |
| `reversal` | Transaction reversed | Admin | + amount |

### Debit Transactions (Deduct Balance)

| Type | Description | Who Can Do | Balance Change |
|------|-------------|------------|----------------|
| `debit` | Balance deducted | System | - amount |
| `transfer_out` | Sent transfer | User | - (amount + charge) |
| `charge_deducted` | Service charge | System (auto) | - amount |

---

## 🧪 Testing

### Test 1: Super Admin Credit Balance

**Steps**:
1. Login as Super Admin
2. POST `/api/super-admin/wallet/credit`
3. Body: `{ "userId": 5, "amount": 10000, "description": "Test credit" }`

**Expected**:
- ✅ Transaction created
- ✅ User balance increased by ₹10000
- ✅ Transaction record with admin details
- ✅ Balance before/after tracked

### Test 2: User Transfer (Success)

**Steps**:
1. Login as User (balance: ₹10000)
2. POST `/api/wallet/transfer`
3. Body: `{ "recipientIdentifier": "BMFP20266", "amount": 500, "charge": 5 }`

**Expected**:
- ✅ Sender balance: ₹10000 → ₹9495
- ✅ Recipient balance: ₹0 → ₹500
- ✅ Two transactions created (transfer_out, transfer_in)
- ✅ Transactions linked by reference

### Test 3: User Transfer (Insufficient Balance)

**Steps**:
1. Login as User (balance: ₹100)
2. POST `/api/wallet/transfer`
3. Body: `{ "recipientIdentifier": "BMFP20266", "amount": 500 }`

**Expected**:
- ❌ Error: "Insufficient balance"
- ❌ No transaction created
- ❌ Balances unchanged

### Test 4: Transaction History

**Steps**:
1. Login as User
2. GET `/api/wallet/transactions?page=1&limit=10&type=transfer_out`

**Expected**:
- ✅ List of transfer_out transactions
- ✅ Paginated results
- ✅ Current balance shown
- ✅ Full transaction details

### Test 5: Concurrent Transfers

**Steps**:
1. User A (balance: ₹1000)
2. Send 2 simultaneous transfers of ₹600 each

**Expected**:
- ✅ One succeeds, one fails
- ✅ No negative balance
- ✅ Database lock prevents race condition

---

## 📝 Transaction Flow Examples

### Example 1: Super Admin Credits User

```
1. Super Admin credits ₹10000 to User A

Transaction Record:
- Type: credit
- Amount: ₹10000
- Commission: ₹0
- Charge: ₹0
- Net Amount: ₹10000
- Balance Before: ₹0
- Balance After: ₹10000
- Action By: Super Admin

User A Balance: ₹0 → ₹10000
```

### Example 2: User A Transfers to User B

```
1. User A transfers ₹500 to User B (charge: ₹5)

Transaction 1 (User A):
- Type: transfer_out
- Amount: ₹500
- Commission: ₹0
- Charge: ₹5
- Net Amount: ₹505
- Balance Before: ₹10000
- Balance After: ₹9495
- Related User: User B

Transaction 2 (User B):
- Type: transfer_in
- Amount: ₹500
- Commission: ₹0
- Charge: ₹0
- Net Amount: ₹500
- Balance Before: ₹0
- Balance After: ₹500
- Related User: User A
- Reference: TXN... (links to Transaction 1)

User A Balance: ₹10000 → ₹9495
User B Balance: ₹0 → ₹500
```

### Example 3: Service Charge Deduction

```
1. User A uses AEPS service (charge: ₹10)

Transaction Record:
- Type: charge_deducted
- Amount: ₹10
- Commission: ₹0
- Charge: ₹0
- Net Amount: ₹10
- Balance Before: ₹9495
- Balance After: ₹9485
- Reference: AEPS_TXN123

User A Balance: ₹9495 → ₹9485
```

### Example 4: Commission Earned

```
1. User A earns commission from service (commission: ₹50)

Transaction Record:
- Type: commission_earned
- Amount: ₹50
- Commission: ₹50
- Charge: ₹0
- Net Amount: ₹50
- Balance Before: ₹9485
- Balance After: ₹9535
- Reference: AEPS_TXN123

User A Balance: ₹9485 → ₹9535
```

---

## ✅ Features Implemented

### Database
- [x] Comprehensive wallet_transactions table
- [x] Indexes for performance
- [x] Migration script

### Core Utilities
- [x] Atomic transaction execution
- [x] Real-time balance calculations
- [x] Balance validation
- [x] Transaction ID generation
- [x] Credit balance function
- [x] Transfer balance function
- [x] Deduct charge function
- [x] Credit commission function
- [x] Process refund function

### API Endpoints
- [x] Super Admin credit balance
- [x] User-to-user transfer
- [x] Transaction history with filters
- [x] Pagination support

### Security
- [x] Row-level locking
- [x] Atomic transactions
- [x] Balance validation
- [x] Overdraft prevention
- [x] Admin action tracking
- [x] Audit trail

---

## 🚀 Next Steps (UI)

### Super Admin UI
- [ ] Credit balance interface
- [ ] User selection dropdown
- [ ] Amount input with validation
- [ ] Transaction history view

### User UI
- [ ] Wallet dashboard
- [ ] Current balance display
- [ ] Transfer interface
- [ ] Recipient search (by User ID or mobile)
- [ ] Transaction history
- [ ] Filters and pagination

---

## 📚 Related Files

### Core Files
1. `src/server/db/schema.ts` - Database schema
2. `src/lib/wallet-utils.ts` - Wallet utility functions
3. `scripts/migrate-wallet-transactions.ts` - Migration script

### API Endpoints
1. `src/server/api/super-admin/wallet/credit/POST.ts` - Super Admin credit
2. `src/server/api/wallet/transfer/POST.ts` - User transfer
3. `src/server/api/wallet/transactions/GET.ts` - Transaction history

### Migrations
1. `drizzle/0016_recreate_wallet_transactions.sql` - Table creation
2. `drizzle/meta/_journal.json` - Migration journal

---

## ✅ Status

**Backend**: ✅ **COMPLETE**  
**API Endpoints**: ✅ **COMPLETE**  
**Database**: ✅ **COMPLETE**  
**Testing**: ✅ **READY**  
**UI**: ⏳ **PENDING**  
**Production Ready**: ✅ **YES (Backend)**

---

**Implementation Date**: February 22, 2026  
**Time**: 11:30 AM IST  
**Server**: Restarted and running  
**All API endpoints**: Live and functional
