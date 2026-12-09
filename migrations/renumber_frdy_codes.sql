-- ====================================================================
-- Franchise Ready Saudi Arabia - Renumber All Project Codes to FRDY-01..FRDY-10+
-- Run in phpMyAdmin (SQL tab) on your database to convert PRJ-101.. -> FRDY-01..
-- Safe 2-step update prevents UNIQUE constraint collisions.
-- ====================================================================

START TRANSACTION;

-- Step 1: Assign temporary unique codes
UPDATE `projects`
SET `project_code` = CONCAT('TMP-', `id`);

-- Step 2: Assign clean sequential codes FRDY-01, FRDY-02, ..., FRDY-10, FRDY-11...
SET @row_num = 0;
UPDATE `projects` p
JOIN (
    SELECT `id`, (@row_num := @row_num + 1) AS seq
    FROM `projects`
    ORDER BY `id` ASC
) ranked ON p.`id` = ranked.`id`
SET p.`project_code` = CONCAT('FRDY-', LPAD(ranked.seq, 2, '0'));

COMMIT;

-- Verify final clean order:
SELECT `id`, `project_code`, `project_name`, `client_department`, `status`, `due_date`
FROM `projects`
ORDER BY `id` ASC;
