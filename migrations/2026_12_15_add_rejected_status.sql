-- ====================================================================
-- Franchise Ready Saudi Arabia - Add 'Rejected' Project Status
-- Non-destructive migration: preserves ALL existing projects and data.
-- Does NOT drop tables, truncate, or delete any records.
-- Run in phpMyAdmin (SQL tab) if your DB user cannot auto-ALTER.
-- ====================================================================

ALTER TABLE `projects`
  MODIFY COLUMN `status` ENUM('In Progress', 'Delayed / Urgent', 'Completed', 'Rejected')
  NOT NULL DEFAULT 'In Progress';

-- Verify column definition & existing records remain intact:
SHOW COLUMNS FROM `projects` LIKE 'status';
SELECT COUNT(*) AS total_projects_preserved FROM `projects`;
