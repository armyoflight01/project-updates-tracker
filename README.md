# Project Updates Tracker

PHP 8, MySQL/MariaDB, and static HTML/JavaScript. Accounts and projects live in MySQL; each browser has its own PHP session cookie. The interface supports English and Arabic.

## Local setup

1. Start Apache and MySQL in XAMPP. Use phpMyAdmin to create an empty local database, for example `tracker_local`.
2. Import `database.sql` into that database. It creates tables only; it does not install demo data or an administrator.
3. Create `.env` in this project root (do not commit it):

   ```ini
   APP_ENV=local
   DB_HOST=127.0.0.1
   DB_PORT=13316
   DB_NAME=tracker_local
   DB_USER=root
   DB_PASS=
   ```

   Set `DB_PORT` to the port shown in your XAMPP control panel.
4. From a **local command line**, run `php admin/generate-admin-sql.php`. It prints a one-time random password and SQL. Keep the password private and run the SQL in phpMyAdmin against the local database. Never publish the generator output.
5. Open `http://localhost/franchiserdy/project-updates-tracker/login.html` (adjust the path to match your XAMPP `htdocs`).

The public `api/install.php` is retired and returns 404. The `admin/`, `migrations/`, and `tests/` folders are blocked by `.htaccess`; keep them off the production web server where possible.

## Existing database upgrade

Back up the **database and files first**. Import `migrations/2026-12-06-ownership-and-session-version.sql` once in phpMyAdmin. It adds `users.auth_version` and `projects.owner_user_id`. Existing project IDs, codes, dates, and records remain intact. Existing projects have no verified owner; an Admin must review and assign one. The project-manager display name is not ownership evidence. Old browser sessions need a new login after upgrade.

Project codes remain unique in the database. New projects use FRDY-01 through FRDY-10; the application shows used codes and rejects duplicates, including simultaneous submissions. Legacy codes remain readable and editable without renaming. Before any cleanup or rename, run `admin/inspect-before-cleanup.sql` in phpMyAdmin. Review FRDE06 and FRDY06 against FRDY-06 by ID; do not merge or rename if multiple rows could map to one code.

## Production deployment handoff (authorized administrator)

1. Export a full SQL backup with phpMyAdmin and download a copy of all site files. Verify that the SQL contains the expected tables and rows. Store backups in protected storage **outside `htdocs`** with limited access.
2. Restore the backup into an isolated database and open the restored site against that database. Check account count, project count, login, and a sample project. Record the restore date and outcome before modifying production.
3. Run the read-only `admin/inspect-before-cleanup.sql` on production and save its output. It lists candidate test project IDs and linked update IDs, FRDE06/FRDY06 conflicts, dates requiring review, and projects needing ownership assignment. Obtain owner approval for the **exact IDs** before any deletion or date correction. This release performs neither.
4. Apply the migration to the existing production database once. Do **not** import `database.sql` over it. Check that both new columns exist and that project/user row counts match the backup.
5. Privately generate password rotations for every account, including the administrator and any password previously shared in chat, with `php admin/generate-rotation-sql.php USERNAME` on a trusted local machine. Run each generated SQL statement through the administrator's private phpMyAdmin session. Convey each new password to its owner through a private channel and require a change after login. The SQL increments `auth_version`, invalidating old sessions; verify old passwords fail. Never send passwords or SQL output to logs, chat, Git, or tickets.
6. Set production `.env` with the hosting control panel's exact MySQL values:

   ```ini
   APP_ENV=production
   DB_HOST=<MYSQL_HOSTNAME>
   DB_PORT=3306
   DB_NAME=<FULL_DATABASE_NAME>
   DB_USER=<MYSQL_USERNAME>
   DB_PASS=<MYSQL_PASSWORD>
   ```

   Upload `.env` privately and confirm direct web access to it is denied. Do not copy local XAMPP connection values to hosting.
7. Upload the release files over HTTPS. Remove **any old `api/install.php` from the server**; the new file is a 404 stub and `.htaccess` also denies direct access. Remove any old public demo/installer files. Check that `https://<YOUR_DOMAIN>/api/install.php` cannot run, login has no sample credentials, and HTTP redirects to HTTPS. If the host does not honor `.htaccess`, configure equivalent restrictions in its control panel before use.
8. Sign in as Admin and assign owners to legacy projects after reviewing real ownership. Verify one User can edit their own project and receives 403 for another User's project; verify only Admin can delete. Test a fresh account from two devices on the same URL and reject a wrong password. Verify logout and rotation invalidate sessions.
9. Review the four reported finance dates with the data owner. A stored `2026-02-12` is **12 February 2026**, while `2026-12-12` is **12 December 2026**. Do not correct them until the owner identifies the exact record IDs and intended dates. Confirm save/reopen preserves the selected day.
10. Back up daily or after each workday, retain daily copies for 30 days and monthly copies for 12 months, encrypt/protect off-web storage, and run an isolated restore test monthly. On InfinityFree free hosting, use an external reminder/administrator to perform phpMyAdmin exports and file downloads because server cron and remote MySQL access are unavailable. Record backup completion and restore results.

`Reset Sample Data` is removed. No startup path seeds demo records. Production deletion of candidate test records requires the verified backup and owner approval above.

## Local synthetic verification

Create a separate **empty** database named exactly `tracker_security_test` and import `database.sql` into it. From this checkout in PowerShell:

```powershell
npm.cmd install --prefix .test-tools playwright
$env:DB_HOST='127.0.0.1'; $env:DB_PORT='13316'; $env:DB_NAME='tracker_security_test'; $env:DB_USER='root'; $env:DB_PASS=''; $env:APP_ENV='local'
& 'C:\xampp\php\php.exe' -S 127.0.0.1:18081 -t .
```

In a second PowerShell window in this checkout:

```powershell
$env:NODE_PATH=(Resolve-Path '.test-tools\node_modules').Path
node tests/security-flow.cjs
```

Adjust the local MySQL port if needed. The test runner seeds random synthetic credentials into `tracker_security_test` and launches Edge and Chrome; both must be installed. It checks account creation in one browser and login in the other, roles, wrong password, authorization, code uniqueness, overdue totals at a fixed date, date round-trip, and session invalidation. Run it only against a fresh synthetic database. Do not point it at production.
