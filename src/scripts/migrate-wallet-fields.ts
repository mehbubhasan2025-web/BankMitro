import { db } from '../server/db/client.js';
import { sql } from 'drizzle-orm';

async function migrateWalletFields() {
  try {
    console.log('Adding commission and charge fields to wallet_transactions...');
    
    // Check if columns already exist
    const checkQuery = sql`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'wallet_transactions' 
      AND COLUMN_NAME IN ('commission_amount', 'charge_amount', 'created_by')
    `;
    
    const existingColumns: any = await db.execute(checkQuery);
    const columnNames = (existingColumns || []).map((row: any) => row.COLUMN_NAME || row.column_name);
    
    if (columnNames.includes('commission_amount')) {
      console.log('✓ commission_amount column already exists');
    } else {
      await db.execute(sql`ALTER TABLE wallet_transactions ADD COLUMN commission_amount DECIMAL(10,2) DEFAULT 0.00`);
      console.log('✓ Added commission_amount column');
    }
    
    if (columnNames.includes('charge_amount')) {
      console.log('✓ charge_amount column already exists');
    } else {
      await db.execute(sql`ALTER TABLE wallet_transactions ADD COLUMN charge_amount DECIMAL(10,2) DEFAULT 0.00`);
      console.log('✓ Added charge_amount column');
    }
    
    if (columnNames.includes('created_by')) {
      console.log('✓ created_by column already exists');
    } else {
      await db.execute(sql`ALTER TABLE wallet_transactions ADD COLUMN created_by INT`);
      console.log('✓ Added created_by column');
    }
    
    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrateWalletFields();
