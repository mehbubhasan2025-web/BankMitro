/**
 * Drizzle ORM schema for Bank Mitro application
 */

import { mysqlTable, int, varchar, text, timestamp, decimal, boolean, mysqlEnum, index } from 'drizzle-orm/mysql-core';

// User Roles Enum
export const userRoles = ['super_admin', 'admin', 'distributor', 'retailer'] as const;
export type UserRole = typeof userRoles[number];

// Users Table
export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  userId: varchar('user_id', { length: 50 }).unique(), // Auto-generated: BMFP20261, BMFP20262, etc. (nullable for existing users)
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

// AEPS Transactions Table (Secure transaction logging)
export const aepsTransactions = mysqlTable('aeps_transactions', {
  id: int('id').primaryKey().autoincrement(),
  
  // Transaction Reference
  transactionId: varchar('transaction_id', { length: 50 }).notNull().unique(), // Format: AEPS{timestamp}{random}
  
  // User Information
  userId: int('user_id').notNull(), // References users.id
  userName: varchar('user_name', { length: 255 }).notNull(),
  userMobile: varchar('user_mobile', { length: 15 }).notNull(),
  
  // Transaction Type
  transactionType: mysqlEnum('transaction_type', [
    'cash_withdrawal',
    'balance_enquiry',
    'mini_statement',
    'aadhaar_pay',
    'cash_deposit'
  ]).notNull(),
  
  // Customer Details
  customerAadhaar: varchar('customer_aadhaar', { length: 12 }).notNull(), // Encrypted/Masked
  customerMobile: varchar('customer_mobile', { length: 15 }).notNull(),
  customerName: varchar('customer_name', { length: 255 }),
  
  // Bank Details
  bankName: varchar('bank_name', { length: 100 }),
  bankIIN: varchar('bank_iin', { length: 6 }), // Bank Identification Number
  
  // Transaction Amount
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  commission: decimal('commission', { precision: 10, scale: 2 }).notNull().default('0.00'),
  charge: decimal('charge', { precision: 10, scale: 2 }).notNull().default('0.00'),
  netAmount: decimal('net_amount', { precision: 10, scale: 2 }).notNull(),
  
  // Balance Information (for balance enquiry)
  availableBalance: decimal('available_balance', { precision: 10, scale: 2 }),
  ledgerBalance: decimal('ledger_balance', { precision: 10, scale: 2 }),
  
  // Transaction Status
  status: mysqlEnum('status', ['pending', 'success', 'failed', 'reversed']).notNull().default('pending'),
  
  // Provider Details (EKO API)
  providerName: varchar('provider_name', { length: 50 }).notNull().default('EKO'),
  providerTransactionId: varchar('provider_transaction_id', { length: 100 }), // EKO transaction ID
  providerReferenceId: varchar('provider_reference_id', { length: 100 }), // EKO reference ID
  providerResponse: text('provider_response'), // Full JSON response from provider
  
  // Biometric Details
  biometricData: text('biometric_data'), // Encrypted biometric data
  deviceInfo: text('device_info'), // JSON: device model, serial, etc.
  
  // Settlement Details
  isSettled: boolean('is_settled').notNull().default(false),
  settlementId: int('settlement_id'), // References settlement_requests.id
  settledAt: timestamp('settled_at'),
  
  // Error Details
  errorCode: varchar('error_code', { length: 50 }),
  errorMessage: text('error_message'),
  
  // Metadata
  metadata: text('metadata'), // JSON string for additional data
  remarks: text('remarks'),
  
  // IP & Location
  ipAddress: varchar('ip_address', { length: 45 }),
  location: varchar('location', { length: 255 }),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('user_id_idx').on(table.userId),
  transactionIdIdx: index('transaction_id_idx').on(table.transactionId),
  statusIdx: index('status_idx').on(table.status),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

// Provider Credentials Table (Secure API key storage)
export const providerCredentials = mysqlTable('provider_credentials', {
  id: int('id').primaryKey().autoincrement(),
  
  // Provider Details
  providerName: mysqlEnum('provider_name', ['EKO', 'RECHARGEDADDY', 'FINO', 'PAYTM']).notNull(),
  environment: mysqlEnum('environment', ['sandbox', 'production']).notNull().default('sandbox'),
  
  // Credentials (Encrypted)
  apiKey: varchar('api_key', { length: 500 }).notNull(), // Encrypted
  apiSecret: varchar('api_secret', { length: 500 }), // Encrypted
  developerId: varchar('developer_id', { length: 255 }), // Encrypted
  initiatorId: varchar('initiator_id', { length: 255 }), // Encrypted
  memberId: varchar('member_id', { length: 255 }), // Encrypted
  
  // API Configuration
  baseUrl: varchar('base_url', { length: 500 }).notNull(),
  webhookUrl: varchar('webhook_url', { length: 500 }),
  
  // Status
  isActive: boolean('is_active').notNull().default(true),
  lastUsedAt: timestamp('last_used_at'),
  
  // Metadata
  metadata: text('metadata'), // JSON: rate limits, features, etc.
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Settlement Requests Table
export const settlementRequests = mysqlTable('settlement_requests', {
  id: int('id').primaryKey().autoincrement(),
  
  // Settlement Reference
  settlementId: varchar('settlement_id', { length: 50 }).notNull().unique(), // Format: STL{timestamp}{random}
  
  // User Information
  userId: int('user_id').notNull(), // References users.id
  userName: varchar('user_name', { length: 255 }).notNull(),
  userMobile: varchar('user_mobile', { length: 15 }).notNull(),
  
  // Settlement Details
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  charge: decimal('charge', { precision: 10, scale: 2 }).notNull().default('0.00'),
  netAmount: decimal('net_amount', { precision: 10, scale: 2 }).notNull(),
  
  // Bank Details
  accountNumber: varchar('account_number', { length: 50 }).notNull(),
  ifscCode: varchar('ifsc_code', { length: 11 }).notNull(),
  accountHolderName: varchar('account_holder_name', { length: 255 }).notNull(),
  bankName: varchar('bank_name', { length: 100 }),
  
  // Status
  status: mysqlEnum('status', ['pending', 'processing', 'completed', 'failed', 'rejected']).notNull().default('pending'),
  
  // Processing Details
  processedBy: int('processed_by'), // References users.id (admin)
  processedByName: varchar('processed_by_name', { length: 255 }),
  processedAt: timestamp('processed_at'),
  
  // UTR Details
  utrNumber: varchar('utr_number', { length: 50 }), // Bank UTR number
  paymentMode: mysqlEnum('payment_mode', ['neft', 'rtgs', 'imps', 'upi']),
  
  // Error Details
  rejectionReason: text('rejection_reason'),
  
  // Metadata
  metadata: text('metadata'),
  remarks: text('remarks'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  userIdIdx: index('user_id_idx').on(table.userId),
  statusIdx: index('status_idx').on(table.status),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

// Payouts Table (Track all payouts/settlements)
export const payouts = mysqlTable('payouts', {
  id: int('id').primaryKey().autoincrement(),
  
  // Payout Reference
  payoutId: varchar('payout_id', { length: 50 }).notNull().unique(), // Format: PAY{timestamp}{random}
  
  // Settlement Reference
  settlementId: int('settlement_id').notNull(), // References settlement_requests.id
  settlementRefId: varchar('settlement_ref_id', { length: 50 }).notNull(),
  
  // User Information
  userId: int('user_id').notNull(), // References users.id
  
  // Payout Details
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  charge: decimal('charge', { precision: 10, scale: 2 }).notNull().default('0.00'),
  netAmount: decimal('net_amount', { precision: 10, scale: 2 }).notNull(),
  
  // Bank Details
  accountNumber: varchar('account_number', { length: 50 }).notNull(),
  ifscCode: varchar('ifsc_code', { length: 11 }).notNull(),
  accountHolderName: varchar('account_holder_name', { length: 255 }).notNull(),
  
  // Status
  status: mysqlEnum('status', ['initiated', 'processing', 'completed', 'failed']).notNull().default('initiated'),
  
  // Provider Details
  providerName: varchar('provider_name', { length: 50 }),
  providerTransactionId: varchar('provider_transaction_id', { length: 100 }),
  providerResponse: text('provider_response'),
  
  // UTR Details
  utrNumber: varchar('utr_number', { length: 50 }),
  
  // Error Details
  errorCode: varchar('error_code', { length: 50 }),
  errorMessage: text('error_message'),
  
  // Metadata
  metadata: text('metadata'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  completedAt: timestamp('completed_at'),
});

// Webhook Logs Table (Track all incoming webhooks)
export const webhookLogs = mysqlTable('webhook_logs', {
  id: int('id').primaryKey().autoincrement(),
  
  // Webhook Details
  webhookId: varchar('webhook_id', { length: 50 }).notNull().unique(), // Format: WHK{timestamp}{random}
  
  // Provider Details
  providerName: varchar('provider_name', { length: 50 }).notNull(),
  webhookType: varchar('webhook_type', { length: 100 }).notNull(), // e.g., 'transaction_status', 'settlement_status'
  
  // Request Details
  method: varchar('method', { length: 10 }).notNull(), // GET, POST, PUT
  url: varchar('url', { length: 500 }).notNull(),
  headers: text('headers'), // JSON string
  body: text('body'), // JSON string
  queryParams: text('query_params'), // JSON string
  
  // Response Details
  responseStatus: int('response_status').notNull(), // HTTP status code
  responseBody: text('response_body'), // JSON string
  
  // Processing Details
  isProcessed: boolean('is_processed').notNull().default(false),
  processedAt: timestamp('processed_at'),
  processingError: text('processing_error'),
  
  // Related Transaction
  relatedTransactionId: varchar('related_transaction_id', { length: 50 }),
  relatedTransactionType: varchar('related_transaction_type', { length: 50 }),
  
  // IP & Security
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: varchar('user_agent', { length: 500 }),
  
  // Metadata
  metadata: text('metadata'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => ({
  providerNameIdx: index('provider_name_idx').on(table.providerName),
  isProcessedIdx: index('is_processed_idx').on(table.isProcessed),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));

// Wallet Transactions Table
export const walletTransactions = mysqlTable('wallet_transactions', {
  id: int('id').primaryKey().autoincrement(),
  
  // Transaction Reference
  transactionId: varchar('transaction_id', { length: 50 }).notNull().unique(), // Format: TXN{timestamp}{random}
  
  // User Information
  userId: int('user_id').notNull(), // References users.id (transaction owner)
  
  // Transaction Type
  type: mysqlEnum('type', [
    'credit',           // Balance added (by super admin or received transfer)
    'debit',            // Balance deducted (transfer sent, service payment)
    'transfer_in',      // Received from another user
    'transfer_out',     // Sent to another user
    'commission_earned', // Commission credited
    'charge_deducted',  // Service charge deducted
    'refund',           // Refund credited
    'reversal'          // Transaction reversed
  ]).notNull(),
  
  // Amount Details
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(), // Transaction amount
  commission: decimal('commission', { precision: 10, scale: 2 }).notNull().default('0.00'), // Commission amount
  charge: decimal('charge', { precision: 10, scale: 2 }).notNull().default('0.00'), // Service charge
  netAmount: decimal('net_amount', { precision: 10, scale: 2 }).notNull(), // Final amount (amount ± commission ± charge)
  
  // Balance Tracking
  balanceBefore: decimal('balance_before', { precision: 10, scale: 2 }).notNull(), // Balance before transaction
  balanceAfter: decimal('balance_after', { precision: 10, scale: 2 }).notNull(), // Balance after transaction
  
  // Related User (for transfers)
  relatedUserId: int('related_user_id'), // References users.id (sender/receiver in transfers)
  relatedUserName: varchar('related_user_name', { length: 255 }), // Name of related user
  relatedUserMobile: varchar('related_user_mobile', { length: 15 }), // Mobile of related user
  
  // Transaction Details
  description: text('description'), // Transaction description
  remarks: text('remarks'), // Admin remarks
  reference: varchar('reference', { length: 100 }), // External reference (service ID, order ID, etc.)
  
  // Status
  status: mysqlEnum('status', ['pending', 'completed', 'failed', 'reversed']).notNull().default('completed'),
  
  // Metadata
  metadata: text('metadata'), // JSON string for additional data
  
  // Admin Action (for super admin credits)
  actionBy: int('action_by'), // References users.id (admin who performed action)
  actionByName: varchar('action_by_name', { length: 255 }), // Name of admin
  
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

// Public Messages Table (for landing page contact)
export const publicMessages = mysqlTable('public_messages', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 15 }),
  subject: varchar('subject', { length: 255 }),
  message: text('message').notNull(),
  brandId: int('brand_id'), // References brands.id (null = super admin, value = brand admin)
  status: mysqlEnum('status', ['unread', 'read', 'replied']).notNull().default('unread'),
  adminReply: text('admin_reply'),
  repliedBy: int('replied_by'), // References users.id (admin who replied)
  repliedAt: timestamp('replied_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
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
