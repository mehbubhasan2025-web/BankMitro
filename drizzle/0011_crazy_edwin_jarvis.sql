CREATE TABLE `domains` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(255) NOT NULL,
	`brand_id` int NOT NULL,
	`status` enum('pending','active','failed') NOT NULL DEFAULT 'pending',
	`ssl_enabled` boolean NOT NULL DEFAULT false,
	`verified_at` timestamp,
	`dns_records` text,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()),
	CONSTRAINT `domains_id` PRIMARY KEY(`id`),
	CONSTRAINT `domains_domain_unique` UNIQUE(`domain`)
);
