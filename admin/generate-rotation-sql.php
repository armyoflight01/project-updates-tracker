<?php
// Run locally as CLI. Paste SQL into the selected hosted database after backup.
if (PHP_SAPI !== 'cli' || count($argv) !== 2 || !preg_match('/^[A-Za-z0-9_.-]{1,50}$/', $argv[1])) exit(1);
$username = $argv[1];
$password = bin2hex(random_bytes(18));
$hash = password_hash($password, PASSWORD_DEFAULT);
echo "One-time new password for {$username} (store privately, clear this terminal): {$password}\n";
echo "SQL for the selected database:\n";
echo "UPDATE users SET password = '" . $hash . "', auth_version = auth_version + 1 WHERE username = '" . $username . "';\n";
