-- Step 1: Add userId column without NOT NULL constraint first
ALTER TABLE `users` ADD `user_id` varchar(50);--> statement-breakpoint

-- Step 2: Update existing users with generated userIds
-- This will be done by the update-user-ids script

-- Step 3: Make userId NOT NULL and add UNIQUE constraint
-- This will be done in the next migration after userIds are populated
