import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { walletTransactions, users } from '../../../../db/schema.js';
import { desc, sql, and, or, eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  try {
    // Get all wallet transactions with user details
    const transactions = await db
      .select()
      .from(walletTransactions)
      .leftJoin(users, eq(walletTransactions.userId, users.id))
      .orderBy(desc(walletTransactions.createdAt))
      .limit(100);

    // Group transfers (match debit and credit transactions)
    const transfers: any[] = [];
    const processedIds = new Set<number>();

    for (const row of transactions) {
      const txn = row.wallet_transactions;
      const user = row.users;
      
      if (processedIds.has(txn.id)) continue;

      // Check if this is a transfer (description contains "Transfer to" or "Transfer from")
      if (txn.description.includes('Transfer to') || txn.description.includes('Transfer from')) {
        // Extract the other user's name from description
        const match = txn.description.match(/Transfer (?:to|from) ([^-]+)/);
        if (match) {
          const otherUserName = match[1].trim();
          
          // Find the corresponding transaction
          const correspondingRow = transactions.find(
            (r) =>
              r.wallet_transactions.id !== txn.id &&
              !processedIds.has(r.wallet_transactions.id) &&
              r.wallet_transactions.amount === txn.amount &&
              r.wallet_transactions.type !== txn.type &&
              (r.wallet_transactions.description.includes(user?.fullName || '') ||
                txn.description.includes(r.users?.fullName || ''))
          );

          if (correspondingRow) {
            // This is a transfer pair
            const fromRow = txn.type === 'debit' ? row : correspondingRow;
            const toRow = txn.type === 'credit' ? row : correspondingRow;

            transfers.push({
              id: txn.id,
              fromUserId: fromRow.wallet_transactions.userId,
              toUserId: toRow.wallet_transactions.userId,
              amount: txn.amount,
              description: txn.description.split(' - ')[1] || txn.description,
              remarks: txn.remarks,
              createdAt: txn.createdAt,
              fromUser: {
                fullName: fromRow.users?.fullName || 'Unknown',
                userId: fromRow.users?.userId || '',
                mobile: fromRow.users?.mobile || '',
              },
              toUser: {
                fullName: toRow.users?.fullName || 'Unknown',
                userId: toRow.users?.userId || '',
                mobile: toRow.users?.mobile || '',
              },
            });

            processedIds.add(txn.id);
            processedIds.add(correspondingRow.wallet_transactions.id);
          }
        }
      }
    }

    res.json({
      success: true,
      data: transfers,
      count: transfers.length,
    });
  } catch (error: any) {
    console.error('Get transfers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transfers',
      error: error.message,
    });
  }
}
