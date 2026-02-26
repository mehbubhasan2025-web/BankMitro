import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { users, walletTransactions } from '../../../../db/schema.js';
import { eq, sql } from 'drizzle-orm';
import { verifyToken } from '../../../../../lib/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    // Verify Super Admin authentication
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized - No token provided' });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded || decoded.role !== 'super_admin') {
      return res.status(403).json({ error: 'Forbidden - Super Admin access required' });
    }

    const { userId, type, amount, description, commissionAmount = 0, chargeAmount = 0 } = req.body;

    // Validation
    if (!userId || !type || !amount) {
      return res.status(400).json({ error: 'Missing required fields: userId, type, amount' });
    }

    if (!['credit', 'debit'].includes(type)) {
      return res.status(400).json({ error: 'Invalid transaction type. Must be credit or debit' });
    }

    const transactionAmount = parseFloat(amount);
    const commission = parseFloat(commissionAmount.toString());
    const charge = parseFloat(chargeAmount.toString());

    if (isNaN(transactionAmount) || transactionAmount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    if (isNaN(commission) || commission < 0) {
      return res.status(400).json({ error: 'Invalid commission amount' });
    }

    if (isNaN(charge) || charge < 0) {
      return res.status(400).json({ error: 'Invalid charge amount' });
    }

    // Get user
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const currentBalance = parseFloat(user.walletBalance?.toString() || '0');

    // Calculate new balance
    let newBalance: number;
    if (type === 'credit') {
      // Credit: Add amount, subtract charge, add commission
      newBalance = currentBalance + transactionAmount - charge + commission;
    } else {
      // Debit: Subtract amount, subtract charge, add commission
      if (currentBalance < transactionAmount + charge) {
        return res.status(400).json({ error: 'Insufficient balance' });
      }
      newBalance = currentBalance - transactionAmount - charge + commission;
    }

    // Update user balance
    await db
      .update(users)
      .set({ walletBalance: sql`${newBalance}` })
      .where(eq(users.id, userId));

    // Create wallet transaction record
    const result = await db.insert(walletTransactions).values({
      userId: userId,
      type: type,
      amount: sql`${transactionAmount}`,
      balanceBefore: sql`${currentBalance}`,
      balanceAfter: sql`${newBalance}`,
      description: description || `${type === 'credit' ? 'Credit' : 'Debit'} by Super Admin`,
      commissionAmount: sql`${commission}`,
      chargeAmount: sql`${charge}`,
      createdBy: decoded.userId,
    });

    const insertId = Number(result[0].insertId);

    // Fetch the created transaction
    const [transaction] = await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.id, insertId))
      .limit(1);

    return res.status(200).json({
      success: true,
      message: `Successfully ${type === 'credit' ? 'credited' : 'debited'} ₹${transactionAmount}`,
      transaction: {
        ...transaction,
        balanceBefore: currentBalance,
        balanceAfter: newBalance,
        commissionAmount: commission,
        chargeAmount: charge,
      },
      user: {
        id: user.id,
        fullName: user.fullName,
        mobileNumber: user.mobileNumber,
        previousBalance: currentBalance,
        newBalance: newBalance,
      },
    });
  } catch (error) {
    console.error('Wallet transaction error:', error);
    return res.status(500).json({
      error: 'Failed to process wallet transaction',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
