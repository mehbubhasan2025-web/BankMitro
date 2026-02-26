CREATE TABLE `government_services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`service_name` varchar(100) NOT NULL,
	`display_name` varchar(100) NOT NULL,
	`service_url` varchar(500) NOT NULL,
	`icon` varchar(50) NOT NULL,
	`description` text,
	`is_active` boolean NOT NULL DEFAULT true,
	`display_order` int NOT NULL DEFAULT 0,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `government_services_id` PRIMARY KEY(`id`)
);
