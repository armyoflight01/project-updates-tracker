<?php
/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Admin-Only Database Backup Endpoint (Pure PHP PDO — Works on Any Shared Hosting / cPanel / XAMPP)
 *
 * Actions:
 *   GET  ?action=download -> Generates and downloads a complete .sql backup file (Admin Only)
 *   POST ?action=save     -> Saves a timestamped .sql backup inside /backups/ and prunes old copies (Admin Only)
 */

require_once __DIR__ . '/security.php';

startSecureSession();

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'download';

if ($method === 'OPTIONS') {
    sendSecurityHeaders();
    http_response_code(200);
    exit;
}

/**
 * Build a complete SQL dump string for all application tables via PDO
 */
function generateSqlDump(PDO $pdo) {
    $tables = ['users', 'departments', 'projects', 'project_updates', 'audit_logs'];
    $dump  = "-- ====================================================================\n";
    $dump .= "-- Franchise Ready Saudi Arabia - Database Backup\n";
    $dump .= "-- Generated: " . date('Y-m-d H:i:s T') . "\n";
    $dump .= "-- Database: " . DB_NAME . "\n";
    $dump .= "-- ====================================================================\n\n";
    $dump .= "SET FOREIGN_KEY_CHECKS = 0;\n";
    $dump .= "SET SQL_MODE = \"NO_AUTO_VALUE_ON_ZERO\";\n";
    $dump .= "START TRANSACTION;\n\n";

    $existingTables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);

    foreach ($tables as $table) {
        if (!in_array($table, $existingTables, true)) {
            continue;
        }

        $createStmt = $pdo->query("SHOW CREATE TABLE `{$table}`")->fetch(PDO::FETCH_NUM);
        if (!$createStmt || empty($createStmt[1])) {
            continue;
        }

        $dump .= "-- --------------------------------------------------------\n";
        $dump .= "-- Table structure for `{$table}`\n";
        $dump .= "-- --------------------------------------------------------\n";
        $dump .= "DROP TABLE IF EXISTS `{$table}`;\n";
        $dump .= $createStmt[1] . ";\n\n";

        $rows = $pdo->query("SELECT * FROM `{$table}`")->fetchAll(PDO::FETCH_ASSOC);
        if (!empty($rows)) {
            $cols = array_keys($rows[0]);
            $colList = '`' . implode('`, `', $cols) . '`';

            $dump .= "-- Dumping data for `{$table}` (" . count($rows) . " rows)\n";
            foreach ($rows as $row) {
                $vals = [];
                foreach ($row as $val) {
                    if ($val === null) {
                        $vals[] = 'NULL';
                    } else {
                        $vals[] = $pdo->quote((string)$val);
                    }
                }
                $dump .= "INSERT INTO `{$table}` ({$colList}) VALUES (" . implode(', ', $vals) . ");\n";
            }
            $dump .= "\n";
        }
    }

    $dump .= "SET FOREIGN_KEY_CHECKS = 1;\n";
    $dump .= "COMMIT;\n";
    return $dump;
}

try {
    // Enforce Admin privileges on the server
    $admin = requireAdmin();
    $pdo = getDbConnection();
    $sql = generateSqlDump($pdo);
    $filename = 'franchise_ready_backup_' . date('Y-m-d_H-i-s') . '.sql';

    // Always save a server-side copy in /backups/ if writable (retaining last 30 backups)
    $backupDir = dirname(__DIR__) . '/backups';
    if (!is_dir($backupDir)) {
        @mkdir($backupDir, 0750, true);
    }
    if (is_dir($backupDir) && is_writable($backupDir)) {
        @file_put_contents($backupDir . '/' . $filename, $sql);
        // Prune backups older than latest 30 files
        $files = glob($backupDir . '/franchise_ready_backup_*.sql');
        if (is_array($files) && count($files) > 30) {
            rsort($files);
            foreach (array_slice($files, 30) as $oldFile) {
                @unlink($oldFile);
            }
        }
    }

    logAudit('DB_BACKUP_CREATED', "Admin '{$admin['username']}' created backup {$filename}", $admin['id'], $admin['username']);

    if ($action === 'save') {
        jsonResponse(true, 'Database backup saved securely on server.', [
            'filename' => $filename,
            'sizeBytes' => strlen($sql)
        ]);
    }

    // Stream SQL download to Admin browser
    header('Content-Type: application/sql; charset=UTF-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Content-Length: ' . strlen($sql));
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('X-Content-Type-Options: nosniff');
    echo $sql;
    exit;

} catch (Exception $e) {
    jsonResponse(false, 'Backup failed: ' . $e->getMessage(), null, 500);
}
