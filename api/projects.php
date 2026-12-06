<?php
/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Projects API Endpoint
 * Handles: Listing, Filtering, Search, Creation, Updates, Quick Updates, Deletions, and History Tracking
 */

require_once __DIR__ . '/security.php';

sendSecurityHeaders();
startSecureSession();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Preflight CORS handler
if ($method === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Helper: Ensure a department exists in the `departments` table
 */
function ensureDepartmentExists(PDO $pdo, $departmentName) {
    $dept = trim((string)$departmentName);
    if ($dept === '') return;

    $check = $pdo->prepare("SELECT `id` FROM `departments` WHERE LOWER(`name`) = LOWER(?)");
    $check->execute([$dept]);
    if (!$check->fetch()) {
        $ins = $pdo->prepare("INSERT INTO `departments` (`name`) VALUES (?)");
        $ins->execute([$dept]);
    }
}

/**
 * Helper: Find a project by numeric ID OR project_code
 */
function findProjectByIdOrCode(PDO $pdo, $id, $code = '', $originalCode = '') {
    $numId = is_numeric($id) ? (int)$id : 0;
    if ($numId > 0) {
        $stmt = $pdo->prepare("SELECT * FROM `projects` WHERE `id` = ?");
        $stmt->execute([$numId]);
        $row = $stmt->fetch();
        if ($row) return $row;
    }

    // Check original_code first, then code, then raw $id string (e.g. "PRJ-101")
    $candidates = array_filter([
        trim((string)$originalCode),
        trim((string)$code),
        (!is_numeric($id) ? trim((string)$id) : '')
    ]);

    foreach ($candidates as $cand) {
        $stmt = $pdo->prepare("SELECT * FROM `projects` WHERE LOWER(`project_code`) = LOWER(?)");
        $stmt->execute([$cand]);
        $row = $stmt->fetch();
        if ($row) return $row;
    }

    return false;
}

try {
    $pdo = getDbConnection();
    $actor = requireAuth();

    // ----------------------------------------------------
    // GET - Retrieve Projects (with optional filters)
    // ----------------------------------------------------
    if ($method === 'GET') {
        $status = trim($_GET['status'] ?? '');
        $search = trim($_GET['search'] ?? '');
        $id     = isset($_GET['id']) ? (int)$_GET['id'] : 0;

        // Fetch single project by ID
        if ($id > 0) {
            $stmt = $pdo->prepare("SELECT * FROM `projects` WHERE `id` = ?");
            $stmt->execute([$id]);
            $proj = $stmt->fetch();
            if (!$proj) {
                jsonResponse(false, 'Project not found.', null, 404);
            }
            jsonResponse(true, 'Project details', $proj);
        }

        // Build filtered query with prepared parameters
        $sql = "SELECT * FROM `projects` WHERE 1=1";
        $params = [];

        if (!empty($status) && $status !== 'all') {
            $sql .= " AND `status` = ?";
            $params[] = $status;
        }

        if (!empty($search)) {
            $sql .= " AND (`project_name` LIKE ? OR `project_code` LIKE ? OR `client_department` LIKE ? OR `project_manager` LIKE ? OR `latest_updates` LIKE ?)";
            $term = "%$search%";
            $params[] = $term;
            $params[] = $term;
            $params[] = $term;
            $params[] = $term;
            $params[] = $term;
        }

        $sql .= " ORDER BY `updated_at` DESC, `id` DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $projects = $stmt->fetchAll();

        // Calculate KPI summaries (NOTE: `delayed_count` avoids MySQL reserved word DELAYED)
        $kpiStmt = $pdo->query("
            SELECT 
                COUNT(*) AS `total_count`,
                COALESCE(SUM(CASE WHEN `status` = 'In Progress' THEN 1 ELSE 0 END), 0) AS `in_progress_count`,
                COALESCE(SUM(CASE WHEN `status` = 'Delayed / Urgent' THEN 1 ELSE 0 END), 0) AS `delayed_count`,
                COALESCE(SUM(CASE WHEN `status` = 'Completed' THEN 1 ELSE 0 END), 0) AS `completed_count`
            FROM `projects`
        ");
        $kpi = $kpiStmt->fetch();

        $takenCodes = array_values(array_filter(array_column($projects, 'project_code'), static function ($code) {
            return preg_match('/^FRDY-(0[1-9]|10)$/', $code);
        }));
        jsonResponse(true, 'Projects retrieved successfully', [
            'projects' => $projects,
            'takenCodes' => $takenCodes,
            'kpis' => [
                'total'      => (int)($kpi['total_count'] ?? 0),
                'inProgress' => (int)($kpi['in_progress_count'] ?? 0),
                'delayed'    => (int)($kpi['delayed_count'] ?? 0),
                'completed'  => (int)($kpi['completed_count'] ?? 0)
            ]
        ]);
    }

    // ----------------------------------------------------
    // POST / Action: create - Create new Project
    // ----------------------------------------------------
    if ($method === 'POST' && ($action === 'create' || empty($action))) {
        $body = getRequestBody();

        $code         = trim($body['project_code'] ?? $body['projectCode'] ?? '');
        $name         = trim($body['project_name'] ?? $body['projectName'] ?? '');
        $department   = trim($body['client_department'] ?? $body['clientDepartment'] ?? '');
        $manager      = trim($body['project_manager'] ?? $body['projectManager'] ?? '');
        $status       = trim($body['status'] ?? 'In Progress');
        $progress     = (int)($body['progress'] ?? 0);
        $dueDate      = trim($body['due_date'] ?? $body['dueDate'] ?? '');
        $latestUpdate = trim($body['latest_updates'] ?? $body['latestUpdates'] ?? '');
        $currentUser  = $actor['username'];

        // Validation
        if (empty($code) || empty($name) || empty($department) || empty($manager) || empty($dueDate) || empty($latestUpdate)) {
            jsonResponse(false, 'Please fill in all required fields.', null, 400);
        }
        if (!preg_match('/^FRDY-(0[1-9]|10)$/', $code)) {
            jsonResponse(false, 'Choose a project code from FRDY-01 through FRDY-10.', null, 400);
        }

        $allowedStatuses = ['In Progress', 'Delayed / Urgent', 'Completed'];
        if (!in_array($status, $allowedStatuses, true)) {
            $status = 'In Progress';
        }

        $progress = max(0, min(100, $progress));

        // Check unique code
        $check = $pdo->prepare("SELECT `id` FROM `projects` WHERE LOWER(`project_code`) = LOWER(?)");
        $check->execute([$code]);
        if ($check->fetch()) {
            jsonResponse(false, "Project code '{$code}' already exists in database. Please use a unique project code.", null, 409);
        }

        // Automatically ensure the department is saved in `departments` table too
        ensureDepartmentExists($pdo, $department);

        $stmt = $pdo->prepare("
            INSERT INTO `projects` 
            (`project_code`, `project_name`, `client_department`, `project_manager`, `status`, `progress`, `due_date`, `latest_updates`, `created_by`, `owner_user_id`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$code, $name, $department, $manager, $status, $progress, $dueDate, $latestUpdate, $currentUser, $actor['id']]);
        $newId = (int)$pdo->lastInsertId();

        // Record in project_updates history
        $histStmt = $pdo->prepare("
            INSERT INTO `project_updates` (`project_id`, `update_text`, `updated_by`, `prev_status`, `new_status`, `prev_progress`, `new_progress`)
            VALUES (?, ?, ?, NULL, ?, 0, ?)
        ");
        $histStmt->execute([$newId, $latestUpdate, $currentUser, $status, $progress]);

        // Fetch full newly created row
        $fetchStmt = $pdo->prepare("SELECT * FROM `projects` WHERE `id` = ?");
        $fetchStmt->execute([$newId]);
        $createdRow = $fetchStmt->fetch();

        logAudit('PROJECT_CREATED', "Created project #{$code}: {$name} ({$department})", null, $currentUser);

        jsonResponse(true, 'Project saved to database successfully!', [
            'id'      => $newId,
            'project' => $createdRow
        ], 201);
    }

    // ----------------------------------------------------
    // POST / Action: update - Modify Project
    // ----------------------------------------------------
    if ($method === 'POST' && $action === 'update') {
        $body = getRequestBody();

        $rawId        = $body['id'] ?? 0;
        $originalCode = trim($body['original_code'] ?? $body['originalCode'] ?? '');
        $code         = trim($body['project_code'] ?? $body['projectCode'] ?? '');
        $name         = trim($body['project_name'] ?? $body['projectName'] ?? '');
        $department   = trim($body['client_department'] ?? $body['clientDepartment'] ?? '');
        $manager      = trim($body['project_manager'] ?? $body['projectManager'] ?? '');
        $status       = trim($body['status'] ?? 'In Progress');
        $progress     = (int)($body['progress'] ?? 0);
        $dueDate      = trim($body['due_date'] ?? $body['dueDate'] ?? '');
        $latestUpdate = trim($body['latest_updates'] ?? $body['latestUpdates'] ?? '');
        $currentUser  = $actor['username'];

        $existing = findProjectByIdOrCode($pdo, $rawId, $code, $originalCode);

        if (!$existing) {
            jsonResponse(false, 'Project not found in database.', null, 404);
        }
        if ($actor['role'] !== 'admin' && (int)$existing['owner_user_id'] !== (int)$actor['id']) {
            jsonResponse(false, 'Only the assigned owner can edit this project.', null, 403);
        }

        $id = (int)$existing['id'];

        if (empty($code)) $code = $existing['project_code'];
        if ($code !== $existing['project_code'] && !preg_match('/^FRDY-(0[1-9]|10)$/', $code)) {
            jsonResponse(false, 'Choose a project code from FRDY-01 through FRDY-10.', null, 400);
        }
        if (empty($name)) $name = $existing['project_name'];
        if (empty($department)) $department = $existing['client_department'];
        if (empty($manager)) $manager = $existing['project_manager'];
        if (empty($dueDate)) $dueDate = $existing['due_date'];
        if (empty($latestUpdate)) $latestUpdate = $existing['latest_updates'];

        // Check code uniqueness against other projects
        $check = $pdo->prepare("SELECT `id` FROM `projects` WHERE LOWER(`project_code`) = LOWER(?) AND `id` != ?");
        $check->execute([$code, $id]);
        if ($check->fetch()) {
            jsonResponse(false, "Project code '{$code}' already exists for another project.", null, 409);
        }

        $allowedStatuses = ['In Progress', 'Delayed / Urgent', 'Completed'];
        if (!in_array($status, $allowedStatuses, true)) {
            $status = $existing['status'];
        }
        $progress = max(0, min(100, $progress));

        // Automatically ensure the department is saved in `departments` table too
        ensureDepartmentExists($pdo, $department);

        $stmt = $pdo->prepare("
            UPDATE `projects` 
            SET `project_code` = ?, `project_name` = ?, `client_department` = ?, `project_manager` = ?, 
                `status` = ?, `progress` = ?, `due_date` = ?, `latest_updates` = ?, `updated_at` = NOW()
            WHERE `id` = ?
        ");
        $stmt->execute([$code, $name, $department, $manager, $status, $progress, $dueDate, $latestUpdate, $id]);

        // Record update history if changed
        if ($existing['latest_updates'] !== $latestUpdate || $existing['status'] !== $status || (int)$existing['progress'] !== $progress) {
            $histStmt = $pdo->prepare("
                INSERT INTO `project_updates` (`project_id`, `update_text`, `updated_by`, `prev_status`, `new_status`, `prev_progress`, `new_progress`)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $histStmt->execute([$id, $latestUpdate, $currentUser, $existing['status'], $status, $existing['progress'], $progress]);
        }

        // Fetch full updated row
        $fetchStmt = $pdo->prepare("SELECT * FROM `projects` WHERE `id` = ?");
        $fetchStmt->execute([$id]);
        $updatedRow = $fetchStmt->fetch();

        logAudit('PROJECT_UPDATED', "Updated project #{$code}: {$name}", null, $currentUser);

        jsonResponse(true, 'Project updated in database successfully!', [
            'id'      => $id,
            'project' => $updatedRow
        ]);
    }

    // ----------------------------------------------------
    // POST / Action: quick_update - Update inline text/status
    // ----------------------------------------------------
    if ($method === 'POST' && $action === 'quick_update') {
        $body = getRequestBody();
        $rawId        = $body['id'] ?? 0;
        $projectCode  = trim($body['project_code'] ?? $body['projectCode'] ?? '');
        $updateText   = trim($body['latest_updates'] ?? $body['latestUpdates'] ?? '');
        $status       = isset($body['status']) ? trim($body['status']) : null;
        $progress     = isset($body['progress']) ? (int)$body['progress'] : null;
        $currentUser  = $actor['username'];

        $existing = findProjectByIdOrCode($pdo, $rawId, $projectCode);

        if (!$existing) {
            jsonResponse(false, 'Project not found in database.', null, 404);
        }
        if ($actor['role'] !== 'admin' && (int)$existing['owner_user_id'] !== (int)$actor['id']) {
            jsonResponse(false, 'Only the assigned owner can edit this project.', null, 403);
        }

        $id = (int)$existing['id'];
        $newText = !empty($updateText) ? $updateText : $existing['latest_updates'];
        $newStatus = $status ?: $existing['status'];
        $newProgress = $progress !== null ? max(0, min(100, $progress)) : (int)$existing['progress'];

        $upd = $pdo->prepare("
            UPDATE `projects` 
            SET `latest_updates` = ?, `status` = ?, `progress` = ?, `updated_at` = NOW()
            WHERE `id` = ?
        ");
        $upd->execute([$newText, $newStatus, $newProgress, $id]);

        // Record history
        $histStmt = $pdo->prepare("
            INSERT INTO `project_updates` (`project_id`, `update_text`, `updated_by`, `prev_status`, `new_status`, `prev_progress`, `new_progress`)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $histStmt->execute([$id, $newText, $currentUser, $existing['status'], $newStatus, $existing['progress'], $newProgress]);

        // Fetch updated row
        $fetchStmt = $pdo->prepare("SELECT * FROM `projects` WHERE `id` = ?");
        $fetchStmt->execute([$id]);
        $updatedRow = $fetchStmt->fetch();

        logAudit('PROJECT_QUICK_UPDATE', "Quick update on project #{$existing['project_code']}", null, $currentUser);

        jsonResponse(true, 'Quick update saved to database!', [
            'id'      => $id,
            'project' => $updatedRow
        ]);
    }

    // Admin review/assignment of legacy projects. Never infer from display names.
    if ($method === 'POST' && $action === 'assign_owner') {
        if ($actor['role'] !== 'admin') jsonResponse(false, 'Administrator privileges required.', null, 403);
        $body = getRequestBody();
        $id = (int)($body['id'] ?? 0);
        $ownerId = (int)($body['owner_user_id'] ?? 0);
        $check = $pdo->prepare("SELECT `id` FROM `users` WHERE `id` = ? AND `status` = 'active'");
        $check->execute([$ownerId]);
        if ($id < 1 || !$check->fetch()) jsonResponse(false, 'Select an active account and a project.', null, 400);
        $stmt = $pdo->prepare("UPDATE `projects` SET `owner_user_id` = ? WHERE `id` = ?");
        $stmt->execute([$ownerId, $id]);
        if (!$stmt->rowCount()) jsonResponse(false, 'Project not found or already assigned.', null, 404);
        logAudit('PROJECT_OWNER_ASSIGNED', "Assigned project ID {$id} to user ID {$ownerId}", $actor['id'], $actor['username']);
        jsonResponse(true, 'Project owner assigned.');
    }

    // ----------------------------------------------------
    // POST / Action: delete - Delete Project
    // ----------------------------------------------------
    if ($method === 'POST' && $action === 'delete') {
        if ($actor['role'] !== 'admin') jsonResponse(false, 'Administrator privileges required.', null, 403);
        $body = getRequestBody();
        $rawId       = $body['id'] ?? 0;
        $projectCode = trim($body['project_code'] ?? $body['projectCode'] ?? '');
        $currentUser = $actor['username'];

        $existing = findProjectByIdOrCode($pdo, $rawId, $projectCode);

        if (!$existing) {
            jsonResponse(false, 'Project not found in database.', null, 404);
        }

        $id = (int)$existing['id'];
        $del = $pdo->prepare("DELETE FROM `projects` WHERE `id` = ?");
        $del->execute([$id]);

        logAudit('PROJECT_DELETED', "Deleted project #{$existing['project_code']}: {$existing['project_name']}", null, $currentUser);

        jsonResponse(true, 'Project deleted from database successfully.');
    }

    jsonResponse(false, 'Invalid request action or method.', null, 400);

} catch (PDOException $e) {
    if ($e->getCode() === '23000') jsonResponse(false, 'Project code is already taken. Refresh available codes and try another.', null, 409);
    error_log('Projects database error: ' . $e->getCode());
    jsonResponse(false, 'Database operation failed.', null, 500);
} catch (Exception $e) {
    error_log('Projects API error: ' . $e->getMessage());
    jsonResponse(false, 'Server operation failed.', null, 500);
}
