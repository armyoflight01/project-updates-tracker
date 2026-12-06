<?php
// CLI only. Reads synthetic credentials from stdin; never prints them.
if (PHP_SAPI !== 'cli' || getenv('DB_NAME') !== 'tracker_security_test') exit(1);
require dirname(__DIR__) . '/api/db.php';
$input = json_decode(stream_get_contents(STDIN), true);
if (!is_array($input) || count($input) !== 3) exit(1);
$pdo = getDbConnection();
$ids = [];
foreach ($input as $row) {
    $stmt = $pdo->prepare("INSERT INTO users (username, password, full_name, role, status) VALUES (?, ?, ?, ?, 'active')");
    $stmt->execute([$row['username'], password_hash($row['password'], PASSWORD_DEFAULT), $row['fullName'], $row['role']]);
    $ids[$row['username']] = (int)$pdo->lastInsertId();
}
$pdo->exec("INSERT INTO departments (name) VALUES ('Synthetic Test Department')");
$pdo->exec("INSERT INTO projects (project_code, project_name, client_department, project_manager, status, progress, due_date, latest_updates, created_by) VALUES ('PRJ-110', 'Legacy Synthetic Project', 'Synthetic Test Department', 'Display Name Only', 'In Progress', 0, '2026-12-05', 'Legacy record', 'unknown')");
echo json_encode(['ids' => $ids, 'legacyProjectId' => (int)$pdo->lastInsertId()]);
