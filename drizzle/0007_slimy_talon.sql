CREATE TABLE `commission_packages` (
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
ALTER TABLE `users` ADD `commission_package_id` int;