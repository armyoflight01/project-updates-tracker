# Server Access & Deployment Reference

## SSH Connection

```bash
ssh -p 65002 u805024096@178.16.135.22
```

- **Connection verified**: SSH access works using existing key authentication (no password prompt needed).
- **Hostname**: `id-dci-web1784.main-hosting.eu`
- **User**: `u805024096` (UID 805024096)
- **Home directory**: `/home/u805024096`
- **Panel**: Hostinger (HPanel/HCDN)

## Project Deployment

- **Domain**: `franchiserdy.xyz`
- **Project folder**: `/home/u805024096/domains/franchiserdy.xyz/public_html`
- **Live URL**: `https://franchiserdy.xyz/`

### Verified deployment state (2026-12-09)

| Check | Result |
|-------|--------|
| HTTPS homepage | HTTP 200, valid SSL, page title: "Franchise Ready | Sign In - تسجيل الدخول" |
| Top-level files present | `index.html`, `login.html`, `config.php`, `database.sql`, `docker-compose.yml`, `Dockerfile`, `.env`, `.htaccess`, `api/`, `assets/`, `css/`, `js/`, `migrations/`, `scripts/` |
| `.env` | Present (contents **not** read or exposed) |
| PHP syntax | `config.php`, `api/projects.php`, `api/departments.php` — no syntax errors |
| API without auth | `https://franchiserdy.xyz/api/projects.php` returns HTTP 401 `{"success":false,"message":"Unauthorized..."}` — expected session protection |
| Git state | Detached HEAD at commit `f5310e30e03ba8af0f4c481b61ebaa27336655ec` ("new updates"), committed 2026-12-09T11:16:29+08:00 |

## Important Notes for Future Deployment

1. **No changes were made on the server** during this access — the inspection was read-only.
2. **Do not read or log `.env` contents** — treat as sensitive and do not expose.
3. The project is deployed on Hostinger shared hosting with HCDN/HPanel.
4. When asked to deploy, verify the same paths and check that the live site matches the expected branch/commit before making changes.
