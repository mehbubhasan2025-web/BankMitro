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
CREATE TABLE `commission_slabs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_type` enum('aeps','dmt','bbps','cms','recharge','pancard') NOT NULL,
	`user_role` enum('admin','master_distributor','distributor','retailer') NOT NULL,
	`min_amount` decimal(10,2) NOT NULL,
	`max_amount` decimal(10,2) NOT NULL,
	`rate_type` enum('percentage','flat') NOT NULL,
	`rate_value` decimal(10,2) NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `commission_slabs_id` PRIMARY KEY(`id`)
);
ALTER TABLE `users` ADD `aeps_activated` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `aeps_last_auth_date` varchar(10);--> statement-breakpoint
ALTER TABLE `users` ADD `eko_user_code` varchar(100);CREATE TABLE `brands` (
	`id` int AUTO_INCREMENT NOT NULL,
	`brand_name` varchar(255) NOT NULL,
	`business_name` varchar(255) NOT NULL,
	`domain` varchar(255),
	`logo_url` varchar(500),
	`favicon_url` varchar(500),
	`primary_color` varchar(7) DEFAULT '#3B82F6',
	`secondary_color` varchar(7) DEFAULT '#10B981',
	`support_email` varchar(255),
	`support_phone` varchar(15),
	`address` text,
	`eko_developer_key` varchar(255),
	`eko_secret_key` varchar(255),
	`eko_initiator_id` varchar(100),
	`eko_user_code` varchar(100),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `brands_id` PRIMARY KEY(`id`),
	CONSTRAINT `brands_domain_unique` UNIQUE(`domain`)
);
--> statement-breakpoint
CREATE TABLE `commission_config` (
	`id` int AUTO_INCREMENT NOT NULL,
	`admin_id` int NOT NULL,
	`service_type` enum('aeps_withdrawal','aeps_balance','aeps_ministatement','aeps_aadhaar_pay','dmt','bbps','cms','recharge','pancard') NOT NULL,
	`rate_type` enum('percentage','flat') NOT NULL,
	`rate_value` decimal(10,4) NOT NULL,
	`service_fee_type` enum('percentage','flat') NOT NULL DEFAULT 'flat',
	`service_fee_value` decimal(10,4) NOT NULL DEFAULT '0.00',
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `commission_config_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `upi_payment_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`admin_id` int NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`upi_transaction_id` varchar(100) NOT NULL,
	`upi_screenshot` varchar(500),
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`reviewed_by` int,
	`reviewed_at` timestamp,
	`rejection_reason` text,
	`admin_remarks` text,
	`super_admin_remarks` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `upi_payment_requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `commission_slabs` MODIFY COLUMN `user_role` enum('super_admin','admin','master_distributor','distributor','retailer') NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('super_admin','admin','master_distributor','distributor','retailer') NOT NULL DEFAULT 'retailer';--> statement-breakpoint
ALTER TABLE `users` ADD `brand_id` int;ALTER TABLE `commission_slabs` MODIFY COLUMN `user_role` enum('super_admin','admin','distributor','retailer') NOT NULL;--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('super_admin','admin','distributor','retailer') NOT NULL DEFAULT 'retailer';ALTER TABLE `commission_slabs` MODIFY COLUMN `service_type` enum('aeps_withdrawal','aeps_balance','aeps_ministatement','aeps_aadhaar_pay','dmt','bbps','cms','recharge','dth','pancard') NOT NULL;--> statement-breakpoint
ALTER TABLE `commission_slabs` ADD `operator` varchar(100);ALTER TABLE `commission_slabs` ADD `type` enum('commission','surcharge') DEFAULT 'commission' NOT NULL;CREATE TABLE `commission_packages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`package_name` varchar(255) NOT NULL,
	`description` text,
	`user_role` enum('super_admin','admin','distributor','retailer') NOT NULL,
	`configuration` text NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `commission_packages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `commission_package_id` int;CREATE TABLE `eko_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`document_type` enum('aadhaar_front','aadhaar_back','pan_card','business_proof','photo') NOT NULL,
	`file_path` varchar(500) NOT NULL,
	`file_name` varchar(255) NOT NULL,
	`file_size` int NOT NULL,
	`status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
	`rejection_reason` text,
	`verified_at` timestamp,
	`verified_by` int,
	`eko_document_id` varchar(100),
	`eko_response` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `eko_documents_id` PRIMARY KEY(`id`)
);
CREATE TABLE `user_services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`service_name` enum('aeps','dmt','bbps','cms') NOT NULL,
	`is_active` boolean NOT NULL DEFAULT true,
	`activated_at` timestamp DEFAULT (now()),
	`deactivated_at` timestamp,
	`eko_service_id` varchar(100),
	`eko_response` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `user_services_id` PRIMARY KEY(`id`)
);
