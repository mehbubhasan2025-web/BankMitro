/**
 * Comprehensive Eko API Client for All Services
 * Documentation: https://developers.eko.in/
 * 
 * Supports:
 * - AEPS (Aadhaar Enabled Payment System)
 * - DMT (Domestic Money Transfer)
 * - BBPS (Bharat Bill Payment System)
 * - CMS (Cash Management Service)
 * - Merchant Onboarding & KYC
 */

import crypto from 'crypto';

// Eko API Configuration
const EKO_CONFIG = {
  baseUrl: process.env.EKO_API_BASE_URL || 'https://api.eko.in:25002/ekoicici',
  developerKey: process.env.EKO_DEVELOPER_KEY || '',
  secretKey: process.env.EKO_SECRET_KEY || '',
  initiatorId: process.env.EKO_INITIATOR_ID || '',
  userCode: process.env.EKO_USER_CODE || '',
  encryptionKey: process.env.EKO_ENCRYPTION_KEY || '',
};

// ============================================================================
// COMMON TYPES
// ============================================================================

export interface EkoApiResponse<T = any> {
  response_status_id: number;
  response_type_id: number;
  message: string;
  status: number;
  data?: T;
}

// ============================================================================
// AEPS TYPES
// ============================================================================

export interface AepsTransactionRequest {
  customer_id: string; // Aadhaar number
  mobile: string;
  bank_code: string;
  amount?: number;
  biometric_data: string;
  biometric_type: 'FMR' | 'FIR';
  latitude?: string;
  longitude?: string;
  pipe?: string;
  timestamp?: string;
}

export interface AepsDailyAuthRequest {
  user_code: string;
  biometric_data: string;
  biometric_type: 'FMR' | 'FIR';
  latitude?: string;
  longitude?: string;
}

export interface AepsTransactionResponse {
  tid: string;
  amount: number;
  balance: string;
  bank_ref: string;
  txn_status: number;
  message: string;
  recipient_name?: string;
  mini_statement?: Array<{
    date: string;
    txnType: string;
    amount: string;
    narration: string;
  }>;
}

// ============================================================================
// DMT TYPES
// ============================================================================

export interface DmtSenderRequest {
  mobile: string;
  name: string;
  address?: string;
  pincode?: string;
  dob?: string;
}

export interface DmtBeneficiaryRequest {
  sender_mobile: string;
  recipient_name: string;
  recipient_mobile: string;
  account: string;
  ifsc: string;
  bank: string;
}

export interface DmtTransferRequest {
  sender_mobile: string;
  recipient_id: string;
  amount: number;
  channel: 'IMPS' | 'NEFT';
  client_ref_id: string;
}

export interface DmtSenderResponse {
  sender_id?: string;
  customer_id?: string;
  mobile: string;
  name: string;
  available_limit: number;
  used_limit: number;
  total_limit?: number;
  state?: number;
  state_desc?: string;
}

export interface DmtBeneficiaryResponse {
  recipient_id: string;
  recipient_name: string;
  account: string;
  ifsc: string;
  bank: string;
  verified: boolean;
}

export interface DmtTransferResponse {
  tid: string;
  amount: number;
  fee: number;
  txn_status: number;
  bank_ref: string;
  message: string;
}

// ============================================================================
// BBPS TYPES
// ============================================================================

export interface BbpsBillerRequest {
  category: string;
  state?: string;
}

export interface BbpsFetchBillRequest {
  biller_id: string;
  customer_params: Record<string, string>;
}

export interface BbpsPayBillRequest {
  biller_id: string;
  customer_params: Record<string, string>;
  amount: number;
  client_ref_id: string;
}

export interface BbpsBillerResponse {
  biller_id: string;
  biller_name: string;
  category: string;
  parameters: Array<{
    name: string;
    label: string;
    type: string;
    regex?: string;
    optional: boolean;
  }>;
}

export interface BbpsBillResponse {
  bill_amount: number;
  due_date: string;
  customer_name: string;
  bill_number: string;
  bill_date: string;
}

export interface BbpsPaymentResponse {
  tid: string;
  amount: number;
  txn_status: number;
  message: string;
  operator_ref: string;
}

// ============================================================================
// MERCHANT ONBOARDING TYPES
// ============================================================================

export interface MerchantOnboardingRequest {
  user_code?: string; // Optional, will be generated if not provided
  name: string;
  mobile: string;
  email: string;
  pan: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  business_name?: string;
  gst_number?: string;
  aadhaar?: string;
  services: string[]; // ['aeps', 'dmt', 'bbps', 'cms']
  documents?: {
    aadhaar_front?: string; // Base64 encoded
    aadhaar_back?: string;
    pan_card?: string;
    photo?: string;
    business_proof?: string;
  };
}

export interface MerchantOnboardingResponse {
  user_code: string;
  status: string;
  message: string;
  services_activated: string[];
  verification_status: 'pending' | 'verified' | 'rejected';
  kyc_status?: string;
}

// ============================================================================
// CMS TYPES
// ============================================================================

export interface CmsDepositRequest {
  customer_mobile: string;
  account_number: string;
  ifsc: string;
  amount: number;
  bank_code: string;
  client_ref_id: string;
}

export interface CmsWithdrawalRequest {
  customer_mobile: string;
  account_number: string;
  ifsc: string;
  amount: number;
  bank_code: string;
  client_ref_id: string;
}

export interface CmsTransactionResponse {
  tid: string;
  amount: number;
  fee: number;
  txn_status: number;
  bank_ref: string;
  message: string;
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

/**
 * Generate HMAC-SHA256 signature for Eko API authentication
 */
function generateSignature(timestamp: string, endpoint: string): string {
  const message = `${EKO_CONFIG.developerKey}${timestamp}${endpoint}`;
  return crypto.createHmac('sha256', EKO_CONFIG.secretKey).update(message).digest('hex');
}

/**
 * Make authenticated request to Eko API
 */
export async function ekoRequest<T = any>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'POST',
  body?: any
): Promise<EkoApiResponse<T>> {
  const timestamp = Date.now().toString();
  const signature = generateSignature(timestamp, endpoint);
  const url = `${EKO_CONFIG.baseUrl}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'developer_key': EKO_CONFIG.developerKey,
    'secret-key': signature,
    'secret-key-timestamp': timestamp,
  };

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data as EkoApiResponse<T>;
  } catch (error) {
    console.error('Eko API request failed:', { endpoint, error });
    throw error;
  }
}

// ============================================================================
// AEPS SERVICE
// ============================================================================

export const AepsService = {
  /**
   * Cash Withdrawal
   */
  async cashWithdrawal(request: AepsTransactionRequest): Promise<EkoApiResponse<AepsTransactionResponse>> {
    return ekoRequest<AepsTransactionResponse>('/aeps/withdrawal', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      user_code: EKO_CONFIG.userCode,
      ...request,
    });
  },

  /**
   * Balance Enquiry
   */
  async balanceEnquiry(request: Omit<AepsTransactionRequest, 'amount'>): Promise<EkoApiResponse<AepsTransactionResponse>> {
    return ekoRequest<AepsTransactionResponse>('/aeps/balance', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      user_code: EKO_CONFIG.userCode,
      ...request,
    });
  },

  /**
   * Mini Statement
   */
  async miniStatement(request: Omit<AepsTransactionRequest, 'amount'>): Promise<EkoApiResponse<AepsTransactionResponse>> {
    return ekoRequest<AepsTransactionResponse>('/aeps/ministatement', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      user_code: EKO_CONFIG.userCode,
      ...request,
    });
  },

  /**
   * Aadhaar Pay
   */
  async aadhaarPay(request: AepsTransactionRequest): Promise<EkoApiResponse<AepsTransactionResponse>> {
    return ekoRequest<AepsTransactionResponse>('/aeps/aadhaar-pay', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      user_code: EKO_CONFIG.userCode,
      ...request,
    });
  },

  /**
   * Get AEPS Bank List
   */
  async getBankList(): Promise<EkoApiResponse<any>> {
    return ekoRequest('/banks/aeps', 'GET');
  },

  /**
   * Daily Authentication (Two-Factor Authentication)
   * Required once per day before performing AEPS transactions
   */
  async dailyAuth(request: AepsDailyAuthRequest): Promise<EkoApiResponse<any>> {
    return ekoRequest('/aeps/2fa', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      ...request,
    });
  },
};

// ============================================================================
// DMT SERVICE
// ============================================================================

export const DmtService = {
  /**
   * Register/Verify Sender
   */
  async verifySender(mobile: string): Promise<EkoApiResponse<DmtSenderResponse>> {
    return ekoRequest<DmtSenderResponse>(`/customers/mobile_number:${mobile}`, 'GET');
  },

  /**
   * Register New Sender
   */
  async registerSender(request: DmtSenderRequest): Promise<EkoApiResponse<DmtSenderResponse>> {
    return ekoRequest<DmtSenderResponse>('/customers', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      ...request,
    });
  },

  /**
   * Get Sender Beneficiaries
   */
  async getBeneficiaries(senderMobile: string): Promise<EkoApiResponse<DmtBeneficiaryResponse[]>> {
    return ekoRequest<DmtBeneficiaryResponse[]>(`/customers/mobile_number:${senderMobile}/recipients`, 'GET');
  },

  /**
   * Add Beneficiary
   */
  async addBeneficiary(request: DmtBeneficiaryRequest): Promise<EkoApiResponse<DmtBeneficiaryResponse>> {
    return ekoRequest<DmtBeneficiaryResponse>(
      `/customers/mobile_number:${request.sender_mobile}/recipients`,
      'POST',
      {
        initiator_id: EKO_CONFIG.initiatorId,
        ...request,
      }
    );
  },

  /**
   * Delete Beneficiary
   */
  async deleteBeneficiary(senderMobile: string, recipientId: string): Promise<EkoApiResponse<any>> {
    return ekoRequest(
      `/customers/mobile_number:${senderMobile}/recipients/recipient_id:${recipientId}`,
      'DELETE'
    );
  },

  /**
   * Transfer Money
   */
  async transferMoney(request: DmtTransferRequest): Promise<EkoApiResponse<DmtTransferResponse>> {
    return ekoRequest<DmtTransferResponse>(
      `/customers/mobile_number:${request.sender_mobile}/recipients/recipient_id:${request.recipient_id}/transactions`,
      'POST',
      {
        initiator_id: EKO_CONFIG.initiatorId,
        amount: request.amount,
        channel: request.channel,
        client_ref_id: request.client_ref_id,
      }
    );
  },

  /**
   * Get Transaction Status
   */
  async getTransactionStatus(tid: string): Promise<EkoApiResponse<any>> {
    return ekoRequest(`/transactions/${tid}`, 'GET');
  },
};

// ============================================================================
// BBPS SERVICE
// ============================================================================

export const BbpsService = {
  /**
   * Get Billers by Category
   */
  async getBillers(request: BbpsBillerRequest): Promise<EkoApiResponse<BbpsBillerResponse[]>> {
    const params = new URLSearchParams({
      category: request.category,
      ...(request.state && { state: request.state }),
    });
    return ekoRequest<BbpsBillerResponse[]>(`/bbps/billers?${params}`, 'GET');
  },

  /**
   * Fetch Bill
   */
  async fetchBill(request: BbpsFetchBillRequest): Promise<EkoApiResponse<BbpsBillResponse>> {
    return ekoRequest<BbpsBillResponse>(`/bbps/billers/${request.biller_id}/fetch`, 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      customer_params: request.customer_params,
    });
  },

  /**
   * Pay Bill
   */
  async payBill(request: BbpsPayBillRequest): Promise<EkoApiResponse<BbpsPaymentResponse>> {
    return ekoRequest<BbpsPaymentResponse>(`/bbps/billers/${request.biller_id}/pay`, 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      customer_params: request.customer_params,
      amount: request.amount,
      client_ref_id: request.client_ref_id,
    });
  },

  /**
   * Get Transaction Status
   */
  async getTransactionStatus(tid: string): Promise<EkoApiResponse<any>> {
    return ekoRequest(`/bbps/transactions/${tid}`, 'GET');
  },
};

// ============================================================================
// MERCHANT ONBOARDING SERVICE
// ============================================================================

export const MerchantOnboardingService = {
  /**
   * Onboard New Merchant with KYC Documents
   * This creates a new user_code in Eko system and activates requested services
   */
  async onboardMerchant(request: MerchantOnboardingRequest): Promise<EkoApiResponse<MerchantOnboardingResponse>> {
    return ekoRequest<MerchantOnboardingResponse>('/agent/user_onboard', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      ...request,
    });
  },

  /**
   * Submit KYC Documents for Existing User
   */
  async submitKYC(userCode: string, documents: any): Promise<EkoApiResponse<any>> {
    return ekoRequest(`/agent/user_code:${userCode}/kyc`, 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      ...documents,
    });
  },

  /**
   * Get Merchant/User Status
   */
  async getUserStatus(userCode: string): Promise<EkoApiResponse<any>> {
    return ekoRequest(`/agent/user_code:${userCode}`, 'GET');
  },

  /**
   * Activate Service for User
   */
  async activateService(userCode: string, service: string): Promise<EkoApiResponse<any>> {
    return ekoRequest(`/agent/user_code:${userCode}/services/${service}/activate`, 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
    });
  },
};

// ============================================================================
// CMS SERVICE
// ============================================================================

export const CmsService = {
  /**
   * Cash Deposit
   */
  async deposit(request: CmsDepositRequest): Promise<EkoApiResponse<CmsTransactionResponse>> {
    return ekoRequest<CmsTransactionResponse>('/cms/deposit', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      ...request,
    });
  },

  /**
   * Cash Withdrawal
   */
  async withdrawal(request: CmsWithdrawalRequest): Promise<EkoApiResponse<CmsTransactionResponse>> {
    return ekoRequest<CmsTransactionResponse>('/cms/withdrawal', 'POST', {
      initiator_id: EKO_CONFIG.initiatorId,
      ...request,
    });
  },

  /**
   * Get Transaction Status
   */
  async getTransactionStatus(tid: string): Promise<EkoApiResponse<any>> {
    return ekoRequest(`/cms/transactions/${tid}`, 'GET');
  },

  /**
   * Get Bank List for CMS
   */
  async getBankList(): Promise<EkoApiResponse<any>> {
    return ekoRequest('/banks/cms', 'GET');
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Map bank name to bank code (IFSC prefix)
 */
export function getBankCode(bankName: string): string {
  const bankCodes: Record<string, string> = {
    'State Bank of India': 'SBIN',
    'HDFC Bank': 'HDFC',
    'ICICI Bank': 'ICIC',
    'Axis Bank': 'UTIB',
    'Punjab National Bank': 'PUNB',
    'Bank of Baroda': 'BARB',
    'Canara Bank': 'CNRB',
    'Union Bank of India': 'UBIN',
    'Bank of India': 'BKID',
    'Indian Bank': 'IDIB',
    'Central Bank of India': 'CBIN',
    'Indian Overseas Bank': 'IOBA',
    'UCO Bank': 'UCBA',
    'Bank of Maharashtra': 'MAHB',
    'Punjab & Sind Bank': 'PSIB',
  };
  return bankCodes[bankName] || '';
}

/**
 * Generate unique client reference ID
 */
export function generateClientRefId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

/**
 * Validate Aadhaar number
 */
export function validateAadhaar(aadhaar: string): boolean {
  return /^\d{12}$/.test(aadhaar);
}

/**
 * Validate mobile number
 */
export function validateMobile(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(mobile);
}

/**
 * Validate IFSC code
 */
export function validateIFSC(ifsc: string): boolean {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
}

/**
 * Validate account number
 */
export function validateAccountNumber(account: string): boolean {
  return /^\d{9,18}$/.test(account);
}

/**
 * Main Eko API Client Export
 */
export const ekoApiClient = {
  aeps: AepsService,
  dmt: DmtService,
  bbps: BbpsService,
  cms: CmsService,
  merchant: MerchantOnboardingService,
  // Convenience methods
  aepsDailyAuth: AepsService.dailyAuth.bind(AepsService),
  aepsCashWithdrawal: AepsService.cashWithdrawal.bind(AepsService),
  aepsBalanceEnquiry: AepsService.balanceEnquiry.bind(AepsService),
  aepsMiniStatement: AepsService.miniStatement.bind(AepsService),
  aepsAadhaarPay: AepsService.aadhaarPay.bind(AepsService),
  merchantOnboard: MerchantOnboardingService.onboardMerchant.bind(MerchantOnboardingService),
  merchantSubmitKYC: MerchantOnboardingService.submitKYC.bind(MerchantOnboardingService),
};
