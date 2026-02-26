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
