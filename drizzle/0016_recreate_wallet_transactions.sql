-- Drop old wallet_transactions table
DROP TABLE IF EXISTS `wallet_transactions`;--> statement-breakpoint

-- Create new comprehensive wallet_transactions table
CREATE TABLE `wallet_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transaction_id` varchar(50) NOT NULL,
	`user_id` int NOT NULL,
	`type` enum('credit','debit','transfer_in','transfer_out','commission_earned','charge_deducted','refund','reversal') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`commission` decimal(10,2) NOT NULL DEFAULT '0.00',
	`charge` decimal(10,2) NOT NULL DEFAULT '0.00',
	`net_amount` decimal(10,2) NOT NULL,
	`balance_before` decimal(10,2) NOT NULL,
	`balance_after` decimal(10,2) NOT NULL,
	`related_user_id` int,
	`related_user_name` varchar(255),
	`related_user_mobile` varchar(15),
	`description` text,
	`remarks` text,
	`reference` varchar(100),
	`status` enum('pending','completed','failed','reversed') NOT NULL DEFAULT 'completed',
	`metadata` text,
	`action_by` int,
	`action_by_name` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `wallet_transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `wallet_transactions_transaction_id_unique` UNIQUE(`transaction_id`)
);--> statement-breakpoint

-- Create indexes for better query performance
CREATE INDEX `idx_wallet_transactions_user_id` ON `wallet_transactions` (`user_id`);--> statement-breakpoint
CREATE INDEX `idx_wallet_transactions_type` ON `wallet_transactions` (`type`);--> statement-breakpoint
CREATE INDEX `idx_wallet_transactions_status` ON `wallet_transactions` (`status`);--> statement-breakpoint
CREATE INDEX `idx_wallet_transactions_created_at` ON `wallet_transactions` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_wallet_transactions_related_user_id` ON `wallet_transactions` (`related_user_id`);
