<?php
// Run locally on the command line. Paste only the generated SQL into a NEW database.
if (PHP_SAPI !== 'cli') exit(1);
$password = bin2hex(random_bytes(18));
$hash = password_hash($password, PASSWORD_DEFAULT);
echo "One-time administrator password (store privately, then clear this terminal): {$password}\n";
echo "SQL for the selected empty database:\n";
echo "INSERT INTO users (username, password, full_name, role, status) VALUES ('initial_admin', '" . $hash . "', 'Initial Administrator', 'admin', 'active');\n";
