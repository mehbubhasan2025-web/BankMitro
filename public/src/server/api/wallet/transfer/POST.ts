import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { users, transactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate } from '../../../../lib/auth-middleware.js';

export default [authenticate, async function handler(req: Request, res: Response) {
  try {
    // User is already authenticated by middleware
    const senderRole = req.user!.role;
    const senderId = req.user!.id;

    // Only distributors and retailers can transfer
    if (senderRole !== 'distributor' && senderRole !== 'retailer') {
      return res.status(403).json({ error: 'Forbidden: Only distributors and retailers can transfer funds' });
    }

    const { recipientId, amount, description } = req.body;

    // Validate input
    if (!recipientId || !amount) {
      return res.status(400).json({ error: 'Missing required fields: recipientId, amount' });
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    // Minimum transfer amount
    if (amountNum < 100) {
      return res.status(400).json({ error: 'Minimum transfer amount is ₹100' });
    }

    // Get sender details
    const sender = await db.select().from(users).where(eq(users.id, senderId)).limit(1);
    if (!sender || sender.length === 0) {
      return res.status(404).json({ error: 'Sender not found' });
    }

    const senderBalance = parseFloat(sender[0].walletBalance || '0');

    // Check sufficient balance
    if (senderBalance < amountNum) {
      return res.status(400).json({ 
        error: 'Insufficient balance',
        currentBalance: senderBalance,
        requestedAmount: amountNum
      });
    }

    // Get recipient details
    const recipient = await db.select().from(users).where(eq(users.id, recipientId)).limit(1);
    if (!recipient || recipient.length === 0) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    const recipientRole = recipient[0].role;

    // Validate transfer rules
    if (senderRole === 'distributor' && recipientRole !== 'retailer') {
      return res.status(400).json({ error: 'Distributors can only transfer to retailers' });
    }

    if (senderRole === 'retailer' && recipientRole !== 'retailer') {
      return res.status(400).json({ error: 'Retailers can only transfer to other retailers' });
    }

    // Prevent self-transfer
    if (senderId === recipientId) {
      return res.status(400).json({ error: 'Cannot transfer to yourself' });
    }

    const recipientBalance = parseFloat(recipient[0].walletBalance || '0');

    // Calculate new balances
    const newSenderBalance = senderBalance - amountNum;
    const newRecipientBalance = recipientBalance + amountNum;

    // Update sender balance
    await db.update(users)
      .set({ 
        walletBalance: newSenderBalance.toFixed(2),
        updatedAt: new Date()
      })
      .where(eq(users.id, senderId));

    // Update recipient balance
    await db.update(users)
      .set({ 
        walletBalance: newRecipientBalance.toFixed(2),
        updatedAt: new Date()
      })
      .where(eq(users.id, recipientId));

    // Create debit transaction for sender
    const referenceId = `TRF-${Date.now()}`;
    const senderTransactionData = {
      userId: senderId,
      type: 'wallet' as const,
      service: 'wallet_transfer_out',
      amount: amountNum.toFixed(2),
      status: 'success' as const,
      transactionId: `${referenceId}-OUT`,
      externalRef: referenceId,
      metadata: JSON.stringify({ description: description || `Transfer to ${recipient[0].fullName}`, balanceAfter: newSenderBalance.toFixed(2), recipientId }),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.insert(transactions).values(senderTransactionData);

    // Create credit transaction for recipient
    const recipientTransactionData = {
      userId: recipientId,
      type: 'wallet' as const,
      service: 'wallet_transfer_in',
      amount: amountNum.toFixed(2),
      status: 'success' as const,
      transactionId: `${referenceId}-IN`,
      externalRef: referenceId,
      metadata: JSON.stringify({ description: description || `Transfer from ${sender[0].fullName}`, balanceAfter: newRecipientBalance.toFixed(2), senderId }),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.insert(transactions).values(recipientTransactionData);

    return res.status(200).json({
      success: true,
      message: `Successfully transferred ₹${amountNum} to ${recipient[0].fullName}`,
      transfer: {
        referenceId,
        amount: amountNum,
        sender: {
          id: sender[0].id,
          name: sender[0].fullName,
          previousBalance: senderBalance,
          newBalance: newSenderBalance
        },
        recipient: {
          id: recipient[0].id,
          name: recipient[0].fullName,
          previousBalance: recipientBalance,
          newBalance: newRecipientBalance
        },
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Wallet transfer error:', error);
    return res.status(500).json({ 
      error: 'Failed to process wallet transfer',
      message: String(error)
    });
  }
}];
