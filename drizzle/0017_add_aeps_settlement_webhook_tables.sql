-- Add AEPS Transactions Table
CREATE TABLE `aeps_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transaction_id` varchar(50) NOT NULL,
	`user_id` int NOT NULL,
	`user_name` varchar(255) NOT NULL,
	`user_mobile` varchar(15) NOT NULL,
	`transaction_type` enum('cash_withdrawal','balance_enquiry','mini_statement','aadhaar_pay','cash_deposit') NOT NULL,
	`customer_aadhaar` varchar(12) NOT NULL,
	`customer_mobile` varchar(15) NOT NULL,
	`customer_name` varchar(255),
	`bank_name` varchar(100),
	`bank_iin` varchar(6),
	`amount` decimal(10,2) NOT NULL,
	`commission` decimal(10,2) NOT NULL DEFAULT '0.00',
	`charge` decimal(10,2) NOT NULL DEFAULT '0.00',
	`net_amount` decimal(10,2) NOT NULL,
	`available_balance` decimal(10,2),
	`ledger_balance` decimal(10,2),
	`status` enum('pending','success','failed','reversed') NOT NULL DEFAULT 'pending',
	`provider_name` varchar(50) NOT NULL DEFAULT 'EKO',
	`provider_transaction_id` varchar(100),
	`provider_reference_id` varchar(100),
	`provider_response` text,
	`biometric_data` text,
	`device_info` text,
	`is_settled` boolean NOT NULL DEFAULT false,
	`settlement_id` int,
	`settled_at` timestamp,
	`error_code` varchar(50),
	`error_message` text,
	`metadata` text,
	`remarks` text,
	`ip_address` varchar(45),
	`location` varchar(255),
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `aeps_transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `aeps_transactions_transaction_id_unique` UNIQUE(`transaction_id`)
);
--> statement-breakpoint
CREATE INDEX `user_id_idx` ON `aeps_transactions` (`user_id`);
--> statement-breakpoint
CREATE INDEX `transaction_id_idx` ON `aeps_transactions` (`transaction_id`);
--> statement-breakpoint
CREATE INDEX `status_idx` ON `aeps_transactions` (`status`);
--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `aeps_transactions` (`created_at`);
--> statement-breakpoint

-- Add Provider Credentials Table
CREATE TABLE `provider_credentials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`provider_name` enum('EKO','RECHARGEDADDY','FINO','PAYTM') NOT NULL,
	`environment` enum('sandbox','production') NOT NULL DEFAULT 'sandbox',
	`api_key` varchar(500) NOT NULL,
	`api_secret` varchar(500),
	`developer_id` varchar(255),
	`initiator_id` varchar(255),
	`member_id` varchar(255),
	`base_url` varchar(500) NOT NULL,
	`webhook_url` varchar(500),
	`is_active` boolean NOT NULL DEFAULT true,
	`last_used_at` timestamp,
	`metadata` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `provider_credentials_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint

-- Add Settlement Requests Table
CREATE TABLE `settlement_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`settlement_id` varchar(50) NOT NULL,
	`user_id` int NOT NULL,
	`user_name` varchar(255) NOT NULL,
	`user_mobile` varchar(15) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`charge` decimal(10,2) NOT NULL DEFAULT '0.00',
	`net_amount` decimal(10,2) NOT NULL,
	`account_number` varchar(50) NOT NULL,
	`ifsc_code` varchar(11) NOT NULL,
	`account_holder_name` varchar(255) NOT NULL,
	`bank_name` varchar(100),
	`status` enum('pending','processing','completed','failed','rejected') NOT NULL DEFAULT 'pending',
	`processed_by` int,
	`processed_by_name` varchar(255),
	`processed_at` timestamp,
	`utr_number` varchar(50),
	`payment_mode` enum('neft','rtgs','imps','upi'),
	`rejection_reason` text,
	`metadata` text,
	`remarks` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `settlement_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `settlement_requests_settlement_id_unique` UNIQUE(`settlement_id`)
);
--> statement-breakpoint
CREATE INDEX `user_id_idx` ON `settlement_requests` (`user_id`);
--> statement-breakpoint
CREATE INDEX `status_idx` ON `settlement_requests` (`status`);
--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `settlement_requests` (`created_at`);
--> statement-breakpoint

-- Add Payouts Table
CREATE TABLE `payouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`payout_id` varchar(50) NOT NULL,
	`settlement_id` int NOT NULL,
	`settlement_ref_id` varchar(50) NOT NULL,
	`user_id` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`charge` decimal(10,2) NOT NULL DEFAULT '0.00',
	`net_amount` decimal(10,2) NOT NULL,
	`account_number` varchar(50) NOT NULL,
	`ifsc_code` varchar(11) NOT NULL,
	`account_holder_name` varchar(255) NOT NULL,
	`status` enum('initiated','processing','completed','failed') NOT NULL DEFAULT 'initiated',
	`provider_name` varchar(50),
	`provider_transaction_id` varchar(100),
	`provider_response` text,
	`utr_number` varchar(50),
	`error_code` varchar(50),
	`error_message` text,
	`metadata` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	`completed_at` timestamp,
	CONSTRAINT `payouts_id` PRIMARY KEY(`id`),
	CONSTRAINT `payouts_payout_id_unique` UNIQUE(`payout_id`)
);
--> statement-breakpoint

-- Add Webhook Logs Table
CREATE TABLE `webhook_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhook_id` varchar(50) NOT NULL,
	`provider_name` varchar(50) NOT NULL,
	`webhook_type` varchar(100) NOT NULL,
	`method` varchar(10) NOT NULL,
	`url` varchar(500) NOT NULL,
	`headers` text,
	`body` text,
	`query_params` text,
	`response_status` int NOT NULL,
	`response_body` text,
	`is_processed` boolean NOT NULL DEFAULT false,
	`processed_at` timestamp,
	`processing_error` text,
	`related_transaction_id` varchar(50),
	`related_transaction_type` varchar(50),
	`ip_address` varchar(45),
	`user_agent` varchar(500),
	`metadata` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `webhook_logs_id` PRIMARY KEY(`id`),
	CONSTRAINT `webhook_logs_webhook_id_unique` UNIQUE(`webhook_id`)
);
--> statement-breakpoint
CREATE INDEX `provider_name_idx` ON `webhook_logs` (`provider_name`);
--> statement-breakpoint
CREATE INDEX `is_processed_idx` ON `webhook_logs` (`is_processed`);
--> statement-breakpoint
CREATE INDEX `created_at_idx` ON `webhook_logs` (`created_at`);
