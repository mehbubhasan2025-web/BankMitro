import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword } from '../../../../lib/auth.js';
import { verifyToken } from '../../../../lib/auth.js';
import { generateUserId } from '../../../../lib/user-id-generator.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Verify admin authentication
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden - Admin access required' });
    }

    const adminId = decoded.userId;

    const { 
      email, 
      password, 
      fullName, 
      mobile, 
      role, 
      businessName, 
      gstNumber,
      panNumber,
      address,
      city,
      state,
      pincode,
      commissionPackageId,
      walletBalance 
    } = req.body;

    // Validate required fields
    if (!email || !password || !fullName || !mobile || !role) {
      return res.status(400).json({
        error: 'Email, password, full name, mobile, and role are required.',
      });
    }

    // Admin can only create distributors and retailers
    if (role !== 'distributor' && role !== 'retailer') {
      return res.status(403).json({
        error: 'Admin can only create distributors and retailers.',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }

    // Validate mobile format (10 digits starting with 6-9)
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      return res.status(400).json({
        error: 'Invalid mobile number. Must be 10 digits starting with 6-9.',
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters long.',
      });
    }

    // Check if user already exists
    const existingUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUsers.length > 0) {
      return res.status(409).json({ error: 'User with this email already exists.' });
    }

    // Check mobile number
    const existingMobile = await db
      .select()
      .from(users)
      .where(eq(users.mobile, mobile))
      .limit(1);

    if (existingMobile.length > 0) {
      return res.status(409).json({ error: 'User with this mobile number already exists.' });
    }

    // Hash password
    const hashedPassword = hashPassword(password);

    // Get admin's brandId to assign to new user
    const adminList = await db
      .select()
      .from(users)
      .where(eq(users.id, adminId))
      .limit(1);

    const admin = adminList[0];
    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    // Create user with initial wallet balance
    const initialBalance = walletBalance ? parseFloat(walletBalance.toString()) : 0;

    // Generate userId
    const userId = await generateUserId(role);

    const result = await db.insert(users).values({
      userId,
      email,
      password: hashedPassword,
      fullName,
      mobile,
      role,
      businessName: businessName || null,
      gstNumber: gstNumber || null,
      panNumber: panNumber || null,
      address: address || null,
      city: city || null,
      state: state || null,
      pincode: pincode || null,
      commissionPackageId: commissionPackageId || null,
      parentId: adminId, // Set admin as parent
      brandId: admin.brandId, // Inherit admin's brand
      walletBalance: initialBalance.toFixed(2),
      isActive: true,
      isVerified: false,
    });

    const insertId = Number(result[0].insertId);

    // Fetch created user
    const newUserList = await db
      .select()
      .from(users)
      .where(eq(users.id, insertId))
      .limit(1);

    const newUser = newUserList[0];

    console.log('User created by admin:', {
      adminId,
      newUserId: newUser.id,
      role: newUser.role,
      walletBalance: newUser.walletBalance,
    });

    return res.status(201).json({
      success: true,
      data: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        fullName: newUser.fullName,
        mobile: newUser.mobile,
        businessName: newUser.businessName,
        walletBalance: newUser.walletBalance,
        isActive: newUser.isActive,
        isVerified: newUser.isVerified,
        createdAt: newUser.createdAt,
      },
      message: 'User created successfully',
    });
  } catch (error) {
    console.error('Create User Error:', error);
    return res.status(500).json({
      error: 'Failed to create user',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
