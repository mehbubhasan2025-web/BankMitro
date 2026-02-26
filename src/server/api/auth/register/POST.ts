import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { hashPassword } from '../../../../lib/auth.js';
import { generateUserId } from '../../../../lib/user-id-generator.js';

export default async function handler(req: Request, res: Response) {
  try {
    const { email, password, fullName, mobile, role, businessName, commissionPackageId } = req.body;

    // Validate input
    if (!email || !password || !fullName || !mobile) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, full name, and mobile are required.',
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid email format.',
      });
    }

    // Validate mobile format (10 digits starting with 6-9)
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid mobile number. Must be 10 digits starting with 6-9.',
      });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long.',
      });
    }

    // Check if user already exists
    const existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'User with this email already exists.',
      });
    }

    // Hash password
    const hashedPassword = hashPassword(password);

    // Generate unique userId based on role
    const userRole = role || 'retailer';
    const userId = await generateUserId(userRole);

    // Create user
    const result = await db.insert(users).values({
      userId,
      email,
      password: hashedPassword,
      fullName,
      mobile,
      role: userRole,
      businessName: businessName || null,
      commissionPackageId: commissionPackageId || null,
      isActive: true,
      isVerified: false,
    });

    const insertId = Number(result[0].insertId);

    // Fetch created user
    const newUserList = await db.select().from(users).where(eq(users.id, insertId)).limit(1);
    const newUser = newUserList[0];

    return res.status(201).json({
      success: true,
      data: {
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
          fullName: newUser.fullName,
          mobile: newUser.mobile,
          businessName: newUser.businessName,
          isVerified: newUser.isVerified,
        },
      },
      message: 'Registration successful. Please login to continue.',
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to register',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
