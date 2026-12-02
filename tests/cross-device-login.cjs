// Run against a disposable, initialized database; creates and deletes one test user.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const base = (process.env.TEST_BASE_URL || 'http://127.0.0.1:18080').replace(/\/$/, '');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const username = `device_test_${Date.now()}`;
  const password = 'Test-only-782!';
  let a, userId;
  try {
    a = await browser.newContext();
    const b = await browser.newContext();
    a.setDefaultTimeout(15000);
    b.setDefaultTimeout(15000);
    const pageA = await a.newPage(), pageB = await b.newPage();
    const errors = [];
    for (const page of [pageA, pageB]) page.on('pageerror', error => errors.push(error.message));
    await pageA.goto(`${base}/login.html`);
    await pageA.fill('#inputUsername', process.env.TEST_ADMIN_USER || 'ibraheem01');
    await pageA.fill('#inputPassword', process.env.TEST_ADMIN_PASSWORD || '123456789');
    await pageA.click('#btnSubmitLogin');
    await pageA.waitForURL('**/index.html');
    await pageA.waitForFunction(() => document.querySelector('#userRoleBadge').textContent.toLowerCase().includes('admin'));
    await pageA.click('#btnUserMenu');
    await pageA.click('#btnOpenUserManagement');
    await pageA.click('#btnToggleAddUserForm');
    await pageA.fill('#newUsername', username);
    await pageA.fill('#newUserFullName', 'Cross Device Test');
    await pageA.fill('#newUserPassword', password);
    const created = pageA.waitForResponse(r => r.url().includes('users.php?action=create'));
    await pageA.click('#addUserForm button[type=submit]');
    const result = await (await created).json();
    assert.equal(result.success, true, result.message);
    userId = result.data.id;

    // A forged/stale local identity must not authenticate a fresh browser.
    await pageB.goto(`${base}/index.html`);
    await pageB.evaluate(() => localStorage.setItem('franchise_ready_auth_session', JSON.stringify({username:'ibraheem01', role:'admin'})));
    await pageB.evaluate(() => localStorage.setItem('franchise_ready_users_v2', JSON.stringify([{username:'ibraheem01', password:'123456789', role:'admin'}])));
    await pageB.reload();
    assert.equal(await pageB.locator('#userRoleBadge').textContent(), 'Guest');
    assert.equal(await pageB.evaluate(() => localStorage.getItem('franchise_ready_users_v2')), null);
    await pageB.click('#btnUserMenu');
    await pageB.fill('#loginUsername', username);
    await pageB.fill('#loginPassword', 'incorrect-password');
    const rejected = pageB.waitForResponse(r => r.url().includes('auth.php?action=login'));
    await pageB.click('#loginForm button[type=submit]');
    assert.equal((await rejected).status(), 401);
    assert.equal((await (await b.request.get(`${base}/api/auth.php?action=check`)).json()).success, false);

    // Dashboard login uses the record created by A, without registering in B.
    await pageB.fill('#loginPassword', password);
    await pageB.click('#loginForm button[type=submit]');
    await pageB.locator('#loginModal').waitFor({state:'hidden'});
    const identityB = await (await b.request.get(`${base}/api/auth.php?action=check`)).json();
    assert.equal(identityB.data.username, username);
    assert.equal(identityB.data.role, 'user');
    assert.equal((await b.request.get(`${base}/api/users.php`)).status(), 403);
    const cookieA = (await a.cookies()).find(c => c.name === 'PHPSESSID');
    const cookieB = (await b.cookies()).find(c => c.name === 'PHPSESSID');
    assert.notEqual(cookieA.value, cookieB.value);
    assert(cookieA.httpOnly && cookieB.httpOnly);
    for (const page of [pageA, pageB]) {
      assert.equal(await page.evaluate(() => localStorage.getItem('franchise_ready_users_v2')), null);
      assert.equal(await page.evaluate(() => localStorage.getItem('franchise_ready_auth_session')), null);
    }

    // Logout B leaves A signed in. Also exercise the standalone login page.
    await b.request.post(`${base}/api/auth.php?action=logout`);
    assert.equal((await (await a.request.get(`${base}/api/auth.php?action=check`)).json()).data.role, 'admin');
    await pageB.goto(`${base}/login.html`);
    await pageB.fill('#inputUsername', username);
    await pageB.fill('#inputPassword', password);
    await pageB.click('#btnSubmitLogin');
    await pageB.waitForURL('**/index.html');
    await pageB.reload();
    await pageB.waitForFunction(name => document.querySelector('#userNameLabel').textContent === name, username);

    // Network failure must not report account creation or local sign-in success.
    await pageA.route('**/api/users.php?action=create', route => route.abort());
    await pageA.click('#btnToggleAddUserForm');
    await pageA.fill('#newUsername', `${username}_offline`);
    await pageA.fill('#newUserFullName', 'Must Not Exist');
    await pageA.fill('#newUserPassword', password);
    await pageA.click('#addUserForm button[type=submit]');
    await pageA.waitForFunction(() => document.querySelector('#errNewUsername').textContent.includes('Cannot connect'));
    assert.equal(await pageA.evaluate(() => localStorage.getItem('franchise_ready_users_v2')), null);
    await b.request.post(`${base}/api/auth.php?action=logout`);
    await pageB.goto(`${base}/login.html`);
    await pageB.route('**/api/auth.php?action=login', route => route.abort());
    await pageB.fill('#inputUsername', username);
    await pageB.fill('#inputPassword', password);
    await pageB.click('#btnSubmitLogin');
    await pageB.locator('#loginAlert').waitFor({state:'visible'});
    assert.equal((await (await b.request.get(`${base}/api/auth.php?action=check`)).json()).success, false);
    const filePage = await b.newPage();
    const { pathToFileURL } = require('node:url');
    const path = require('node:path');
    await filePage.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    assert.equal(await filePage.locator('#userRoleBadge').textContent(), 'Guest');
    await filePage.goto(pathToFileURL(path.resolve(__dirname, '../login.html')).href);
    await filePage.fill('#inputUsername', 'ibraheem01');
    await filePage.fill('#inputPassword', '123456789');
    await filePage.click('#btnSubmitLogin');
    assert.match(await filePage.locator('#loginAlert').textContent(), /shared server/);
    assert.deepEqual(errors, []);
    console.log('PASS: shared user creation, both login forms, wrong password, independent sessions, reload, admin restriction, stale identity, and backend failures.');
  } finally {
    if (userId) {
      const cleanup = await a.request.post(`${base}/api/users.php?action=delete`, {data:{id:userId}});
      assert.equal(cleanup.status(), 200, 'Test account cleanup failed');
    }
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
