# Franchise Ready (فرنشايز ريدي السعودية) - Project & Updates Tracker

An enterprise executive operational tracker designed for **Franchise Ready Saudi Arabia**. Built with a **Secure PHP / MySQL (PDO) Enterprise Backend** and responsive **HTML5, CSS3, and JavaScript Frontend**, featuring full bilingual support (**English & Arabic RTL**), official Franchise Ready branding, role-based authentication (**Admin & User**), dynamic client/department management, audit trail logging, and brute-force security defense.

---

## 🗄️ Database & XAMPP Setup (2 Easy Options)

The application includes real enterprise data and is ready to run directly in your local XAMPP environment.

### Option 1: 1-Click Web Installer (Fastest & Easiest)
1. Open the **XAMPP Control Panel** and click **Start** for both **Apache** and **MySQL**.
2. Open your browser and navigate to:
   ```
   http://localhost/franchiserdy/project-updates-tracker/api/install.php
   ```
3. Click the **🚀 1-Click Install Database & Real Data** button.
4. The system will automatically create the database `franchise_ready_tracker`, create all 6 tables, and populate the real sample records!

---

### Option 2: Manual Import via phpMyAdmin
1. Start **Apache** and **MySQL** in XAMPP.
2. Open phpMyAdmin in your web browser:
   ```
   http://localhost/phpmyadmin/
   ```
3. Click on the **Import** tab in the top navigation bar.
4. Click **Choose File** and select:
   `c:\xampp\htdocs\franchiserdy\project-updates-tracker\database.sql`
5. Click **Import** (or **Go**) at the bottom.
6. Done! The database `franchise_ready_tracker` will be created with all tables and authentic sample data.

---

## 🔐 Default Authentication Credentials

All passwords in the database are secured using **BCRYPT** hashing.

| Role | Full Name | Username | Password |
|---|---|---|---|
| **System Administrator** | Ibraheem Al-Dosari | `ibraheem01` | `123456789` |
| **Project Manager** | Sarah Al-Mansoor | `s.almansoor` | `mansoor@2026` |
| **Development Lead** | Khalid Al-Otaibi | `k.alotaibi` | `otaibi@2026` |
| **Operations Lead** | Tariq Al-Dossary | `t.dossary` | `dossary@2026` |

---

## 🛡️ Enterprise Security Architecture

This release incorporates modern security standards to protect sensitive project data and user credentials:

1. **Strong Password Hashing (BCRYPT)**:
   - Uses PHP's native `password_hash($password, PASSWORD_BCRYPT)` and `password_verify()`.
   - Cleartext passwords are never stored in the database or logged in history.

2. **Native SQL Injection Prevention**:
   - 100% of database queries use PDO prepared statements with `PDO::ATTR_EMULATE_PREPARES => false`.
   - User inputs are strictly parameterized and validated.

3. **Session Hardening & Anti-Fixation**:
   - `session_regenerate_id(true)` is executed upon every successful sign-in.
   - Session cookies are protected with `httponly => true` (prevents XSS cookie theft) and `samesite => 'Lax'`.
   - Inactive sessions automatically expire after 8 hours.

4. **Brute-Force Rate Limiting**:
   - Monitored via the `login_attempts` table.
   - Throttles malicious sign-in attempts by locking out an IP address after 5 consecutive failed attempts for 10 minutes.

5. **Server-Side Role-Based Access Control (RBAC)**:
   - User Management endpoints (`api/users.php`) strictly verify administrator privileges (`requireAdmin()`) on the server side, preventing unauthorized access even if requested directly.

6. **Audit Trail Logging**:
   - Every sensitive event (logins, logouts, project creations, modifications, deletions, password updates) is logged in the `audit_logs` table with timestamp, IP address, and user agent.

7. **Strict Security HTTP Headers**:
   - `X-Content-Type-Options: nosniff` (prevents MIME type sniffing)
   - `X-Frame-Options: SAMEORIGIN` (prevents clickjacking)
   - `X-XSS-Protection: 1; mode=block`
   - `Content-Type: application/json; charset=UTF-8`

---

## 📁 Database Schema Overview (`franchise_ready_tracker`)

The database consists of 6 structured tables:

1. **`users`**: Secure user accounts, roles (`admin`, `user`), status (`active`, `suspended`), and last login timestamps.
2. **`departments`**: Divisions & client departments (e.g. *Business Development*, *Franchise Operations & Logistics*, *Events & Exhibitions*, *Marketing & Brand Identity*, *Quality & Regulatory Compliance*, *Legal & Contract Affairs*).
3. **`projects`**: Project codes, initiatives, departments, managers, status (`In Progress`, `Delayed / Urgent`, `Completed`), progress percentages, due dates, and latest updates.
4. **`project_updates`**: Audit history of all status and progress changes per project.
5. **`audit_logs`**: System-wide compliance and security activity log.
6. **`login_attempts`**: Security tracking for brute-force rate limiting.

---

## Shared authentication

Accounts are stored only in the PHP server's MySQL database. Login and account
creation/editing require a working PHP/MySQL deployment. Static hosting and
opening HTML files directly cannot provide shared accounts. LocalStorage is still
used for language, project display data, and the signed auth token added on main; passwords and user records are never stored there.
Each browser keeps its own HttpOnly PHP session cookie and signed auth token.

The previous offline fallback created browser-only users and compared plaintext
passwords locally. It also cached passwords after backend account changes and
automatically assigned a default administrator identity. Two independent browser
contexts reproduced the failure before this fix: an account created in file mode
in A could not log in in B. Both login forms and account operations now use the
existing shared API, and failures no longer create or authenticate local users.

**Existing browser-only users:** before loading this version on PC 1, note their
usernames, full names, and intended roles from User Management. An administrator
must recreate them once on the shared server with fresh passwords. This version
removes the obsolete browser user/password and identity caches on load. It does
not import browser roles or passwords into the database. Existing MySQL accounts
need no migration.

---

## 🚀 Accessing the Application

1. **Main Project & Updates Tracker**:
   ```
   http://localhost/franchiserdy/project-updates-tracker/index.html
   ```

2. **Executive Standalone Login Portal**:
   ```
   http://localhost/franchiserdy/project-updates-tracker/login.html
   ```

3. **Database Setup & Diagnostics Tool**:
   ```
   http://localhost/franchiserdy/project-updates-tracker/api/install.php
   ```

## Run locally and repeat the two-PC test

Requirements: PHP with PDO MySQL, MySQL/MariaDB, and a PHP-capable web server.
No frontend build is needed. Use one server/database for both PCs.

### XAMPP (this checkout)

1. Start Apache and MySQL in XAMPP. Work in
   `C:\xampp\htdocs\franchiserdy\project-updates-tracker`.
2. On a **new, empty local database only**, import `database.sql` using phpMyAdmin
   (Import → choose file → Go). It creates `franchise_ready_tracker`.
   **Do not import into an existing installation:** the script drops tables.
   Existing installations only need the correct connection settings.
3. Copy `.env.example` to `.env` and configure:

   ```dotenv
   APP_ENV=local
   APP_DEBUG=false
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=franchise_ready_tracker
   DB_USER=tracker
   DB_PASS=<database-user-password>
   ```

   Create the dedicated local DB user in phpMyAdmin's SQL tab as root:

   ```sql
   CREATE USER 'tracker'@'127.0.0.1' IDENTIFIED BY '<database-user-password>';
   GRANT SELECT, INSERT, UPDATE, DELETE ON franchise_ready_tracker.* TO 'tracker'@'127.0.0.1';
   ```

   Replace the placeholder with the same password in both places. For a remote
   database use its supplied host, port, database, and credentials instead.
4. Open `http://localhost/franchiserdy/project-updates-tracker/login.html`.
   For a freshly seeded local test database, sign in as `ibraheem01` /
   `123456789`. Change seeded passwords before using real accounts.
5. On PC 1, open the account menu → User Management → Add New User. Choose a
   unique username, full name, password, and role, then click Create User.
6. On PC 2, open the **same server** at
   `http://<server-LAN-IP>/franchiserdy/project-updates-tracker/login.html`
   and enter the new credentials without registering. Both PCs can use this URL.
   Do not use PC 2's localhost or a separate copy/database. Apache must listen on
   the LAN and the server firewall must permit its HTTP port on your private network.
7. Verify an incorrect password fails in a signed-out browser. Sign in correctly,
   refresh, and verify the session remains. Signing out on PC 2 must leave PC 1
   signed in. A normal user must not be able to manage users.

For a hosted website, serve PHP and static files together over HTTPS and set its
server-side DB variables to one shared database. A static-only host cannot run
this backend. Keep `.env` private; Apache's supplied `.htaccess` blocks it.

### Docker (alternative, fresh local installation)

Set these values in `.env` (replace both placeholders):

```dotenv
DB_PASS=<tracker-database-password>
MYSQL_ROOT_PASSWORD=<different-root-database-password>
```

Run `docker compose up --build -d`, wait for MySQL initialization, then open
`http://localhost:8080/login.html`. PC 2 uses `http://<server-LAN-IP>:8080/login.html`.
Compose now explicitly points PHP at `db:3306/franchise_ready_tracker` and keeps
database data in the `tracker-db` volume. The seed import runs only on the first
initialization. Existing Docker databases should be backed up and migrated into
the configured volume before switching; do not delete an existing volume to reset it.

### Automated browser regression

Use a disposable initialized database and Microsoft Edge. From the repo in PowerShell:

```powershell
npm.cmd install --prefix ../.test-tools playwright@1.65.1 --no-audit --no-fund
$env:NODE_PATH = (Resolve-Path ../.test-tools/node_modules).Path
$env:TEST_BASE_URL = 'http://localhost/franchiserdy/project-updates-tracker'
$env:TEST_ADMIN_USER = 'ibraheem01'
$env:TEST_ADMIN_PASSWORD = '<test-admin-password>'
node tests/cross-device-login.cjs
```

The script creates a temporary user through the UI in browser context A and logs
in through both login forms in independent context B. It checks wrong-password
rejection, session persistence and independence, admin-only user access, stale
browser identity rejection, and network failure handling. It deletes its test user
afterwards (audit records remain).
