<?php
/**
 * Franchise Ready Saudi Arabia - Automated Daily Database Backup (CLI / Cron Only)
 *
 * Setup cPanel Cron Job (runs daily at 2:00 AM):
 *   0 2 * * * /usr/local/bin/php /home/USERNAME/public_html/scripts/cron_backup.php >/dev/null 2>&1
 *
 * Refuses execution over HTTP/web browsers.
 */

if (php_sapi_name() !== 'cli') {
    http_response_code(403);
    exit('403 Forbidden - CLI execution only');
}

require_once dirname(__DIR__) . '/api/db.php';

try {
    $pdo = getDbConnection();
    $tables = ['users', 'departments', 'projects', 'project_updates', 'audit_logs'];

    $dump  = "-- Franchise Ready Automated Daily Backup\n";
    $dump .= "-- Generated: " . date('Y-m-d H:i:s T') . "\n\n";
    $dump .= "SET FOREIGN_KEY_CHECKS = 0;\nSTART TRANSACTION;\n\n";

    $existingTables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);

    foreach ($tables as $table) {
        if (!in_array($table, $existingTables, true)) continue;

        $createStmt = $pdo->query("SHOW CREATE TABLE `{$table}`")->fetch(PDO::FETCH_NUM);
        if (!$createStmt || empty($createStmt[1])) continue;

        $dump .= "DROP TABLE IF EXISTS `{$table}`;\n{$createStmt[1]};\n\n";

        $rows = $pdo->query("SELECT * FROM `{$table}`")->fetchAll(PDO::FETCH_ASSOC);
        if (!empty($rows)) {
            $colList = '`' . implode('`, `', array_keys($rows[0])) . '`';
            foreach ($rows as $row) {
                $vals = array_map(function ($v) use ($pdo) {
                    return $v === null ? 'NULL' : $pdo->quote((string)$v);
                }, $row);
                $dump .= "INSERT INTO `{$table}` ({$colList}) VALUES (" . implode(', ', $vals) . ");\n";
            }
            $dump .= "\n";
        }
    }

    $dump .= "SET FOREIGN_KEY_CHECKS = 1;\nCOMMIT;\n";

    $backupDir = dirname(__DIR__) . '/backups';
    if (!is_dir($backupDir)) {
        mkdir($backupDir, 0750, true);
    }

    $filename = 'franchise_ready_backup_' . date('Y-m-d_H-i-s') . '.sql';
    file_put_contents($backupDir . '/' . $filename, $dump);

    // Retain latest 30 daily backups
    $files = glob($backupDir . '/franchise_ready_backup_*.sql');
    if (is_array($files) && count($files) > 30) {
        rsort($files);
        foreach (array_slice($files, 30) as $oldFile) {
            @unlink($oldFile);
        }
    }

    echo "[OK] Backup created: {$filename} (" . strlen($dump) . " bytes)\n";
} catch (Exception $e) {
    fwrite(STDERR, "[ERROR] Backup failed: " . $e->getMessage() . "\n");
    exit(1);
}
