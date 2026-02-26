import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword } from '../../../../lib/auth.js';
import { generateUserId } from '../../../../lib/user-id-generator.js';
import { verifyToken } from '../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Verify distributor authentication
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'distributor') {
      return res.status(403).json({ error: 'Forbidden - Distributor access required' });
    }

    const distributorId = decoded.userId;

    const { 
      email, 
      password, 
      fullName, 
      mobile, 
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
    if (!email || !password || !fullName || !mobile) {
      return res.status(400).json({
        error: 'Email, password, full name, and mobile are required.',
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

    // Get distributor's brandId to assign to new retailer
    const distributorList = await db
      .select()
      .from(users)
      .where(eq(users.id, distributorId))
      .limit(1);

    const distributor = distributorList[0];
    if (!distributor) {
      return res.status(404).json({ error: 'Distributor not found' });
    }

    // Create retailer with initial wallet balance
    const initialBalance = walletBalance ? parseFloat(walletBalance.toString()) : 0;

    // Generate userId
    const userId = await generateUserId('retailer');

    const result = await db.insert(users).values({
      userId,
      email,
      password: hashedPassword,
      fullName,
      mobile,
      role: 'retailer', // Distributor can only create retailers
      businessName: businessName || null,
      gstNumber: gstNumber || null,
      panNumber: panNumber || null,
      address: address || null,
      city: city || null,
      state: state || null,
      pincode: pincode || null,
      commissionPackageId: commissionPackageId || null,
      parentId: distributorId, // Set distributor as parent
      brandId: distributor.brandId, // Inherit distributor's brand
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

    console.log('Retailer created by distributor:', {
      distributorId,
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
      message: 'Retailer created successfully',
    });
  } catch (error) {
    console.error('Create Retailer Error:', error);
    return res.status(500).json({
      error: 'Failed to create retailer',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
