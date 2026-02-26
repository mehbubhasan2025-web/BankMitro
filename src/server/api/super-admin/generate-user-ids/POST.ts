import type { Request, Response } from 'express';
import { verifyToken } from '../../../../lib/auth.js';
import { generateUserIdsForExistingUsers } from '../../../../lib/user-id-generator.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized - No token provided' 
      });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized - Invalid token' 
      });
    }

    // Verify user is super admin
    if (decoded.role !== 'super_admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized - Super Admin access required' 
      });
    }

    console.log('Starting user ID generation for existing users...');
    const result = await generateUserIdsForExistingUsers();

    if (result.errors.length > 0) {
      console.error('Errors during user ID generation:', result.errors);
    }

    res.json({
      success: true,
      message: `Generated user IDs for ${result.updated} users`,
      updated: result.updated,
      errors: result.errors,
    });
  } catch (error) {
    console.error('Error generating user IDs:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate user IDs',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
