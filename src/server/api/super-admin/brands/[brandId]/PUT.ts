import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { brands } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../../lib/auth-middleware.js';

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

      const {
        brandName,
        businessName,
        domain,
        logoUrl,
        faviconUrl,
        primaryColor,
        secondaryColor,
        supportEmail,
        supportPhone,
        address,
        ekoDeveloperKey,
        ekoSecretKey,
        ekoInitiatorId,
        ekoUserCode,
      } = req.body;

      // Check if brand exists
      const existingBrand = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1);

      if (existingBrand.length === 0) {
        return res.status(404).json({ error: 'Brand not found' });
      }

      // Check if domain is being changed and if it already exists
      if (domain && domain !== existingBrand[0].domain) {
        const domainCheck = await db
          .select()
          .from(brands)
          .where(eq(brands.domain, domain))
          .limit(1);
        if (domainCheck.length > 0) {
          return res.status(400).json({ error: 'Domain already exists' });
        }
      }

      // Update brand
      await db
        .update(brands)
        .set({
          brandName: brandName || existingBrand[0].brandName,
          businessName: businessName || existingBrand[0].businessName,
          domain: domain || null,
          logoUrl: logoUrl || null,
          faviconUrl: faviconUrl || null,
          primaryColor: primaryColor || existingBrand[0].primaryColor,
          secondaryColor: secondaryColor || existingBrand[0].secondaryColor,
          supportEmail: supportEmail || null,
          supportPhone: supportPhone || null,
          address: address || null,
          ekoDeveloperKey: ekoDeveloperKey || null,
          ekoSecretKey: ekoSecretKey || null,
          ekoInitiatorId: ekoInitiatorId || null,
          ekoUserCode: ekoUserCode || null,
          updatedAt: new Date(),
        })
        .where(eq(brands.id, brandId));

      const updatedBrand = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1);

      return res.status(200).json({
        success: true,
        message: 'Brand updated successfully',
        brand: updatedBrand[0],
      });
    } catch (error) {
      console.error('Update brand error:', error);
      return res.status(500).json({
        error: 'Failed to update brand',
        message: String(error),
      });
    }
  },
];
