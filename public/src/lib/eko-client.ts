/**
 * Eko AEPS API Client
 * Documentation: https://developers.eko.in/
 */

import crypto from 'crypto';

// Eko API Configuration
const EKO_CONFIG = {
  baseUrl: process.env.EKO_API_BASE_URL || 'https://staging.eko.in:25004/ekoapi/v1',
  developerKey: process.env.EKO_DEVELOPER_KEY || '',
  secretKey: process.env.EKO_SECRET_KEY || '',
  initiatorId: process.env.EKO_INITIATOR_ID || '',
  userCode: process.env.EKO_USER_CODE || '',
  encryptionKey: process.env.EKO_ENCRYPTION_KEY || '',
};

// Eko API Response Types
export interface EkoApiResponse<T = any> {
  response_status_id: number;
  response_type_id: number;
  message: string;
  status: number;
  data?: T;
}

export interface AepsTransactionRequest {
  customer_id: string; // Aadhaar number
  mobile: string;
  bank_code: string; // Bank IFSC code or bank ID
  amount?: number; // Required for cash withdrawal and Aadhaar Pay
  biometric_data: string; // Base64 encoded biometric data
  biometric_type: 'FMR' | 'FIR'; // FMR = Fingerprint, FIR = Iris
  latitude?: string;
  longitude?: string;
  pipe?: string; // Device pipe ID
  timestamp?: string;
}

export interface AepsTransactionResponse {
  tid: string; // Transaction ID
  amount: number;
  balance: string;
  bank_ref: string;
  txn_status: number; // 0 = Success, 1 = Failed, 2 = Pending
  message: string;
  recipient_name?: string;
  mini_statement?: Array<{
    date: string;
    txnType: string;
    amount: string;
    narration: string;
  }>;
}

/**
 * Generate authentication signature for Eko API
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
  method: 'GET' | 'POST' | 'PUT' = 'POST',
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

    const data = await response.json();
    return data as EkoApiResponse<T>;
  } catch (error) {
    console.error('Eko API request failed:', error);
    throw new Error('Failed to communicate with AEPS service');
  }
}

/**
 * Cash Withdrawal Transaction
 */
export async function cashWithdrawal(
  request: AepsTransactionRequest
): Promise<EkoApiResponse<AepsTransactionResponse>> {
  const endpoint = '/aeps/withdrawal';
  return ekoRequest<AepsTransactionResponse>(endpoint, 'POST', {
    initiator_id: EKO_CONFIG.initiatorId,
    user_code: EKO_CONFIG.userCode,
    ...request,
  });
}

/**
 * Balance Enquiry Transaction
 */
export async function balanceEnquiry(
  request: Omit<AepsTransactionRequest, 'amount'>
): Promise<EkoApiResponse<AepsTransactionResponse>> {
  const endpoint = '/aeps/balance';
  return ekoRequest<AepsTransactionResponse>(endpoint, 'POST', {
    initiator_id: EKO_CONFIG.initiatorId,
    user_code: EKO_CONFIG.userCode,
    ...request,
  });
}

/**
 * Mini Statement Transaction
 */
export async function miniStatement(
  request: Omit<AepsTransactionRequest, 'amount'>
): Promise<EkoApiResponse<AepsTransactionResponse>> {
  const endpoint = '/aeps/ministatement';
  return ekoRequest<AepsTransactionResponse>(endpoint, 'POST', {
    initiator_id: EKO_CONFIG.initiatorId,
    user_code: EKO_CONFIG.userCode,
    ...request,
  });
}

/**
 * Aadhaar Pay Transaction
 */
export async function aadhaarPay(
  request: AepsTransactionRequest
): Promise<EkoApiResponse<AepsTransactionResponse>> {
  const endpoint = '/aeps/aadhaar-pay';
  return ekoRequest<AepsTransactionResponse>(endpoint, 'POST', {
    initiator_id: EKO_CONFIG.initiatorId,
    user_code: EKO_CONFIG.userCode,
    ...request,
  });
}

/**
 * Get Bank List
 */
export async function getBankList(): Promise<EkoApiResponse<any>> {
  const endpoint = '/banks/aeps';
  return ekoRequest(endpoint, 'GET');
}

/**
 * Verify Aadhaar Number
 */
export async function verifyAadhaar(aadhaarNumber: string): Promise<EkoApiResponse<any>> {
  const endpoint = `/aeps/verify-aadhaar/${aadhaarNumber}`;
  return ekoRequest(endpoint, 'GET');
}

/**
 * Get Transaction Status
 */
export async function getTransactionStatus(tid: string): Promise<EkoApiResponse<any>> {
  const endpoint = `/aeps/transaction/${tid}`;
  return ekoRequest(endpoint, 'GET');
}

/**
 * Encode biometric data (placeholder - actual implementation depends on device SDK)
 */
export function encodeBiometricData(rawData: any, type: 'FMR' | 'FIR'): string {
  // This is a placeholder. In production, you'll use the device SDK to get properly formatted data
  // For Mantra devices, you'll use their SDK to capture and encode biometric data
  if (typeof rawData === 'string') {
    return rawData; // Already encoded
  }
  return Buffer.from(JSON.stringify(rawData)).toString('base64');
}

/**
 * Map bank name to bank code (IFSC prefix or bank ID)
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
    // Add more banks as needed
  };
  return bankCodes[bankName] || '';
}
