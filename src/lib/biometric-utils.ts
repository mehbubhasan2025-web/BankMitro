/**
 * Biometric Image Processing Utilities
 * Functions for processing fingerprint and iris images captured via camera
 */

export interface ImageQuality {
  isValid: boolean;
  brightness: number;
  resolution: { width: number; height: number };
  fileSize: number;
  issues: string[];
}

/**
 * Compress and optimize image for API submission
 */
export function compressImage(
  base64Image: string,
  maxWidth: number = 800,
  maxHeight: number = 800,
  quality: number = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Calculate new dimensions while maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const compressedImage = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedImage);
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = base64Image;
  });
}

/**
 * Convert base64 to blob for file upload
 */
export function base64ToBlob(base64: string): Blob {
  const parts = base64.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: contentType });
}

/**
 * Get image dimensions from base64
 */
export function getImageDimensions(base64Image: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = base64Image;
  });
}

/**
 * Calculate image brightness (0-255)
 */
export function calculateBrightness(base64Image: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      let totalBrightness = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Calculate perceived brightness
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        totalBrightness += brightness;
      }

      const avgBrightness = totalBrightness / (data.length / 4);
      resolve(avgBrightness);
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = base64Image;
  });
}

/**
 * Validate image quality for biometric capture
 */
export async function validateImageQuality(
  base64Image: string,
  type: 'fingerprint' | 'iris'
): Promise<ImageQuality> {
  const issues: string[] = [];

  try {
    // Get dimensions
    const dimensions = await getImageDimensions(base64Image);

    // Check minimum resolution
    const minWidth = type === 'fingerprint' ? 300 : 400;
    const minHeight = type === 'fingerprint' ? 300 : 300;

    if (dimensions.width < minWidth || dimensions.height < minHeight) {
      issues.push(`Image resolution too low. Minimum: ${minWidth}x${minHeight}px`);
    }

    // Check brightness
    const brightness = await calculateBrightness(base64Image);

    if (brightness < 50) {
      issues.push('Image too dark. Please ensure good lighting.');
    } else if (brightness > 200) {
      issues.push('Image too bright. Reduce lighting or avoid direct light.');
    }

    // Check file size
    const blob = base64ToBlob(base64Image);
    const fileSize = blob.size;

    if (fileSize > 5 * 1024 * 1024) {
      // 5MB limit
      issues.push('Image file size too large. Please try again.');
    }

    return {
      isValid: issues.length === 0,
      brightness,
      resolution: dimensions,
      fileSize,
      issues,
    };
  } catch (error) {
    return {
      isValid: false,
      brightness: 0,
      resolution: { width: 0, height: 0 },
      fileSize: 0,
      issues: ['Failed to validate image quality'],
    };
  }
}

/**
 * Extract base64 data without prefix
 */
export function extractBase64Data(base64Image: string): string {
  if (base64Image.includes('base64,')) {
    return base64Image.split('base64,')[1];
  }
  return base64Image;
}

/**
 * Format image for Eko API submission
 */
export async function formatForEkoAPI(
  base64Image: string,
  type: 'FMR' | 'FIR'
): Promise<string> {
  // Compress image to reduce size
  const compressed = await compressImage(base64Image, 800, 800, 0.8);
  
  // Extract base64 data without prefix
  const base64Data = extractBase64Data(compressed);
  
  // For Eko API, we need to send the base64 data
  // The actual format depends on Eko's requirements
  // This is a placeholder - adjust based on Eko documentation
  return base64Data;
}

/**
 * Get file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
