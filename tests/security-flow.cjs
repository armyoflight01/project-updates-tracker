// Run only against a fresh tracker_security_test database on the local PHP server.
const { chromium } = require('playwright');
const { randomBytes } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:18081';
const secret = () => randomBytes(24).toString('hex');
const accounts = [
  {username:'test_admin', fullName:'Synthetic Administrator', role:'admin', password:secret()},
  {username:'test_user_one', fullName:'Synthetic User One', role:'user', password:secret()},
  {username:'test_user_two', fullName:'Synthetic User Two', role:'user', password:secret()}
];
const php = process.env.TEST_PHP || 'C:/xampp/php/php.exe';
const seed = JSON.parse(execFileSync(php, [path.join(__dirname,'seed-synthetic.php')], {
  input: JSON.stringify(accounts),
  env: {...process.env, DB_NAME:'tracker_security_test',DB_HOST:'127.0.0.1',DB_PORT:'13316',DB_USER:'root',DB_PASS:''}
}).toString());
const due = {yesterday:'2026-12-05',today:'2026-12-06',tomorrow:'2026-12-07'};

(async () => {
  const browser = await chromium.launch({channel:'msedge',headless:true});
  const chromeBrowser = await chromium.launch({channel:'chrome',headless:true});
  const contexts = await Promise.all(accounts.map(() => browser.newContext()));
  const pages = await Promise.all(contexts.map(c => c.newPage()));
  for (const page of pages) await page.clock.install({time:new Date('2026-12-06T12:00:00+03:00')});
  try {
    const guest = await browser.newContext();
    assert.equal((await guest.request.get(`${base}/api/projects.php`)).status(),401);
    assert.equal((await guest.request.get(`${base}/api/users.php`)).status(),401);
    assert.equal((await guest.request.get(`${base}/api/departments.php`)).status(),401);
    assert.equal((await guest.request.get(`${base}/api/install.php`)).status(),404);
    assert.notEqual((await guest.request.get(`${base}/api/auth.php?action=unlock`)).status(),200);
    const loginHtml = await (await guest.request.get(`${base}/login.html`)).text();
    assert(!loginHtml.includes('Auto Fill') && !loginHtml.includes('api/install.php'));

    for (let i=0;i<accounts.length;i++) {
      const page=pages[i], account=accounts[i];
      await page.goto(`${base}/login.html`);
      await page.fill('#inputUsername',account.username);
      await page.fill('#inputPassword',account.password);
      await page.click('#btnSubmitLogin');
      await page.waitForURL('**/index.html');
      await page.waitForFunction(role=>document.querySelector('#userRoleBadge').textContent.toLowerCase().includes(role),account.role);
      const check = await (await contexts[i].request.get(`${base}/api/auth.php?action=check`)).json();
      assert.equal(check.data.role,account.role);
    }
    const [admin,u1,u2]=contexts;
    const cookies=await Promise.all(contexts.map(c=>c.cookies()));
    assert.equal(new Set(cookies.map(c=>c.find(v=>v.name==='PHPSESSID').value)).size,3);
    assert(cookies.every(c=>c.find(v=>v.name==='PHPSESSID').httpOnly));
    assert.equal((await u1.request.get(`${base}/api/users.php`)).status(),403);

    // Admin creates a new account in browser A; fresh browser B logs in.
    const createdPassword=secret(), createdName='new_device_'+Date.now();
    await pages[0].click('#btnUserMenu');
    await pages[0].click('#btnOpenUserManagement');
    await pages[0].click('#btnToggleAddUserForm');
    await pages[0].fill('#newUsername',createdName);
    await pages[0].fill('#newUserFullName','New Device User');
    await pages[0].fill('#newUserPassword',createdPassword);
    const createResponse=pages[0].waitForResponse(r=>r.url().includes('users.php?action=create'));
    await pages[0].click('#addUserForm button[type=submit]');
    assert.equal((await (await createResponse).json()).success,true);
    const fresh=await chromeBrowser.newContext(), freshPage=await fresh.newPage();
    await freshPage.goto(`${base}/login.html`);
    await freshPage.fill('#inputUsername',createdName);
    await freshPage.fill('#inputPassword',secret());
    const wrong=freshPage.waitForResponse(r=>r.url().includes('auth.php?action=login'));
    await freshPage.click('#btnSubmitLogin');
    assert.equal((await wrong).status(),401);
    await freshPage.fill('#inputPassword',createdPassword);
    await freshPage.click('#btnSubmitLogin');
    await freshPage.waitForURL('**/index.html');
    assert.equal((await (await fresh.request.get(`${base}/api/auth.php?action=check`)).json()).data.role,'user');

    const project = (code,date,status='In Progress')=>({
      project_code:code,project_name:`Synthetic ${code}`,client_department:'Synthetic Test Department',
      project_manager:'Display Name Only',status,progress:0,due_date:date,latest_updates:'Synthetic update'
    });
    const created=[];
    for (const [code,date,status] of [
      ['FRDY-01',due.yesterday,'In Progress'],['FRDY-02',due.today,'In Progress'],
      ['FRDY-03',due.tomorrow,'In Progress'],['FRDY-04',due.yesterday,'Completed']
    ]) {
      const res=await u1.request.post(`${base}/api/projects.php?action=create`,{data:project(code,date,status)});
      assert.equal(res.status(),201);
      created.push((await res.json()).data.id);
    }
    const own=created[0];
    assert.equal((await u2.request.post(`${base}/api/projects.php?action=update`,{data:{id:own,...project('FRDY-01',due.yesterday)}})).status(),403);
    assert.equal((await u2.request.post(`${base}/api/projects.php?action=quick_update`,{data:{id:own,latest_updates:'Unauthorized'}})).status(),403);
    assert.equal((await u2.request.post(`${base}/api/projects.php?action=delete`,{data:{id:own}})).status(),403);
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=update`,{data:{id:own,...project('FRDY-01',due.yesterday),latest_updates:'Own update'}})).status(),200);
    assert.equal((await (await u1.request.get(`${base}/api/projects.php?id=${own}`)).json()).data.due_date,due.yesterday);
    assert.equal((await admin.request.post(`${base}/api/projects.php?action=update`,{data:{id:seed.legacyProjectId,project_name:'Legacy record updated'}})).status(),200);
    assert.equal((await (await admin.request.get(`${base}/api/projects.php?id=${seed.legacyProjectId}`)).json()).data.project_code,'PRJ-110');
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=update`,{data:{id:own,...project('FRDY-01','2026-02-12')}})).status(),200);
    assert.equal((await (await u1.request.get(`${base}/api/projects.php?id=${own}`)).json()).data.due_date,'2026-02-12');
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=update`,{data:{id:own,...project('FRDY-01',due.yesterday)}})).status(),200);
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=update`,{data:{id:seed.legacyProjectId,project_name:'Denied'}})).status(),403);
    assert.equal((await admin.request.post(`${base}/api/projects.php?action=assign_owner`,{data:{id:seed.legacyProjectId,owner_user_id:seed.ids.test_user_two}})).status(),200);
    assert.equal((await u2.request.post(`${base}/api/projects.php?action=quick_update`,{data:{id:seed.legacyProjectId,latest_updates:'Assigned owner update'}})).status(),200);
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=assign_owner`,{data:{id:own,owner_user_id:seed.ids.test_user_two}})).status(),403);
    const concurrent=await Promise.all([u1,u2].map(c=>c.request.post(`${base}/api/projects.php?action=create`,{data:project('FRDY-05',due.tomorrow)})));
    assert.deepEqual(concurrent.map(r=>r.status()).sort(),[201,409]);
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=delete`,{data:{id:created[3]}})).status(),403);
    assert.equal((await admin.request.post(`${base}/api/projects.php?action=delete`,{data:{id:created[3]}})).status(),200);

    await pages[1].reload();
    await pages[1].waitForFunction(()=>document.querySelector('#kpiOverdue').textContent==='2');
    await pages[1].click('[data-filter="overdue"]');
    assert.equal(await pages[1].locator('#projectsTableBody tr').count(),2);
    await pages[1].click('#btnOpenNewModal');
    assert.equal(await pages[1].locator('#projectCode option[value="FRDY-01"]').isDisabled(),true);
    assert.equal(await pages[1].locator('#projectCode option[value="FRDY-06"]').isDisabled(),false);

    for (let number=6;number<=10;number++) {
      const code=`FRDY-${String(number).padStart(2,'0')}`;
      assert.equal((await u1.request.post(`${base}/api/projects.php?action=create`,{data:project(code,due.tomorrow)})).status(),201);
    }
    // FRDY-04 was freed by the admin deletion above; fill it to exhaust the pool.
    assert.equal((await u1.request.post(`${base}/api/projects.php?action=create`,{data:project('FRDY-04',due.tomorrow)})).status(),201);
    await pages[1].reload();
    await pages[1].click('#btnOpenNewModal');
    assert.match(await pages[1].locator('#projectCodeAvailability').textContent(),/all ten|جميع/i);
    await pages[1].click('#btnCloseModal');
    await pages[1].click('#btnLangToggle');
    await pages[1].click('#btnOpenNewModal');
    assert.match(await pages[1].locator('#projectCodeAvailability').textContent(),/جميع/);
    await pages[1].click('#btnCloseModal');
    const csvDownload = pages[1].waitForEvent('download');
    await pages[1].click('#btnExportCSV');
    const csv = await csvDownload;
    const csvPath = await csv.path();
    assert.match(require('node:fs').readFileSync(csvPath,'utf8'),/FRDY-01/);

    // Admin rotation invalidates every prior session for that account.
    const replacement=secret();
    const updated=await admin.request.post(`${base}/api/users.php?action=update`,{data:{id:seed.ids.test_user_two,username:accounts[2].username,fullName:accounts[2].fullName,role:'user',status:'active',password:replacement}});
    assert.equal(updated.status(),200);
    assert.equal((await (await u2.request.get(`${base}/api/auth.php?action=check`)).json()).success,false);
    assert.equal((await u2.request.post(`${base}/api/auth.php?action=login`,{data:{username:accounts[2].username,password:accounts[2].password}})).status(),401);
    assert.equal((await u2.request.post(`${base}/api/auth.php?action=login`,{data:{username:accounts[2].username,password:replacement}})).status(),200);
    await u2.request.post(`${base}/api/auth.php?action=logout`);
    assert.equal((await (await u1.request.get(`${base}/api/auth.php?action=check`)).json()).success,true);
    console.log('PASS: synthetic 3-account browser/API flow, shared login, wrong password, ownership, admin deletion, unique FRDY codes, fixed overdue count/list, date round-trip, session rotation/logout, signed-out routes.');
  } finally { await chromeBrowser.close(); await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
