/**
 * Bank Utilities - Browser-safe functions
 * These functions can be used in both frontend and backend
 */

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
    'Kotak Mahindra Bank': 'KKBK',
    'IndusInd Bank': 'INDB',
    'Yes Bank': 'YESB',
    'IDFC First Bank': 'IDFB',
    'Federal Bank': 'FDRL',
    'South Indian Bank': 'SIBL',
    'Karur Vysya Bank': 'KVBL',
    'City Union Bank': 'CIUB',
    'Dhanlaxmi Bank': 'DLXB',
    'RBL Bank': 'RATN',
    'Jammu & Kashmir Bank': 'JAKA',
    'Karnataka Bank': 'KARB',
    'Nainital Bank': 'NTBL',
    'Lakshmi Vilas Bank': 'LAVB',
    'Tamilnad Mercantile Bank': 'TMBL',
    'DCB Bank': 'DCBL',
    'Bandhan Bank': 'BDBL',
    'IDBI Bank': 'IBKL',
    'Saraswat Bank': 'SRCB',
    'Andhra Bank': 'ANDB',
    'Corporation Bank': 'CORP',
    'Oriental Bank of Commerce': 'ORBC',
    'Syndicate Bank': 'SYNB',
    'Vijaya Bank': 'VIJB',
    'Dena Bank': 'BKDN',
    'Allahabad Bank': 'ALLA',
    'United Bank of India': 'UTBI',
    // Add more banks as needed
  };
  return bankCodes[bankName] || '';
}

/**
 * Get all available banks
 */
export function getAllBanks(): string[] {
  return [
    'State Bank of India',
    'HDFC Bank',
    'ICICI Bank',
    'Axis Bank',
    'Punjab National Bank',
    'Bank of Baroda',
    'Canara Bank',
    'Union Bank of India',
    'Bank of India',
    'Indian Bank',
    'Central Bank of India',
    'Indian Overseas Bank',
    'UCO Bank',
    'Bank of Maharashtra',
    'Punjab & Sind Bank',
    'Kotak Mahindra Bank',
    'IndusInd Bank',
    'Yes Bank',
    'IDFC First Bank',
    'Federal Bank',
    'South Indian Bank',
    'Karur Vysya Bank',
    'City Union Bank',
    'Dhanlaxmi Bank',
    'RBL Bank',
    'Jammu & Kashmir Bank',
    'Karnataka Bank',
    'Nainital Bank',
    'Lakshmi Vilas Bank',
    'Tamilnad Mercantile Bank',
    'DCB Bank',
    'Bandhan Bank',
    'IDBI Bank',
    'Saraswat Bank',
    'Andhra Bank',
    'Corporation Bank',
    'Oriental Bank of Commerce',
    'Syndicate Bank',
    'Vijaya Bank',
    'Dena Bank',
    'Allahabad Bank',
    'United Bank of India',
  ];
}
