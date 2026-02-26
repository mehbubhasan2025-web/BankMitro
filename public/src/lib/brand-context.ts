/**
 * Brand Context Utility
 * Detects and loads brand configuration based on domain or brand ID
 */

export interface BrandConfig {
  id: number;
  brandName: string;
  businessName: string;
  domain: string | null;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  supportEmail: string | null;
  supportPhone: string | null;
  address: string | null;
}

let cachedBrand: BrandConfig | null = null;

/**
 * Get brand configuration by domain
 */
export async function getBrandByDomain(domain: string): Promise<BrandConfig | null> {
  try {
    const response = await fetch(`/api/brands/by-domain?domain=${encodeURIComponent(domain)}`);
    if (!response.ok) return null;
    
    const data = await response.json();
    return data.brand || null;
  } catch (error) {
    console.error('Failed to fetch brand by domain:', error);
    return null;
  }
}

/**
 * Get current brand based on hostname
 */
export async function getCurrentBrand(): Promise<BrandConfig | null> {
  if (cachedBrand) return cachedBrand;

  const hostname = window.location.hostname;
  
  // Skip brand detection for localhost and preview URLs
  if (hostname === 'localhost' || hostname.includes('preview.')) {
    return null;
  }

  const brand = await getBrandByDomain(hostname);
  if (brand) {
    cachedBrand = brand;
  }
  
  return brand;
}

/**
 * Apply brand theme colors to the page
 */
export function applyBrandTheme(brand: BrandConfig) {
  const root = document.documentElement;
  
  // Convert hex to HSL for CSS variables
  const primaryHSL = hexToHSL(brand.primaryColor);
  const secondaryHSL = hexToHSL(brand.secondaryColor);
  
  root.style.setProperty('--primary', primaryHSL);
  root.style.setProperty('--secondary', secondaryHSL);
  
  // Update favicon if provided
  if (brand.faviconUrl) {
    const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (favicon) {
      favicon.href = brand.faviconUrl;
    }
  }
  
  // Update page title
  document.title = brand.brandName;
}

/**
 * Convert hex color to HSL format for CSS variables
 */
function hexToHSL(hex: string): string {
  // Remove # if present
  hex = hex.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }
  
  h = Math.round(h * 360);
  s = Math.round(s * 100);
  const lPercent = Math.round(l * 100);
  
  return `${h} ${s}% ${lPercent}%`;
}

/**
 * Clear cached brand (useful for testing)
 */
export function clearBrandCache() {
  cachedBrand = null;
}
