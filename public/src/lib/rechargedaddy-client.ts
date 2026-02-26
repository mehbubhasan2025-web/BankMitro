/**
 * RechargeDaddy API Client
 * 
 * Handles all API calls to RechargeDaddy for Recharge, DTH, and BBPS services.
 */

import { getSecret } from '#airo/secrets';

interface RechargeDaddyConfig {
  apiKey: string;
  baseUrl: string;
  memberId: string;
}

interface RechargeRequest {
  mobile: string;
  operator: string;
  circle?: string;
  amount: number;
}

interface DTHRequest {
  customerId: string;
  operator: string;
  amount: number;
}

interface BBPSRequest {
  billerId: string;
  customerParams: Record<string, string>;
  amount: number;
}

interface TransactionResponse {
  status: 'success' | 'pending' | 'failed' | 'error';
  txnId?: string;
  operatorRef?: string;
  amount?: string;
  message?: string;
  errorCode?: string;
}

interface OperatorInfo {
  id: string;
  name: string;
  type: string;
  minAmount?: number;
  maxAmount?: number;
}

interface BalanceResponse {
  status: string;
  balance: string;
  currency: string;
}

export class RechargeDaddyClient {
  private config: RechargeDaddyConfig;

  constructor() {
    this.config = {
      apiKey: getSecret('RECHARGEDADDY_API_KEY') || '',
      baseUrl: getSecret('RECHARGEDADDY_BASE_URL') || 'https://api.rechargedaddy.com',
      memberId: getSecret('RECHARGEDADDY_MEMBER_ID') || '',
    };

    if (!this.config.apiKey || !this.config.memberId) {
      console.warn('[RechargeDaddy] API credentials not configured');
    }
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    data?: any
  ): Promise<any> {
    const url = `${this.config.baseUrl}${endpoint}`;
    
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.config.apiKey,
      },
    };

    if (method === 'POST' && data) {
      options.body = JSON.stringify({
        ...data,
        api_key: this.config.apiKey,
        member_id: this.config.memberId,
      });
    }

    if (method === 'GET' && data) {
      const params = new URLSearchParams();
      Object.entries({
        ...data,
        api_key: this.config.apiKey,
        member_id: this.config.memberId,
      }).forEach(([key, value]) => {
        params.append(key, String(value));
      });
      const fullUrl = `${url}?${params.toString()}`;
      
      console.log('[RechargeDaddy] GET request:', fullUrl.replace(this.config.apiKey, '***'));
      
      const response = await fetch(fullUrl, options);
      const result = await response.json();
      
      console.log('[RechargeDaddy] Response:', result);
      return result;
    }

    console.log('[RechargeDaddy] POST request:', url, JSON.stringify(data, null, 2));
    
    const response = await fetch(url, options);
    const result = await response.json();
    
    console.log('[RechargeDaddy] Response:', result);
    return result;
  }

  /**
   * Mobile Recharge
   */
  async mobileRecharge(request: RechargeRequest): Promise<TransactionResponse> {
    try {
      const response = await this.makeRequest('/api/recharge', 'POST', {
        mobile: request.mobile,
        operator: request.operator.toLowerCase(),
        circle: request.circle || 'delhi',
        amount: request.amount.toString(),
      });

      return {
        status: response.status,
        txnId: response.txn_id,
        operatorRef: response.operator_ref,
        amount: response.amount,
        message: response.message,
        errorCode: response.error_code,
      };
    } catch (error) {
      console.error('[RechargeDaddy] Mobile recharge error:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * DTH Recharge
   */
  async dthRecharge(request: DTHRequest): Promise<TransactionResponse> {
    try {
      const response = await this.makeRequest('/api/dth', 'POST', {
        customer_id: request.customerId,
        operator: request.operator.toLowerCase(),
        amount: request.amount.toString(),
      });

      return {
        status: response.status,
        txnId: response.txn_id,
        operatorRef: response.operator_ref,
        amount: response.amount,
        message: response.message,
        errorCode: response.error_code,
      };
    } catch (error) {
      console.error('[RechargeDaddy] DTH recharge error:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * BBPS Bill Payment
   */
  async billPayment(request: BBPSRequest): Promise<TransactionResponse> {
    try {
      const response = await this.makeRequest('/api/bbps', 'POST', {
        biller_id: request.billerId,
        customer_params: request.customerParams,
        amount: request.amount.toString(),
      });

      return {
        status: response.status,
        txnId: response.txn_id,
        operatorRef: response.operator_ref,
        amount: response.amount,
        message: response.message,
        errorCode: response.error_code,
      };
    } catch (error) {
      console.error('[RechargeDaddy] Bill payment error:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get Operators List
   */
  async getOperators(type: 'mobile' | 'dth' | 'bbps'): Promise<OperatorInfo[]> {
    try {
      const response = await this.makeRequest('/api/operators', 'GET', { type });
      
      if (response.status === 'success' && response.operators) {
        return response.operators.map((op: any) => ({
          id: op.id,
          name: op.name,
          type: op.type,
          minAmount: op.min_amount,
          maxAmount: op.max_amount,
        }));
      }
      
      return [];
    } catch (error) {
      console.error('[RechargeDaddy] Get operators error:', error);
      return [];
    }
  }

  /**
   * Check Transaction Status
   */
  async checkStatus(txnId: string): Promise<TransactionResponse> {
    try {
      const response = await this.makeRequest('/api/status', 'GET', { txn_id: txnId });
      
      return {
        status: response.txn_status,
        txnId: response.txn_id,
        operatorRef: response.operator_ref,
        amount: response.amount,
        message: response.message,
      };
    } catch (error) {
      console.error('[RechargeDaddy] Check status error:', error);
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get Balance
   */
  async getBalance(): Promise<BalanceResponse> {
    try {
      const response = await this.makeRequest('/api/balance', 'GET', {});
      
      return {
        status: response.status,
        balance: response.balance,
        currency: response.currency || 'INR',
      };
    } catch (error) {
      console.error('[RechargeDaddy] Get balance error:', error);
      return {
        status: 'error',
        balance: '0',
        currency: 'INR',
      };
    }
  }

  /**
   * Check if client is configured
   */
  isConfigured(): boolean {
    return !!(this.config.apiKey && this.config.memberId);
  }
}

// Export singleton instance
export const rechargeDaddyClient = new RechargeDaddyClient();
