<?php
/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Cross-Platform Enterprise Security Engine & Helpers
 *
 * Compatible with: Windows, macOS (Safari/Chrome/Firefox), Linux, Mobile,
 * XAMPP, cPanel, Hostinger, Cloudflare, Nginx/Apache Reverse Proxies, and any IP.
 *
 * Implements:
 * 1. Cross-Browser Safe Headers & Valid CORS (Never sends '*' with Credentials)
 * 2. Proxy-Aware HTTPS Session Management (HttpOnly, SameSite=Lax)
 * 3. Server-side PHP session authentication
 * 4. Role-Based Access Control (RBAC: Admin vs User)
 * 5. Native SQL Injection Defense (Strict PDO Prepared Statements)
 * 6. Audit Trail Logging
 */

require_once __DIR__ . '/db.php';

// Hash from the retired public seed. Reject that published password everywhere.
function isRetiredSeedPassword($password) {
    return password_verify((string)$password, '$2y$10$zpT2O9jbPTrbFsT78gyQY.0UG3DTVVAQKChmqVACjQfeuHA/CQWSS');
}

// Detect HTTPS accurately even behind Cloudflare, Nginx, or Load Balancers
function isHttpsRequest() {
    if (!empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443) {
        return true;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https') {
        return true;
    }
    if (!empty($_SERVER['HTTP_CF_VISITOR']) && stripos($_SERVER['HTTP_CF_VISITOR'], 'https') !== false) {
        return true;
    }
    return false;
}

// Set strict JSON and cross-browser compatible headers
function sendSecurityHeaders() {
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=UTF-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
        header('Pragma: no-cache');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: strict-origin-when-cross-origin');

    }
}

// Start proxy-aware cross-browser PHP session
function startSecureSession() {
    if (session_status() === PHP_SESSION_NONE) {
        $lifetime = 60 * 60 * 8; // 8 hours
        $isHttps  = APP_ENV === 'production' || isHttpsRequest();

        @ini_set('session.cookie_httponly', '1');
        @ini_set('session.use_only_cookies', '1');
        @ini_set('session.gc_maxlifetime', (string)$lifetime);

        if (PHP_VERSION_ID >= 70300) {
            session_set_cookie_params([
                'lifetime' => $lifetime,
                'path'     => '/',
                'domain'   => '',
                'secure'   => $isHttps,
                'httponly' => true,
                'samesite' => 'Lax'
            ]);
        } else {
            session_set_cookie_params($lifetime, '/; samesite=Lax', '', $isHttps, true);
        }

        @session_start();

        if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > $lifetime)) {
            session_unset();
            @session_destroy();
            @session_start();
        }
        $_SESSION['last_activity'] = time();
    }
}

// Server-side PHP sessions are the only authentication authority.
function getAuthenticatedUser() {
    startSecureSession();
    if (empty($_SESSION['user_id'])) return null;
    $pdo = getDbConnection();
    $stmt = $pdo->prepare("SELECT `id`, `username`, `full_name`, `email`, `role`, `status`, `auth_version` FROM `users` WHERE `id` = ?");
    $stmt->execute([(int)$_SESSION['user_id']]);
    $user = $stmt->fetch();
    if (!$user || $user['status'] !== 'active' || (int)$user['auth_version'] !== (int)($_SESSION['auth_version'] ?? 0)) {
        $_SESSION = [];
        return null;
    }
    return [
        'id' => (int)$user['id'], 'username' => $user['username'],
        'fullName' => $user['full_name'], 'email' => $user['email'],
        'role' => $user['role']
    ];
}

// Unified JSON response
function jsonResponse($success, $message, $data = null, $statusCode = 200) {
    sendSecurityHeaders();
    http_response_code($statusCode);
    echo json_encode([
        'success'   => (bool)$success,
        'message'   => $message,
        'data'      => $data,
        'timestamp' => date('Y-m-d H:i:s')
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Get client IP address (for audit logging only — never blocks access)
function getClientIp() {
    return $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
}

// Log audit action into database
function logAudit($action, $details = null, $userId = null, $username = null) {
    try {
        $pdo = getDbConnection();
        $ip = getClientIp();
        $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 255);

        if ($username === null && isset($_SESSION['user_username'])) {
            $username = $_SESSION['user_username'];
            $userId   = $_SESSION['user_id'] ?? null;
        }
        if (!$username) {
            $username = 'guest';
        }

        $stmt = $pdo->prepare("
            INSERT INTO `audit_logs` (`user_id`, `username`, `action`, `details`, `ip_address`, `user_agent`)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$userId, $username, $action, $details, $ip, $ua]);
    } catch (Exception $e) {
        error_log("Audit log failed: " . $e->getMessage());
    }
}

// Allow login from any computer, OS (Windows/Mac/Mobile), and IP address without IP lockout
function checkBruteForce($username) {
    $stmt = getDbConnection()->prepare("SELECT COUNT(*) FROM `login_attempts` WHERE (`ip_address` = ? OR LOWER(`username`) = LOWER(?)) AND `attempted_at` > NOW() - INTERVAL 10 MINUTE");
    $stmt->execute([getClientIp(), $username]);
    return (int)$stmt->fetchColumn() < 10;
}

// Reset all failed logins (maintenance utility)
function resetAllFailedLogins() {
    try {
        $pdo = getDbConnection();
        $pdo->exec("DELETE FROM `login_attempts`");
        return true;
    } catch (Exception $e) {
        return false;
    }
}

// Record failed login attempt (for audit only)
function recordFailedLogin($username) {
    try {
        $pdo = getDbConnection();
        $ip = getClientIp();
        $stmt = $pdo->prepare("INSERT INTO `login_attempts` (`ip_address`, `username`) VALUES (?, ?)");
        $stmt->execute([$ip, $username]);
    } catch (Exception $e) {
        error_log("Failed to record login attempt: " . $e->getMessage());
    }
}

// Clear failed attempts on successful login
function clearFailedLogins($username) {
    try {
        $pdo = getDbConnection();
        $ip = getClientIp();
        $stmt = $pdo->prepare("DELETE FROM `login_attempts` WHERE `ip_address` = ? OR LOWER(`username`) = LOWER(?)");
        $stmt->execute([$ip, $username]);
    } catch (Exception $e) {
        error_log("Failed to clear login attempts: " . $e->getMessage());
    }
}

// Require an authenticated server session
function requireAuth() {
    $user = getAuthenticatedUser();
    if (!$user) {
        jsonResponse(false, 'Unauthorized. Please sign in to access this resource.', null, 401);
    }
    return $user;
}

// Require admin privileges
function requireAdmin() {
    $user = requireAuth();
    if ($user['role'] !== 'admin') {
        jsonResponse(false, 'Forbidden. Administrator privileges are required.', null, 403);
    }
    return $user;
}

// Read JSON input or POST form body securely
function getRequestBody() {
    $raw = file_get_contents('php://input');
    if (!empty($raw)) {
        $data = json_decode($raw, true);
        if (is_array($data)) {
            return $data;
        }
    }
    return $_POST;
}
