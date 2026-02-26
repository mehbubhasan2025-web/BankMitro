import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { brands, users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { hashPassword } from '../../../../lib/auth.js';
import { generateUserId } from '../../../../lib/user-id-generator.js';

export default [
  authenticate,
  async function handler(req: Request, res: Response) {
    try {
      // Check if user is super admin
      if (req.user!.role !== 'super_admin') {
        return res.status(403).json({ error: 'Forbidden: Super admin access required' });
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
        // Admin auto-creation fields
        adminEmail,
        adminPassword,
        adminFullName,
        adminMobile,
      } = req.body;

      // Validate required fields
      if (!brandName || !businessName) {
        return res.status(400).json({ error: 'Brand name and business name are required' });
      }

      // Validate admin fields if provided
      if (adminEmail || adminPassword || adminFullName || adminMobile) {
        if (!adminEmail || !adminPassword || !adminFullName || !adminMobile) {
          return res.status(400).json({ 
            error: 'All admin fields are required (email, password, full name, mobile)' 
          });
        }

        // Check if admin email already exists
        const existingAdmin = await db
          .select()
          .from(users)
          .where(eq(users.email, adminEmail))
          .limit(1);
        if (existingAdmin.length > 0) {
          return res.status(400).json({ error: 'Admin email already exists' });
        }
      }

      // Check if domain already exists (if provided)
      if (domain) {
        const existingBrand = await db
          .select()
          .from(brands)
          .where(eq(brands.domain, domain))
          .limit(1);
        if (existingBrand.length > 0) {
          return res.status(400).json({ error: 'Domain already exists' });
        }
      }

      // Create brand
      const brandResult = await db.insert(brands).values({
        brandName,
        businessName,
        domain: domain || null,
        logoUrl: logoUrl || null,
        faviconUrl: faviconUrl || null,
        primaryColor: primaryColor || '#3B82F6',
        secondaryColor: secondaryColor || '#10B981',
        supportEmail: supportEmail || null,
        supportPhone: supportPhone || null,
        address: address || null,
        ekoDeveloperKey: ekoDeveloperKey || null,
        ekoSecretKey: ekoSecretKey || null,
        ekoInitiatorId: ekoInitiatorId || null,
        ekoUserCode: ekoUserCode || null,
        isActive: true,
      });

      const brandId = Number(brandResult[0].insertId);
      const newBrand = await db.select().from(brands).where(eq(brands.id, brandId)).limit(1);

      let adminCreated = null;

      // Auto-create admin if credentials provided
      if (adminEmail && adminPassword && adminFullName && adminMobile) {
        try {
          const hashedPassword = await hashPassword(adminPassword);
          const adminUserId = await generateUserId('admin');

          const adminResult = await db.insert(users).values({
            userId: adminUserId,
            email: adminEmail,
            password: hashedPassword,
            role: 'admin',
            fullName: adminFullName,
            mobile: adminMobile,
            brandId: brandId,
            businessName: businessName,
            isActive: true,
            isVerified: true,
            walletBalance: '0.00',
            commissionRate: '0.00',
          });

          const adminId = Number(adminResult[0].insertId);
          const newAdmin = await db.select().from(users).where(eq(users.id, adminId)).limit(1);

          adminCreated = {
            id: newAdmin[0].id,
            email: newAdmin[0].email,
            fullName: newAdmin[0].fullName,
            mobile: newAdmin[0].mobile,
          };

          console.log(`✅ Brand admin auto-created: ${adminEmail} for brand ${brandName} (ID: ${brandId})`);
        } catch (adminError) {
          console.error('Failed to auto-create admin:', adminError);
          // Don't fail the brand creation if admin creation fails
        }
      }

      return res.status(201).json({
        success: true,
        message: adminCreated 
          ? 'Brand and admin created successfully' 
          : 'Brand created successfully',
        brand: newBrand[0],
        admin: adminCreated,
      });
    } catch (error) {
      console.error('Create brand error:', error);
      return res.status(500).json({
        error: 'Failed to create brand',
        message: String(error),
      });
    }
  },
];
