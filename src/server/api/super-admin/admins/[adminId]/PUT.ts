import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { hashPassword } from '../../../../../lib/auth.js';
import { authenticate } from '../../../../../lib/auth-middleware.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    const adminId = parseInt(req.params.adminId);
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
      isActive,
      commissionPackageId,
    } = req.body;

    console.log('PUT /api/super-admin/admins/:adminId - Request:', {
      adminId,
      body: req.body,
      user: req.user?.email
    });

    if (isNaN(adminId)) {
      return res.status(400).json({ error: 'Invalid admin ID' });
    }

    // Check if admin exists and is an admin role
    const existingAdmin = await db
      .select()
      .from(users)
      .where(and(eq(users.id, adminId), eq(users.role, 'admin')))
      .limit(1);

    if (existingAdmin.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== existingAdmin[0].email) {
      const emailExists = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (emailExists.length > 0) {
        return res.status(400).json({ error: 'Email already in use' });
      }
    }

    // Prepare update data
    const updateData: any = {};

    if (email) updateData.email = email;
    if (fullName) updateData.fullName = fullName;
    if (mobile) updateData.mobile = mobile;
    if (brandId !== undefined) updateData.brandId = brandId || null;
    if (businessName !== undefined) updateData.businessName = businessName;
    if (gstNumber !== undefined) updateData.gstNumber = gstNumber;
    if (panNumber !== undefined) updateData.panNumber = panNumber;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (pincode !== undefined) updateData.pincode = pincode;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;
    if (commissionPackageId !== undefined) updateData.commissionPackageId = commissionPackageId || null;

    // Hash password if provided
    if (password) {
      const hashedPassword = await hashPassword(password);
      updateData.password = hashedPassword;
    }

    updateData.updatedAt = new Date();

    console.log('Updating admin with data:', updateData);

    // Update admin
    await db.update(users).set(updateData).where(eq(users.id, adminId));

    console.log('Admin updated successfully, fetching updated data...');

    // Fetch updated admin
    const updatedAdmin = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        mobile: users.mobile,
        brandId: users.brandId,
        walletBalance: users.walletBalance,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, adminId))
      .limit(1);

    return res.status(200).json({
      success: true,
      message: 'Admin updated successfully',
      admin: updatedAdmin[0],
    });
  } catch (error) {
    console.error('Update admin error:', error);
    return res.status(500).json({
      error: 'Failed to update admin',
      message: String(error),
    });
  }
}];
