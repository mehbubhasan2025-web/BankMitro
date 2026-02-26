CREATE TABLE `brands` (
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
ALTER TABLE `users` ADD `brand_id` int;