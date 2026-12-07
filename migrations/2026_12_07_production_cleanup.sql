-- ====================================================================
-- Franchise Ready Saudi Arabia - Production Data Cleanup Migration
-- Date: 2026-12-07
-- Run ONCE in phpMyAdmin on live database (after taking a full backup!)
-- ====================================================================

-- --------------------------------------------------------------------
-- STEP 0: Always review matching rows before modifying production data
-- --------------------------------------------------------------------
SELECT id, project_code, project_name, client_department, project_manager, status, due_date, created_by
FROM `projects`
WHERE LOWER(`project_name`) LIKE '%test system%'
   OR LOWER(`project_code`) LIKE '%test%'
   OR `due_date` = '2026-02-12'
   OR `project_code` IN ('FRDY-06', 'FRDE06', 'FRDY06');

-- --------------------------------------------------------------------
-- STEP 1: Remove test records (e.g., "TEST SYSTEM")
-- --------------------------------------------------------------------
DELETE FROM `projects`
WHERE LOWER(`project_name`) LIKE '%test system%'
   OR LOWER(`client_department`) LIKE '%test system%';

DELETE FROM `departments`
WHERE LOWER(`name`) LIKE '%test system%';

-- --------------------------------------------------------------------
-- STEP 2: Fix mistyped finance project due dates (2026-02-12 -> 2026-12-12)
-- --------------------------------------------------------------------
UPDATE `projects`
SET `due_date` = '2026-12-12', `updated_at` = NOW()
WHERE `due_date` = '2026-02-12';

-- --------------------------------------------------------------------
-- STEP 3: Standardize mistyped project codes (FRDE06 & FRDY06)
-- Note: Avoids collision with existing FRDY-06 by assigning sequential codes
-- --------------------------------------------------------------------
UPDATE `projects`
SET `project_code` = 'FRDY-07', `updated_at` = NOW()
WHERE `project_code` = 'FRDE06';

UPDATE `projects`
SET `project_code` = 'FRDY-08', `updated_at` = NOW()
WHERE `project_code` = 'FRDY06';

-- --------------------------------------------------------------------
-- STEP 4: Verify all projects & overdue items after cleanup
-- --------------------------------------------------------------------
SELECT id, project_code, project_name, status, due_date,
       CASE WHEN due_date < CURDATE() AND status != 'Completed' THEN 'OVERDUE' ELSE 'OK' END AS schedule_state
FROM `projects`
ORDER BY due_date ASC;

-- --------------------------------------------------------------------
-- STEP 5: List all users to confirm password rotation (rotate via Admin UI)
-- --------------------------------------------------------------------
SELECT id, username, full_name, role, status, updated_at
FROM `users`
ORDER BY id ASC;
