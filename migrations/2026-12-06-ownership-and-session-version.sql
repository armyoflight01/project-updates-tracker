-- Run once against an existing installation AFTER a verified backup.
-- No existing project is assigned automatically: created_by and manager are display text.
ALTER TABLE `users`
  ADD COLUMN `auth_version` INT UNSIGNED NOT NULL DEFAULT 1;

ALTER TABLE `projects`
  ADD COLUMN `owner_user_id` INT UNSIGNED NULL DEFAULT NULL,
  ADD INDEX `idx_owner_user_id` (`owner_user_id`),
  ADD CONSTRAINT `fk_project_owner` FOREIGN KEY (`owner_user_id`)
    REFERENCES `users` (`id`) ON DELETE SET NULL;
