CREATE TABLE `draft_rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`creation_key` text NOT NULL,
	`revision` integer NOT NULL,
	`state` text NOT NULL
);
CREATE UNIQUE INDEX `draft_rooms_creation_key_unique` ON `draft_rooms` (`creation_key`);
