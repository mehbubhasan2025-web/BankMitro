import type { Request, Response } from 'express';
import { db } from '../../../../../db/client.js';
import { brands } from '../../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../../../lib/auth-middleware.js';
import crypto from 'crypto';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
      }

      const brandId = parseInt(req.params.brandId);

      if (isNaN(brandId)) {
        return res.status(400).json({ error: 'Invalid brand ID' });
      }

      // Fetch brand with Eko credentials
      const brand = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1);

      if (brand.length === 0) {
        return res.status(404).json({ error: 'Brand not found' });
      }

      const brandData = brand[0];

      // Check if Eko credentials are configured
      if (
        !brandData.ekoDeveloperKey ||
        !brandData.ekoSecretKey ||
        !brandData.ekoInitiatorId ||
        !brandData.ekoUserCode
      ) {
        return res.status(400).json({
          error: 'Eko API credentials not configured for this brand',
        });
      }

      // Test Eko API connection by making a simple API call
      // Using the balance check endpoint as a test
      const timestamp = Date.now().toString();

      // Create HMAC signature
      const message = `${brandData.ekoDeveloperKey}${timestamp}`;
      const secret = brandData.ekoSecretKey;
      const signature = crypto.createHmac('sha256', secret).update(message).digest('hex');

      // Make test API call to Eko
      const ekoResponse = await fetch(
        `https://api.eko.in:25002/ekoicici/v1/user/balance?initiator_id=${brandData.ekoInitiatorId}&user_code=${brandData.ekoUserCode}`,
        {
          method: 'GET',
          headers: {
            'developer_key': brandData.ekoDeveloperKey,
            'secret-key': brandData.ekoSecretKey,
            'secret-key-timestamp': timestamp,
            'signature': signature,
          },
        }
      );

      const ekoData = await ekoResponse.json();

      // Check if the response indicates success
      if (ekoResponse.ok && ekoData.response_status_id === 0) {
        return res.status(200).json({
          success: true,
          message: `Connection successful. Balance: ₹${ekoData.data?.available_balance || 0}`,
          data: {
            balance: ekoData.data?.available_balance,
            userCode: brandData.ekoUserCode,
            timestamp: new Date().toISOString(),
          },
        });
      } else {
        return res.status(200).json({
          success: false,
          error: ekoData.message || 'Connection test failed',
          details: ekoData,
        });
      }
    } catch (error) {
      console.error('Eko connection test error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to test Eko API connection',
        message: String(error),
      });
    }
  },
];
