<?php
/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Authentication API Endpoint
 * Handles: Login, Logout, Session Verification, Password Change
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

try {
    $pdo = getDbConnection();

    // ----------------------------------------------------
    // GET ?action=check - Verify current logged-in session
    // ----------------------------------------------------
    if ($method === 'GET' && $action === 'check') {
        $authUser = getAuthenticatedUser();
        if ($authUser) {
            jsonResponse(true, 'Authenticated', $authUser);
        }
        jsonResponse(false, 'Not authenticated', null, 200);
    }

    // ----------------------------------------------------
    // POST ?action=unlock - Admin-only failed-login throttle reset
    // ----------------------------------------------------
    if ($method === 'POST' && $action === 'unlock') {
        requireAdmin();
        resetAllFailedLogins();
        jsonResponse(true, 'Login attempts counter has been cleared. You can sign in now.');
    }

    // ----------------------------------------------------
    // POST ?action=login - Authenticate with rate limiting & bcrypt
    // ----------------------------------------------------
    if ($method === 'POST' && ($action === 'login' || empty($action))) {
        $body = getRequestBody();
        $username = trim($body['username'] ?? '');
        $password = $body['password'] ?? '';

        if (empty($username) || empty($password)) {
            jsonResponse(false, 'Please provide both username and password.', null, 400);
        }
        if (isRetiredSeedPassword($password)) {
            jsonResponse(false, 'This published password has been retired. Ask an administrator to rotate the account.', null, 401);
        }

        // 1. Check brute-force rate limiting
        if (!checkBruteForce($username)) {
            logAudit('LOGIN_LOCKED', "Brute force lock triggered for: $username");
            jsonResponse(false, 'Too many failed login attempts. Please wait 10 minutes before trying again.', null, 429);
        }

        // 2. Fetch User by Username (Case-insensitive)
        $stmt = $pdo->prepare("SELECT `id`, `username`, `password`, `full_name`, `email`, `role`, `status`, `auth_version` FROM `users` WHERE LOWER(`username`) = LOWER(?)");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        // 3. Verify a password hash. Plaintext legacy passwords require an admin reset.
        $passwordMatches = false;
        if ($user && ($user['status'] === 'active' || empty($user['status']))) {
            if (password_verify($password, $user['password'])) {
                $passwordMatches = true;
            }
        }

        if ($user && $passwordMatches) {
            // Clear brute force counter
            clearFailedLogins($username);

            // Safely regenerate session ID
            if (session_status() === PHP_SESSION_ACTIVE) {
                session_regenerate_id(true);
            }

            // Populate session
            $_SESSION['user_id']       = (int)$user['id'];
            $_SESSION['user_username'] = $user['username'];
            $_SESSION['user_fullname'] = $user['full_name'];
            $_SESSION['user_role']     = $user['role']; // 'admin' or 'user'
            $_SESSION['auth_version']  = (int)$user['auth_version'];
            $_SESSION['logged_in_at']  = time();

            // Update last_login in database
            $upd = $pdo->prepare("UPDATE `users` SET `last_login` = NOW() WHERE `id` = ?");
            $upd->execute([$user['id']]);

            // Audit Log
            logAudit('LOGIN_SUCCESS', "User {$user['username']} logged in successfully as {$user['role']}", $user['id'], $user['username']);

            $userData = [
                'id'       => (int)$user['id'],
                'username' => $user['username'],
                'fullName' => $user['full_name'],
                'email'    => $user['email'],
                'role'     => $user['role']
            ];
            jsonResponse(true, 'Sign in successful. Welcome!', $userData);
        } else {
            // Record failure for throttling
            recordFailedLogin($username);
            logAudit('LOGIN_FAILED', "Failed sign-in attempt for username: $username");
            jsonResponse(false, 'Invalid username or password. Please verify your credentials.', null, 401);
        }
    }

    // ----------------------------------------------------
    // POST ?action=logout - Destroy Session
    // ----------------------------------------------------
    if ($method === 'POST' && $action === 'logout') {
        if (!empty($_SESSION['user_username'])) {
            logAudit('LOGOUT', "User {$_SESSION['user_username']} signed out");
        }
        
        $_SESSION = [];
        if (ini_get("session.use_cookies")) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000,
                $params["path"], $params["domain"],
                $params["secure"], $params["httponly"]
            );
        }
        session_destroy();
        jsonResponse(true, 'Signed out successfully.');
    }

    // ----------------------------------------------------
    // POST ?action=change_password - Change credentials
    // ----------------------------------------------------
    if ($method === 'POST' && $action === 'change_password') {
        $account = requireAuth();
        $body = getRequestBody();
        $oldPassword = $body['oldPassword'] ?? '';
        $newPassword = $body['newPassword'] ?? '';
        $currentUsername = $account['username'];

        if (empty($currentUsername)) {
            jsonResponse(false, 'Unable to identify user account. Please sign in again.', null, 401);
        }

        if (empty($newPassword) || strlen($newPassword) < 6) {
            jsonResponse(false, 'New password must be at least 6 characters long.', null, 400);
        }
        if (isRetiredSeedPassword($newPassword)) jsonResponse(false, 'Choose a different password.', null, 400);

        // Fetch user from DB
        $stmt = $pdo->prepare("SELECT `id`, `username`, `password`, `full_name`, `role`, `auth_version` FROM `users` WHERE `id` = ?");
        $stmt->execute([$account['id']]);
        $targetUser = $stmt->fetch();

        if (!$targetUser) {
            jsonResponse(false, 'User not found in system database.', null, 404);
        }

        // Verify current password against its hash.
        $dbPass = $targetUser['password'];
        $oldMatches = password_verify($oldPassword, $dbPass);

        if (!$oldMatches) {
            jsonResponse(false, 'Current password is incorrect.', null, 400);
        }

        $newUsername = trim($body['newUsername'] ?? $targetUser['username']);
        $newFullName = trim($body['newFullName'] ?? $targetUser['full_name']);

        if (empty($newUsername)) {
            $newUsername = $targetUser['username'];
        }

        // Check if username is changing and ensure uniqueness
        if (strtolower($newUsername) !== strtolower($targetUser['username'])) {
            $checkStmt = $pdo->prepare("SELECT `id` FROM `users` WHERE LOWER(`username`) = LOWER(?) AND `id` != ?");
            $checkStmt->execute([$newUsername, $targetUser['id']]);
            if ($checkStmt->fetch()) {
                jsonResponse(false, "Username '{$newUsername}' is already taken by another user.", null, 400);
            }
        }

        // Hash new password securely with BCRYPT
        $newHash = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 10]);

        $updateStmt = $pdo->prepare("
            UPDATE `users` 
            SET `password` = ?, `username` = ?, `full_name` = ?, `auth_version` = `auth_version` + 1
            WHERE `id` = ?
        ");
        $updateStmt->execute([$newHash, $newUsername, $newFullName, $targetUser['id']]);

        // Update active session
        $_SESSION['user_id']       = (int)$targetUser['id'];
        $_SESSION['user_username'] = $newUsername;
        $_SESSION['user_fullname'] = $newFullName;
        $_SESSION['user_role']     = $targetUser['role'];
        $_SESSION['auth_version']  = (int)$targetUser['auth_version'] + 1;

        logAudit('PASSWORD_CHANGED', "User '{$targetUser['username']}' updated credentials. New username: '{$newUsername}'.");

        $updatedUser = [
            'id'       => (int)$targetUser['id'],
            'username' => $newUsername,
            'fullName' => $newFullName,
            'role'     => $targetUser['role']
        ];
        jsonResponse(true, 'Password and credentials updated successfully! Old password is now disabled.', $updatedUser);
    }

    jsonResponse(false, 'Invalid request action or method.', null, 400);

} catch (Exception $e) {
    jsonResponse(false, APP_ENV === 'production' ? 'Server error.' : 'Server Error: ' . $e->getMessage(), null, 500);
}
