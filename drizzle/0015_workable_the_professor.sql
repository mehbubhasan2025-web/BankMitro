ALTER TABLE `wallet_transactions` ADD `commission_amount` decimal(10,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `wallet_transactions` ADD `charge_amount` decimal(10,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE `wallet_transactions` ADD `created_by` int;