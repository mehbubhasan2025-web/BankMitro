ALTER TABLE `users` ADD `aeps_activated` boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `aeps_last_auth_date` varchar(10);--> statement-breakpoint
ALTER TABLE `users` ADD `eko_user_code` varchar(100);