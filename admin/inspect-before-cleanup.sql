-- Read-only review. Run in phpMyAdmin against the intended database.
-- Save the output with the backup; do not delete from this script.
SELECT p.id, p.project_code, p.project_name, p.due_date, p.status,
       p.owner_user_id, COUNT(u.id) AS linked_update_count
FROM projects p LEFT JOIN project_updates u ON u.project_id = p.id
WHERE UPPER(p.project_name) LIKE '%TEST SYSTEM%'
   OR UPPER(p.project_code) LIKE '%TEST%'
GROUP BY p.id, p.project_code, p.project_name, p.due_date, p.status, p.owner_user_id;

SELECT u.id AS update_id, u.project_id, p.project_code, u.created_at
FROM project_updates u JOIN projects p ON p.id = u.project_id
WHERE UPPER(p.project_name) LIKE '%TEST SYSTEM%'
   OR UPPER(p.project_code) LIKE '%TEST%';

-- Potential code conflicts. Review IDs before any rename; no changes made.
SELECT id, project_code, project_name FROM projects
WHERE UPPER(REPLACE(project_code, '-', '')) IN ('FRDE06', 'FRDY06')
ORDER BY id;

-- Date review: DATE values are stored as YYYY-MM-DD. No correction is implied.
SELECT id, project_code, project_name, due_date
FROM projects WHERE due_date = '2026-02-12' OR LOWER(project_name) LIKE '%finance%'
ORDER BY id;

-- Legacy records need an admin-selected owner before a User may edit them.
SELECT id, project_code, project_name, created_by, project_manager
FROM projects WHERE owner_user_id IS NULL ORDER BY id;
