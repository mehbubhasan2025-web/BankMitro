/**
 * Drizzle ORM schema for Bank Mitro application
 */

import { mysqlTable, int, varchar, text, timestamp, decimal, boolean, mysqlEnum } from 'drizzle-orm/mysql-core';

// User Roles Enum
export const userRoles = ['super_admin', 'admin', 'distributor', 'retailer'] as const;
export type UserRole = typeof userRoles[number];

// Users Table
export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 50 }).notNull().unique(), // Auto-generated: BMA20261, BMD20261, BMR20261
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(), // Hashed password
  role: mysqlEnum('role', userRoles).notNull().default('retailer'),
  
  // Profile Information
  fullName: varchar('full_name', { length: 255 }).notNull(),
  mobile: varchar('mobile', { length: 15 }).notNull(),
  businessName: varchar('business_name', { length: 255 }),
  gstNumber: varchar('gst_number', { length: 15 }),
  panNumber: varchar('pan_number', { length: 10 }),
  
  // Address
  address: text('address'),
  city: varchar('city', { length: 100 }),
  state: varchar('state', { length: 100 }),
  pincode: varchar('pincode', { length: 6 }),
  
  // Wallet & Commission
  walletBalance: decimal('wallet_balance', { precision: 10, scale: 2 }).notNull().default('0.00'),
  commissionRate: decimal('commission_rate', { precision: 5, scale: 2 }).notNull().default('0.00'),
  commissionPackageId: int('commission_package_id'), // References commission_packages.id
  
  // Hierarchy (for distributor/master distributor relationships)
  parentId: int('parent_id'), // References users.id
  
  // White-label Admin Association
  brandId: int('brand_id'), // References brands.id (for admins created by super admin)
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  isVerified: boolean('is_verified').notNull().default(false),
  
  // AEPS Service Fields
  aepsActivated: boolean('aeps_activated').notNull().default(false),
  aepsLastAuthDate: varchar('aeps_last_auth_date', { length: 10 }), // YYYY-MM-DD format
  ekoUserCode: varchar('eko_user_code', { length: 100 }), // Eko API user code
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Government Services Table
export const governmentServices = mysqlTable('government_services', {
  id: int('id').primaryKey().autoincrement(),
  
  // Service Details
  serviceName: varchar('service_name', { length: 100 }).notNull(), // e.g., 'driving_licence', 'passport_seva'
  displayName: varchar('display_name', { length: 100 }).notNull(), // e.g., 'Driving Licence'
  serviceUrl: varchar('service_url', { length: 500 }).notNull(), // External URL
  icon: varchar('icon', { length: 50 }).notNull(), // Icon name from lucide-react
  description: text('description'),
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  
  // Display Order
  displayOrder: int('display_order').notNull().default(0),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Eko Documents Table (KYC documents for service activation)
export const ekoDocuments = mysqlTable('eko_documents', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull(), // References users.id
  
  // Document Details
  documentType: mysqlEnum('document_type', ['aadhaar_front', 'aadhaar_back', 'pan_card', 'business_proof', 'photo']).notNull(),
  filePath: varchar('file_path', { length: 500 }).notNull(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  fileSize: int('file_size').notNull(), // in bytes
  
  // Verification Status
  status: mysqlEnum('status', ['pending', 'verified', 'rejected']).notNull().default('pending'),
  rejectionReason: text('rejection_reason'),
  verifiedAt: timestamp('verified_at'),
  verifiedBy: int('verified_by'), // Admin/Super Admin who verified
  
  // Eko API Response
  ekoDocumentId: varchar('eko_document_id', { length: 100 }), // Document ID from Eko API
  ekoResponse: text('eko_response'), // JSON response from Eko
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// User Services Table (Track activated services per user)
export const userServices = mysqlTable('user_services', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull(), // References users.id
  
  // Service Details
  serviceName: mysqlEnum('service_name', ['aeps', 'dmt', 'bbps', 'cms']).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  
  // Activation Details
  activatedAt: timestamp('activated_at').defaultNow(),
  deactivatedAt: timestamp('deactivated_at'),
  
  // Eko API Details
  ekoServiceId: varchar('eko_service_id', { length: 100 }), // Service ID from Eko
  ekoResponse: text('eko_response'), // JSON response from Eko activation
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Transactions Table
export const transactions = mysqlTable('transactions', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull(), // References users.id
  
  // Transaction Details
  type: mysqlEnum('type', ['aeps', 'dmt', 'bbps', 'cms', 'recharge', 'pancard', 'wallet']).notNull(),
  service: varchar('service', { length: 50 }).notNull(), // e.g., 'cash_withdrawal', 'money_transfer'
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  fee: decimal('fee', { precision: 10, scale: 2 }).notNull().default('0.00'),
  commission: decimal('commission', { precision: 10, scale: 2 }).notNull().default('0.00'),
  
  // Status
  status: mysqlEnum('status', ['pending', 'success', 'failed', 'reversed']).notNull().default('pending'),
  
  // References
  transactionId: varchar('transaction_id', { length: 100 }).notNull().unique(), // Our internal ID
  externalRef: varchar('external_ref', { length: 100 }), // Eko/operator reference
  
  // Additional Data
  metadata: text('metadata'), // JSON string for additional details
  remarks: text('remarks'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Commission Ledger Table
export const commissionLedger = mysqlTable('commission_ledger', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull(), // References users.id
  transactionId: int('transaction_id').notNull(), // References transactions.id
  
  // Commission Details
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  type: mysqlEnum('type', ['earned', 'paid']).notNull(),
  
  // Balance
  balanceBefore: decimal('balance_before', { precision: 10, scale: 2 }).notNull(),
  balanceAfter: decimal('balance_after', { precision: 10, scale: 2 }).notNull(),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
});

// Wallet Transactions Table
export const walletTransactions = mysqlTable('wallet_transactions', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull(), // References users.id
  
  // Transaction Details
  type: mysqlEnum('type', ['credit', 'debit']).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  
  // Balance
  balanceBefore: decimal('balance_before', { precision: 10, scale: 2 }).notNull(),
  balanceAfter: decimal('balance_after', { precision: 10, scale: 2 }).notNull(),
  
  // References
  transactionId: int('transaction_id'), // References transactions.id (if related to a service transaction)
  
  // Details
  description: text('description'),
  remarks: text('remarks'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
});

// Commission Packages Table (Predefined commission bundles)
export const commissionPackages = mysqlTable('commission_packages', {
  id: int('id').primaryKey().autoincrement(),
  
  // Package Details
  packageName: varchar('package_name', { length: 255 }).notNull(),
  description: text('description'),
  
  // Target Role
  userRole: mysqlEnum('user_role', userRoles).notNull(),
  
  // Package Configuration (JSON string containing all commission rates)
  // Format: { "recharge": { "airtel": { "0-100": { "type": "percentage", "value": 2.5 } } } }
  configuration: text('configuration').notNull(),
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Commission Slabs Table
export const commissionSlabs = mysqlTable('commission_slabs', {
  id: int('id').primaryKey().autoincrement(),
  
  // Service Type
  serviceType: mysqlEnum('service_type', ['aeps_withdrawal', 'aeps_balance', 'aeps_ministatement', 'aeps_aadhaar_pay', 'dmt', 'bbps', 'cms', 'recharge', 'dth', 'pancard']).notNull(),
  
  // Operator (for recharge/DTH services)
  operator: varchar('operator', { length: 100 }), // e.g., 'airtel', 'jio', 'vodafone', 'tata_sky', etc.
  
  // User Role (who gets this commission)
  userRole: mysqlEnum('user_role', userRoles).notNull(),
  
  // Slab Range
  minAmount: decimal('min_amount', { precision: 10, scale: 2 }).notNull(),
  maxAmount: decimal('max_amount', { precision: 10, scale: 2 }).notNull(),
  
  // Commission Type (commission or surcharge)
  type: mysqlEnum('type', ['commission', 'surcharge']).notNull().default('commission'),
  
  // Commission Configuration
  rateType: mysqlEnum('rate_type', ['percentage', 'flat']).notNull(),
  rateValue: decimal('rate_value', { precision: 10, scale: 2 }).notNull(),
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Sessions Table (for JWT token management)
export const sessions = mysqlTable('sessions', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('user_id').notNull(), // References users.id
  token: varchar('token', { length: 500 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Brands Table (White-label brands managed by super admin)
export const brands = mysqlTable('brands', {
  id: int('id').primaryKey().autoincrement(),
  
  // Brand Identity
  brandName: varchar('brand_name', { length: 255 }).notNull(),
  businessName: varchar('business_name', { length: 255 }).notNull(),
  domain: varchar('domain', { length: 255 }).unique(), // Custom domain (optional)
  
  // Branding Assets
  logoUrl: varchar('logo_url', { length: 500 }),
  faviconUrl: varchar('favicon_url', { length: 500 }),
  primaryColor: varchar('primary_color', { length: 7 }).default('#3B82F6'), // Hex color
  secondaryColor: varchar('secondary_color', { length: 7 }).default('#10B981'),
  
  // Contact Information
  supportEmail: varchar('support_email', { length: 255 }),
  supportPhone: varchar('support_phone', { length: 15 }),
  address: text('address'),
  
  // Eko API Configuration (per brand)
  ekoDeveloperKey: varchar('eko_developer_key', { length: 255 }),
  ekoSecretKey: varchar('eko_secret_key', { length: 255 }),
  ekoInitiatorId: varchar('eko_initiator_id', { length: 100 }),
  ekoUserCode: varchar('eko_user_code', { length: 100 }),
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Commission Configuration Table (Super admin sets commission for each admin)
export const commissionConfig = mysqlTable('commission_config', {
  id: int('id').primaryKey().autoincrement(),
  
  // Admin User
  adminId: int('admin_id').notNull(), // References users.id (admin role)
  
  // Service Type
  serviceType: mysqlEnum('service_type', ['aeps_withdrawal', 'aeps_balance', 'aeps_ministatement', 'aeps_aadhaar_pay', 'dmt', 'bbps', 'cms', 'recharge', 'pancard']).notNull(),
  
  // Commission Rates
  rateType: mysqlEnum('rate_type', ['percentage', 'flat']).notNull(),
  rateValue: decimal('rate_value', { precision: 10, scale: 4 }).notNull(), // Commission rate
  
  // Service Fee (what admin charges downline)
  serviceFeeType: mysqlEnum('service_fee_type', ['percentage', 'flat']).notNull().default('flat'),
  serviceFeeValue: decimal('service_fee_value', { precision: 10, scale: 4 }).notNull().default('0.00'),
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// UPI Payment Requests Table (Admins request wallet load via UPI)
export const upiPaymentRequests = mysqlTable('upi_payment_requests', {
  id: int('id').primaryKey().autoincrement(),
  
  // Admin requesting payment
  adminId: int('admin_id').notNull(), // References users.id (admin role)
  
  // Payment Details
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  upiTransactionId: varchar('upi_transaction_id', { length: 100 }).notNull(), // UTR number
  upiScreenshot: varchar('upi_screenshot', { length: 500 }), // Screenshot URL
  
  // Status
  status: mysqlEnum('status', ['pending', 'approved', 'rejected']).notNull().default('pending'),
  
  // Super Admin Action
  reviewedBy: int('reviewed_by'), // References users.id (super_admin)
  reviewedAt: timestamp('reviewed_at'),
  rejectionReason: text('rejection_reason'),
  
  // Remarks
  adminRemarks: text('admin_remarks'),
  superAdminRemarks: text('super_admin_remarks'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Domains Table (White-label custom domains)
export const domains = mysqlTable('domains', {
  id: int('id').primaryKey().autoincrement(),
  
  // Domain Details
  domain: varchar('domain', { length: 255 }).notNull().unique(), // e.g., 'example.com'
  brandId: int('brand_id').notNull(), // References brands.id
  
  // DNS Status
  status: mysqlEnum('status', ['pending', 'active', 'failed']).notNull().default('pending'),
  sslEnabled: boolean('ssl_enabled').notNull().default(false),
  verifiedAt: timestamp('verified_at'),
  
  // DNS Records (for reference)
  dnsRecords: text('dns_records'), // JSON string of DNS records
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
