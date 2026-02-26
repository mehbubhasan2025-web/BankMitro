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
