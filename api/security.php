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
 * 3. Dual-Layer Auth: PHP Session + HMAC-SHA256 Signed Token (X-Auth-Token)
 * 4. Role-Based Access Control (RBAC: Admin vs User)
 * 5. Native SQL Injection Defense (Strict PDO Prepared Statements)
 * 6. Audit Trail Logging
 */

require_once __DIR__ . '/db.php';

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
        header('Referrer-Policy: strict-origin-when-cross-origin');

        // Valid CORS: Only echo exact Origin when present (never '*' with Credentials: true, which breaks Mac Safari & Chrome)
        if (!empty($_SERVER['HTTP_ORIGIN'])) {
            header('Access-Control-Allow-Origin: ' . $_SERVER['HTTP_ORIGIN']);
            header('Vary: Origin');
            header('Access-Control-Allow-Credentials: true');
        }
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth-Token, X-Requested-With');
    }
}

// Start proxy-aware cross-browser PHP session
function startSecureSession() {
    if (session_status() === PHP_SESSION_NONE) {
        $lifetime = 60 * 60 * 24; // 24 hours
        $isHttps  = isHttpsRequest();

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

// Internal HMAC signing secret for stateless fallback auth token
function getAuthTokenSecret() {
    $envSecret = function_exists('envValue') ? envValue('APP_SECRET', '') : '';
    if (!empty($envSecret)) {
        return $envSecret;
    }
    return hash('sha256', DB_HOST . '|' . DB_NAME . '|' . DB_USER . '|' . DB_PASS . '|FRANCHISE_READY_AUTH_V1');
}

// Base64URL helpers
function base64UrlEncode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode($data) {
    $pad = strlen($data) % 4;
    if ($pad) {
        $data .= str_repeat('=', 4 - $pad);
    }
    return base64_decode(strtr($data, '-_', '+/'));
}

// Generate cryptographically signed auth token (valid 7 days)
function generateAuthToken($user) {
    $payload = [
        'uid' => (int)$user['id'],
        'un'  => (string)$user['username'],
        'rl'  => (string)$user['role'],
        'exp' => time() + (60 * 60 * 24 * 7)
    ];
    $encoded = base64UrlEncode(json_encode($payload));
    $sig     = base64UrlEncode(hash_hmac('sha256', $encoded, getAuthTokenSecret(), true));
    return $encoded . '.' . $sig;
}

// Extract bearer / X-Auth-Token from request headers (Apache, Nginx, CGI, cPanel safe)
function extractRequestToken() {
    if (!empty($_SERVER['HTTP_X_AUTH_TOKEN'])) {
        return trim($_SERVER['HTTP_X_AUTH_TOKEN']);
    }
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (empty($authHeader) && function_exists('apache_request_headers')) {
        $headers = @apache_request_headers();
        if (is_array($headers)) {
            foreach ($headers as $k => $v) {
                $lk = strtolower($k);
                if ($lk === 'x-auth-token' && !empty($v)) {
                    return trim($v);
                }
                if ($lk === 'authorization' && !empty($v)) {
                    $authHeader = $v;
                }
            }
        }
    }
    if (!empty($authHeader) && stripos($authHeader, 'Bearer ') === 0) {
        return trim(substr($authHeader, 7));
    }
    return '';
}

// Verify signed token and load live active user from MySQL
function verifyAuthToken($token) {
    if (empty($token) || strpos($token, '.') === false) {
        return null;
    }
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2) {
        return null;
    }
    list($encoded, $sig) = $parts;
    $expected = base64UrlEncode(hash_hmac('sha256', $encoded, getAuthTokenSecret(), true));
    if (!hash_equals($expected, $sig)) {
        return null;
    }

    $payload = json_decode(base64UrlDecode($encoded), true);
    if (!is_array($payload) || empty($payload['uid']) || empty($payload['exp']) || time() > (int)$payload['exp']) {
        return null;
    }

    try {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare("SELECT `id`, `username`, `full_name`, `email`, `role`, `status` FROM `users` WHERE `id` = ?");
        $stmt->execute([(int)$payload['uid']]);
        $user = $stmt->fetch();

        if ($user && ($user['status'] === 'active' || empty($user['status']))) {
            // Hydrate PHP session seamlessly
            $_SESSION['user_id']       = (int)$user['id'];
            $_SESSION['user_username'] = $user['username'];
            $_SESSION['user_fullname'] = $user['full_name'];
            $_SESSION['user_role']     = $user['role'];

            return [
                'id'       => (int)$user['id'],
                'username' => $user['username'],
                'fullName' => $user['full_name'],
                'email'    => $user['email'] ?? '',
                'role'     => $user['role']
            ];
        }
    } catch (Exception $e) {
        error_log("Token verification DB error: " . $e->getMessage());
    }
    return null;
}

// Resolve current authenticated user via PHP Session OR Signed Token
function getAuthenticatedUser() {
    startSecureSession();

    // 1. Check PHP Session first (verify live user in DB)
    if (!empty($_SESSION['user_id'])) {
        try {
            $pdo = getDbConnection();
            $stmt = $pdo->prepare("SELECT `id`, `username`, `full_name`, `email`, `role`, `status` FROM `users` WHERE `id` = ?");
            $stmt->execute([(int)$_SESSION['user_id']]);
            $user = $stmt->fetch();
            if ($user && ($user['status'] === 'active' || empty($user['status']))) {
                $_SESSION['user_username'] = $user['username'];
                $_SESSION['user_fullname'] = $user['full_name'];
                $_SESSION['user_role']     = $user['role'];
                return [
                    'id'       => (int)$user['id'],
                    'username' => $user['username'],
                    'fullName' => $user['full_name'],
                    'email'    => $user['email'] ?? '',
                    'role'     => $user['role']
                ];
            }
        } catch (Exception $e) {
            // Fall through to token check
        }
    }

    // 2. Fallback to signed X-Auth-Token / Authorization Bearer header
    $token = extractRequestToken();
    if (!empty($token)) {
        return verifyAuthToken($token);
    }

    return null;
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
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        return $_SERVER['HTTP_CF_CONNECTING_IP'];
    } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $ips = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']);
        return trim($ips[0]);
    } elseif (!empty($_SERVER['HTTP_CLIENT_IP'])) {
        return $_SERVER['HTTP_CLIENT_IP'];
    }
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

// Per-username brute-force protection (never blocks shared office/proxy IPs)
function checkBruteForce($username) {
    try {
        $uname = trim((string)$username);
        if ($uname === '') return true;

        $pdo = getDbConnection();
        $stmt = $pdo->prepare("
            SELECT COUNT(*) AS failed_count
            FROM `login_attempts`
            WHERE LOWER(`username`) = LOWER(?)
              AND `attempted_at` > (NOW() - INTERVAL 10 MINUTE)
        ");
        $stmt->execute([$uname]);
        $count = (int)$stmt->fetchColumn();

        return $count < 12;
    } catch (Exception $e) {
        return true;
    }
}

// Check if authenticated user has permission to edit a specific project
function canUserEditProject($user, $projectRow) {
    if (!$user || !$projectRow) return false;
    if (($user['role'] ?? '') === 'admin') return true;

    $uname    = strtolower(trim((string)($user['username'] ?? '')));
    $fullName = strtolower(trim((string)($user['fullName'] ?? '')));

    $createdBy = strtolower(trim((string)($projectRow['created_by'] ?? '')));
    $manager   = strtolower(trim((string)($projectRow['project_manager'] ?? '')));

    if ($uname !== '' && ($createdBy === $uname || $manager === $uname)) {
        return true;
    }
    if ($fullName !== '' && $manager === $fullName) {
        return true;
    }
    return false;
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

// Require authenticated session OR valid signed auth token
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
