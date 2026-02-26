CREATE TABLE `commission_ledger` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`transaction_id` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`type` enum('earned','paid') NOT NULL,
	`balance_before` decimal(10,2) NOT NULL,
	`balance_after` decimal(10,2) NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `commission_ledger_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`token` varchar(500) NOT NULL,
	`expires_at` timestamp NOT NULL,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `sessions_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`type` enum('aeps','dmt','bbps','cms','recharge','pancard','wallet') NOT NULL,
	`service` varchar(50) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`fee` decimal(10,2) NOT NULL DEFAULT '0.00',
	`commission` decimal(10,2) NOT NULL DEFAULT '0.00',
	`status` enum('pending','success','failed','reversed') NOT NULL DEFAULT 'pending',
	`transaction_id` varchar(100) NOT NULL,
	`external_ref` varchar(100),
	`metadata` text,
	`remarks` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_transaction_id_unique` UNIQUE(`transaction_id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`password` varchar(255) NOT NULL,
	`role` enum('admin','master_distributor','distributor','retailer') NOT NULL DEFAULT 'retailer',
	`full_name` varchar(255) NOT NULL,
	`mobile` varchar(15) NOT NULL,
	`business_name` varchar(255),
	`gst_number` varchar(15),
	`pan_number` varchar(10),
	`address` text,
	`city` varchar(100),
	`state` varchar(100),
	`pincode` varchar(6),
	`wallet_balance` decimal(10,2) NOT NULL DEFAULT '0.00',
	`commission_rate` decimal(5,2) NOT NULL DEFAULT '0.00',
	`parent_id` int,
	`is_active` boolean NOT NULL DEFAULT true,
	`is_verified` boolean NOT NULL DEFAULT false,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `wallet_transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`type` enum('credit','debit') NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`balance_before` decimal(10,2) NOT NULL,
	`balance_after` decimal(10,2) NOT NULL,
	`transaction_id` int,
	`description` text,
	`remarks` text,
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `wallet_transactions_id` PRIMARY KEY(`id`)
);
