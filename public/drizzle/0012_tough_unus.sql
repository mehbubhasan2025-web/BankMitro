ALTER TABLE `users` ADD `user_id` varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_user_id_unique` UNIQUE(`user_id`);