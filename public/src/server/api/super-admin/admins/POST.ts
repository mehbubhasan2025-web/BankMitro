import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';
import { hashPassword } from '../../../../lib/auth.js';
import { generateUserId } from '../../../../lib/user-id-generator.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    // Check if user is super admin
    if (req.user!.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden: Super admin access required' });
    }

    const {
      email,
      password,
      fullName,
      mobile,
      brandId,
      businessName,
      gstNumber,
      panNumber,
      address,
      city,
      state,
      pincode,
      commissionPackageId,
    } = req.body;

    // Validate required fields
    if (!email || !password || !fullName || !mobile) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if email already exists
    const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate userId
    const userId = await generateUserId('admin');

    // Create admin user
    const result = await db.insert(users).values({
      userId,
      email,
      password: hashedPassword,
      role: 'admin',
      fullName,
      mobile,
      brandId: brandId || null,
      businessName: businessName || null,
      gstNumber: gstNumber || null,
      panNumber: panNumber || null,
      address: address || null,
      city: city || null,
      state: state || null,
      pincode: pincode || null,
      commissionPackageId: commissionPackageId || null,
      isActive: true,
      isVerified: true,
      walletBalance: '0.00',
      commissionRate: '0.00',
    });

    const insertId = Number(result[0].insertId);
    const newAdmin = await db.select().from(users).where(eq(users.id, insertId)).limit(1);

    return res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      admin: {
        id: newAdmin[0].id,
        email: newAdmin[0].email,
        fullName: newAdmin[0].fullName,
        mobile: newAdmin[0].mobile,
        brandId: newAdmin[0].brandId,
      },
    });
  } catch (error) {
    console.error('Create admin error:', error);
    return res.status(500).json({
      error: 'Failed to create admin',
      message: String(error),
    });
  }
}];
