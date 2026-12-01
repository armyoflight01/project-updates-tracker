<?php
/**
 * Franchise Ready Saudi Arabia (فرنشايز ريدي السعودية)
 * Central Configuration & Zero-Dependency .env Loader
 *
 * Loads environment variables from the project root `.env` file
 * without requiring Composer or external libraries.
 */

// Block direct browser access to config.php
if (isset($_SERVER['SCRIPT_FILENAME']) && realpath($_SERVER['SCRIPT_FILENAME']) === realpath(__FILE__)) {
    http_response_code(403);
    exit('403 Forbidden');
}

if (!function_exists('loadEnvFile')) {
    /**
     * Parse and load key=value pairs from a .env file into environment variables.
     * Existing system/container environment variables take precedence.
     *
     * @param string $filePath
     * @return bool
     */
    function loadEnvFile($filePath) {
        if (!is_file($filePath)) {
            return false;
        }

        $lines = @file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            return false;
        }

        foreach ($lines as $line) {
            $line = trim($line);

            // Skip empty lines and comments
            if ($line === '' || strpos($line, '#') === 0) {
                continue;
            }

            // Must contain '='
            $eqPos = strpos($line, '=');
            if ($eqPos === false) {
                continue;
            }

            $key = trim(substr($line, 0, $eqPos));
            $val = trim(substr($line, $eqPos + 1));

            // Strip optional "export " prefix
            if (stripos($key, 'export ') === 0) {
                $key = trim(substr($key, 7));
            }

            if ($key === '') {
                continue;
            }

            // Remove surrounding quotes if present, otherwise strip inline comments
            if (strlen($val) >= 2 && (
                ($val[0] === '"' && $val[strlen($val) - 1] === '"') ||
                ($val[0] === "'" && $val[strlen($val) - 1] === "'")
            )) {
                $val = substr($val, 1, -1);
            } else {
                $commentPos = strpos($val, ' #');
                if ($commentPos !== false) {
                    $val = trim(substr($val, 0, $commentPos));
                }
            }

            // Do not overwrite already-defined OS/Docker environment variables
            if (getenv($key) === false && !array_key_exists($key, $_ENV)) {
                putenv("{$key}={$val}");
                $_ENV[$key] = $val;
                $_SERVER[$key] = $val;
            }
        }

        return true;
    }
}

if (!function_exists('envValue')) {
    /**
     * Retrieve an environment variable with a default fallback.
     *
     * @param string $key
     * @param mixed  $default
     * @return mixed
     */
    function envValue($key, $default = '') {
        if (array_key_exists($key, $_ENV)) {
            return $_ENV[$key];
        }
        $val = getenv($key);
        if ($val !== false) {
            return $val;
        }
        return $default;
    }
}

// Load .env from project root
define('ENV_FILE_LOADED', loadEnvFile(__DIR__ . '/.env'));

// Application Settings
if (!defined('APP_ENV'))   define('APP_ENV',   envValue('APP_ENV', 'local'));
if (!defined('APP_DEBUG')) define('APP_DEBUG', filter_var(envValue('APP_DEBUG', 'false'), FILTER_VALIDATE_BOOLEAN));

// Database Settings (from .env, with XAMPP defaults as fallback)
if (!defined('DB_HOST')) define('DB_HOST', envValue('DB_HOST', '127.0.0.1'));
if (!defined('DB_PORT')) define('DB_PORT', envValue('DB_PORT', '3306'));
if (!defined('DB_NAME')) define('DB_NAME', envValue('DB_NAME', 'franchise_ready_tracker'));
if (!defined('DB_USER')) define('DB_USER', envValue('DB_USER', 'root'));
if (!defined('DB_PASS')) define('DB_PASS', envValue('DB_PASS', ''));
