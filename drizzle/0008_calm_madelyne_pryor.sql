CREATE TABLE `eko_documents` (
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
