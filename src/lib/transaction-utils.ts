/**
 * Generate a unique transaction ID
 * Format: TXN + YYYYMMDD + HHMMSS + Random6Digits
 * Example: TXN20260127190530123456
 */
export function generateTransactionId(): string {
  const now = new Date();
  
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  // Generate 6 random digits
  const random = Math.floor(100000 + Math.random() * 900000);
  
  return `TXN${year}${month}${day}${hours}${minutes}${seconds}${random}`;
}

/**
 * Format timestamp for receipt display
 * Example: "27 Jan 2026, 07:05 PM"
 */
export function formatReceiptTimestamp(date: Date = new Date()): string {
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'short' });
  const year = date.getFullYear();
  const time = date.toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  
  return `${day} ${month} ${year}, ${time}`;
}

/**
 * Format amount for display
 * Example: "1000" -> "1,000.00"
 */
export function formatAmount(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Parse API response and extract transaction details
 */
export function parseApiTransactionId(response: any): string | undefined {
  // Common API response fields for transaction IDs
  return (
    response?.txnid ||
    response?.transaction_id ||
    response?.transactionId ||
    response?.tid ||
    response?.reference_id ||
    response?.referenceId ||
    response?.data?.txnid ||
    response?.data?.transaction_id ||
    undefined
  );
}

/**
 * Extract available balance from AEPS response
 */
export function parseAvailableBalance(response: any): string | undefined {
  // Common AEPS response fields for balance
  const balance =
    response?.balance ||
    response?.available_balance ||
    response?.availableBalance ||
    response?.data?.balance ||
    response?.data?.available_balance ||
    undefined;
  
  if (balance) {
    return formatAmount(balance);
  }
  
  return undefined;
}
