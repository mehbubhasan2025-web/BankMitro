# Super Admin & White-Label System Guide

## Overview

The Super Admin system enables you to create and manage multiple white-label admin accounts, each with their own branding, commission structures, and Eko API configurations. This allows you to run a multi-tenant B2B financial services platform.

## Architecture

### Role Hierarchy

```
Super Admin (Platform Owner)
  └── Admin (White-label Partner)
      └── Distributor
          └── Retailer
      └── Distributor
          └── Retailer
```

### Key Concepts

1. **Super Admin**: Platform owner who manages everything
2. **Admin**: White-label partner with their own brand and users
3. **Brand**: Branding configuration (logo, colors, domain, Eko credentials)
4. **Commission Config**: Service-wise commission rates set by super admin for each admin
5. **Service Fees**: Fees that admins charge their downline users
6. **UPI Payments**: Wallet loading mechanism for admins via UPI approval

---

## Database Schema

### New Tables

#### 1. **brands** Table
Stores white-label brand configurations.

```sql
CREATE TABLE brands (
  id INT PRIMARY KEY AUTO_INCREMENT,
  brand_name VARCHAR(255) NOT NULL,
  business_name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) UNIQUE,
  logo_url VARCHAR(500),
  favicon_url VARCHAR(500),
  primary_color VARCHAR(7) DEFAULT '#3B82F6',
  secondary_color VARCHAR(7) DEFAULT '#10B981',
  support_email VARCHAR(255),
  support_phone VARCHAR(15),
  address TEXT,
  eko_developer_key VARCHAR(255),
  eko_secret_key VARCHAR(255),
  eko_initiator_id VARCHAR(100),
  eko_user_code VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose**: Each admin can be assigned a brand with custom branding and Eko API credentials.

---

#### 2. **commission_config** Table
Stores commission rates set by super admin for each admin.

```sql
CREATE TABLE commission_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  admin_id INT NOT NULL,
  service_type ENUM('aeps_withdrawal', 'aeps_balance', 'aeps_ministatement', 'aeps_aadhaar_pay', 'dmt', 'bbps', 'cms', 'recharge', 'pancard') NOT NULL,
  rate_type ENUM('percentage', 'flat') NOT NULL,
  rate_value DECIMAL(10, 4) NOT NULL,
  service_fee_type ENUM('percentage', 'flat') DEFAULT 'flat',
  service_fee_value DECIMAL(10, 4) DEFAULT 0.00,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose**: Super admin sets commission rates for each admin per service type.

**Example**:
- Admin A: AEPS Withdrawal = 0.50% commission, ₹5 service fee
- Admin B: AEPS Withdrawal = 0.40% commission, ₹3 service fee

---

#### 3. **upi_payment_requests** Table
Tracks UPI payment requests from admins for wallet loading.

```sql
CREATE TABLE upi_payment_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  admin_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  upi_transaction_id VARCHAR(100) NOT NULL,
  upi_screenshot VARCHAR(500),
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  reviewed_by INT,
  reviewed_at TIMESTAMP,
  rejection_reason TEXT,
  admin_remarks TEXT,
  super_admin_remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**Purpose**: Admins request wallet load by submitting UPI transaction details. Super admin reviews and approves/rejects.

---

### Updated Tables

#### **users** Table
Added `brandId` field:

```sql
ALTER TABLE users ADD COLUMN brand_id INT;
```

**Purpose**: Links admin users to their brand configuration.

---

## Super Admin Features

### 1. Admin Management

**Page**: `/super-admin/admins`

**Capabilities**:
- Create new white-label admins
- Assign brand to admin
- Edit admin details
- Delete admin accounts
- View admin wallet balance
- View admin status (active/inactive)

**API Endpoints**:
- `GET /api/super-admin/admins` - List all admins
- `POST /api/super-admin/admins` - Create new admin
- `PUT /api/super-admin/admins/:id` - Update admin
- `DELETE /api/super-admin/admins/:id` - Delete admin

**Admin Creation Flow**:
1. Super admin fills form with admin details
2. Optionally assigns a brand
3. Sets initial password
4. Admin account created with role='admin'
5. Admin can login and manage their own users

---

### 2. Brand Management

**Page**: `/super-admin/brands`

**Capabilities**:
- Create new brands
- Configure brand identity (name, logo, colors)
- Set custom domain (optional)
- Configure Eko API credentials per brand
- Set support contact information
- Activate/deactivate brands

**Brand Configuration**:
```json
{
  "brandName": "PayMitra",
  "businessName": "PayMitra Financial Services Pvt Ltd",
  "domain": "paymitra.example.com",
  "logoUrl": "/assets/brands/paymitra-logo.png",
  "primaryColor": "#FF6B35",
  "secondaryColor": "#004E89",
  "ekoDeveloperKey": "...",
  "ekoSecretKey": "...",
  "ekoInitiatorId": "...",
  "ekoUserCode": "..."
}
```

**Use Cases**:
- Admin A uses Brand "PayMitra" with orange theme
- Admin B uses Brand "FinServe" with blue theme
- Each brand has separate Eko API credentials
- Users see brand-specific logo and colors on login

---

### 3. Commission Configuration

**Page**: `/super-admin/commissions`

**Capabilities**:
- Set commission rates for each admin
- Configure service-wise commission (AEPS, DMT, BBPS, etc.)
- Choose rate type (percentage or flat)
- Set service fees that admin charges downline
- Activate/deactivate commission rules

**Commission Structure Example**:

**Admin A - Premium Partner**:
- AEPS Withdrawal: 0.50% commission
- AEPS Balance Enquiry: ₹2 flat commission
- DMT: 0.30% commission
- BBPS: ₹5 flat commission

**Admin B - Standard Partner**:
- AEPS Withdrawal: 0.40% commission
- AEPS Balance Enquiry: ₹1.50 flat commission
- DMT: 0.25% commission
- BBPS: ₹3 flat commission

**How It Works**:
1. Super admin sets commission config for Admin A
2. When Admin A's retailer performs AEPS withdrawal of ₹10,000
3. Commission earned by Admin A = ₹10,000 × 0.50% = ₹50
4. Admin A's wallet is credited ₹50
5. Service fee charged to retailer = ₹5 (set by super admin)

---

### 4. Service Fee Configuration

**Page**: `/super-admin/service-fees`

**Capabilities**:
- Set service fees that admins charge their downline
- Configure per service type
- Choose fee type (percentage or flat)
- Different fees for different admins

**Service Fee Flow**:
```
Retailer performs AEPS withdrawal of ₹10,000
  ↓
Service fee charged to retailer: ₹5 (set by super admin)
  ↓
Retailer's wallet debited: ₹5
  ↓
Admin's wallet credited: ₹5 (service fee revenue)
  ↓
Admin also earns commission: ₹50 (0.50% of ₹10,000)
  ↓
Total admin earnings: ₹55 (₹5 service fee + ₹50 commission)
```

---

### 5. UPI Payment Management

**Page**: `/super-admin/upi-payments`

**Capabilities**:
- View pending UPI payment requests from admins
- Review UPI transaction details (UTR, screenshot)
- Approve or reject requests
- Add remarks for rejection
- View payment history

**Admin Wallet Loading Flow**:

**Step 1: Admin Submits Request**
- Admin needs to load wallet
- Admin transfers money to super admin's UPI
- Admin submits request with:
  - Amount: ₹50,000
  - UPI Transaction ID (UTR): 123456789012
  - Screenshot of payment
  - Remarks: "Wallet load for operations"

**Step 2: Super Admin Reviews**
- Super admin sees pending request
- Verifies UPI transaction
- Checks screenshot
- Approves or rejects

**Step 3: Approval**
- If approved:
  - Admin's wallet credited with ₹50,000
  - Transaction recorded
  - Admin notified
- If rejected:
  - Admin notified with reason
  - No wallet credit

**API Endpoints**:
- `GET /api/super-admin/upi-payments` - List all requests
- `GET /api/super-admin/upi-payments?status=pending` - Pending requests
- `POST /api/super-admin/upi-payments/:id/approve` - Approve request
- `POST /api/super-admin/upi-payments/:id/reject` - Reject request

---

### 6. Eko API Configuration

**Page**: `/super-admin/eko-config`

**Capabilities**:
- Manage Eko API credentials per brand
- Test Eko API connection
- View API usage statistics
- Configure API endpoints (production/staging)

**Multi-Tenant Eko Setup**:
- Each brand can have separate Eko credentials
- Allows different admins to use different Eko accounts
- Super admin can centrally manage all credentials
- Credentials stored securely in brands table

**Configuration Example**:
```json
{
  "brandId": 1,
  "brandName": "PayMitra",
  "ekoConfig": {
    "developerKey": "...",
    "secretKey": "...",
    "initiatorId": "9962981729",
    "userCode": "10171001",
    "apiEndpoint": "https://api.eko.in:25002/ekoicici"
  }
}
```

---

## Admin Wallet Credit Rules

### Sources of Admin Wallet Credit

**1. Commission Earnings** (Automatic)
- When admin's downline users perform transactions
- Commission automatically credited to admin wallet
- Based on commission config set by super admin

**2. UPI Payment Approval** (Manual)
- Admin submits UPI payment request
- Super admin reviews and approves
- Wallet credited after approval

**3. Super Admin Manual Credit** (Manual)
- Super admin can manually credit admin wallet
- Used for bonuses, refunds, adjustments
- Requires super admin approval

### Admin CANNOT:
- ❌ Self-credit wallet
- ❌ Transfer between admin wallets
- ❌ Withdraw from wallet (commission-only)

### Admin CAN:
- ✅ View wallet balance
- ✅ View transaction history
- ✅ Request UPI wallet load
- ✅ Transfer to downline users (distributors/retailers)

---

## Brand-Aware Login System

### Domain-Based Branding

When a user visits a custom domain, the login page shows that brand's logo and colors.

**Example**:
- User visits `paymitra.example.com`
- System detects domain
- Fetches brand config for "PayMitra"
- Login page shows:
  - PayMitra logo
  - Orange primary color
  - PayMitra support contact

**Implementation**:
```typescript
// Login page checks domain
const domain = window.location.hostname;
const brand = await fetch(`/api/brands/by-domain?domain=${domain}`);

// Apply brand styling
document.documentElement.style.setProperty('--primary', brand.primaryColor);
```

### Brand Selection (Fallback)

If no custom domain, user can select brand from dropdown:

```tsx
<Select>
  <SelectItem value="1">PayMitra</SelectItem>
  <SelectItem value="2">FinServe</SelectItem>
  <SelectItem value="3">MoneyHub</SelectItem>
</Select>
```

---

## API Endpoints Summary

### Super Admin APIs

#### Admin Management
- `GET /api/super-admin/admins` - List all admins
- `POST /api/super-admin/admins` - Create admin
- `PUT /api/super-admin/admins/:id` - Update admin
- `DELETE /api/super-admin/admins/:id` - Delete admin
- `GET /api/super-admin/admins/:id/stats` - Admin statistics

#### Brand Management
- `GET /api/super-admin/brands` - List all brands
- `POST /api/super-admin/brands` - Create brand
- `PUT /api/super-admin/brands/:id` - Update brand
- `DELETE /api/super-admin/brands/:id` - Delete brand
- `GET /api/brands/by-domain?domain=...` - Get brand by domain

#### Commission Configuration
- `GET /api/super-admin/commissions` - List all commission configs
- `POST /api/super-admin/commissions` - Create commission config
- `PUT /api/super-admin/commissions/:id` - Update commission config
- `DELETE /api/super-admin/commissions/:id` - Delete commission config
- `GET /api/super-admin/commissions/admin/:adminId` - Get admin's commission config

#### UPI Payments
- `GET /api/super-admin/upi-payments` - List all UPI requests
- `GET /api/super-admin/upi-payments?status=pending` - Pending requests
- `POST /api/super-admin/upi-payments/:id/approve` - Approve request
- `POST /api/super-admin/upi-payments/:id/reject` - Reject request

#### Dashboard
- `GET /api/super-admin/dashboard-stats` - Dashboard statistics

---

## Implementation Checklist

### Phase 1: Database & Backend ✅
- [x] Update database schema (super_admin role, brands, commission_config, upi_payment_requests)
- [x] Run migrations
- [x] Create super admin authentication middleware
- [x] Create admin management APIs
- [ ] Create brand management APIs
- [ ] Create commission configuration APIs
- [ ] Create UPI payment APIs
- [ ] Create Eko config APIs

### Phase 2: Super Admin UI ✅
- [x] Create SuperAdminDashboard layout
- [x] Create super admin home page
- [x] Create admin management page
- [ ] Create brand management page
- [ ] Create commission configuration page
- [ ] Create UPI payment management page
- [ ] Create Eko API configuration page
- [ ] Create service fee configuration page

### Phase 3: Admin Features
- [ ] Update admin dashboard to show brand
- [ ] Create UPI payment request form for admins
- [ ] Update wallet page to show commission earnings
- [ ] Add brand-aware login system
- [ ] Apply brand colors dynamically

### Phase 4: Commission System
- [ ] Implement commission calculation logic
- [ ] Auto-credit admin wallet on transaction
- [ ] Create commission ledger
- [ ] Add commission reports

### Phase 5: Testing & Deployment
- [ ] Test admin creation flow
- [ ] Test brand assignment
- [ ] Test commission calculation
- [ ] Test UPI payment approval
- [ ] Test multi-tenant isolation
- [ ] Deploy to production

---

## Security Considerations

### Access Control
- Only super_admin role can access `/super-admin/*` routes
- Admins cannot access super admin panel
- Admins can only manage their own downline users
- Brand credentials encrypted at rest

### Data Isolation
- Each admin sees only their own users
- Transaction data filtered by admin hierarchy
- Commission data isolated per admin

### Audit Trail
- All super admin actions logged
- UPI payment approvals tracked
- Commission changes recorded
- Admin creation/deletion logged

---

## Usage Examples

### Example 1: Creating a White-Label Admin

**Scenario**: You want to onboard "PayMitra" as a white-label partner.

**Steps**:
1. Login as super admin
2. Go to Brand Management
3. Create brand:
   - Brand Name: PayMitra
   - Business Name: PayMitra Financial Services
   - Primary Color: #FF6B35
   - Upload logo
   - Add Eko credentials
4. Go to Admin Management
5. Create admin:
   - Email: admin@paymitra.com
   - Full Name: PayMitra Admin
   - Assign Brand: PayMitra
6. Go to Commission Configuration
7. Set commission rates for PayMitra admin
8. Admin can now login and create their own users

---

### Example 2: Approving UPI Wallet Load

**Scenario**: PayMitra admin needs ₹1,00,000 wallet balance.

**Steps**:
1. PayMitra admin transfers ₹1,00,000 to super admin's UPI
2. PayMitra admin submits request:
   - Amount: ₹1,00,000
   - UTR: 123456789012
   - Screenshot: payment-proof.jpg
3. Super admin receives notification
4. Super admin verifies UPI transaction
5. Super admin approves request
6. PayMitra admin's wallet credited ₹1,00,000
7. PayMitra admin can now transfer to distributors/retailers

---

### Example 3: Commission Calculation

**Scenario**: Retailer under PayMitra admin performs AEPS withdrawal.

**Transaction**:
- Service: AEPS Cash Withdrawal
- Amount: ₹10,000
- Retailer: John Doe (under PayMitra admin)

**Commission Config** (set by super admin):
- PayMitra Admin: 0.50% commission
- Service Fee: ₹5 flat

**Calculation**:
1. Transaction successful
2. Commission = ₹10,000 × 0.50% = ₹50
3. Service Fee = ₹5
4. PayMitra admin wallet credited: ₹50 (commission)
5. PayMitra admin wallet credited: ₹5 (service fee)
6. Total earnings: ₹55
7. Retailer charged: ₹5 (service fee)

---

## Next Steps

1. **Complete remaining pages**:
   - Brand management
   - Commission configuration
   - UPI payment management
   - Eko API configuration

2. **Implement commission calculation**:
   - Auto-credit admin wallet on transaction
   - Calculate based on commission config
   - Record in commission ledger

3. **Add brand-aware login**:
   - Detect domain
   - Fetch brand config
   - Apply brand styling

4. **Test multi-tenant isolation**:
   - Ensure admins see only their data
   - Test commission calculations
   - Verify wallet operations

5. **Deploy and monitor**:
   - Deploy to production
   - Monitor commission calculations
   - Track UPI payment approvals
   - Review admin activity

---

## Support

For questions or issues with the super admin system:
- Review this documentation
- Check API endpoint responses
- Verify database schema
- Test with sample data
- Contact development team
