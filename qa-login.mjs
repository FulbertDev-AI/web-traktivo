export default async function run(page, ui) {
  await page.goto('http://localhost:3000/login');
  await page.waitForFunction(() => Object.keys(document.querySelector('form') || {}).some(k => k.startsWith('__react')), { timeout: 20000 }).catch(() => { });
  await page.locator('#phone').fill('+22870000001');
  await page.locator('#password').fill('Admin1234!');
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(6000);

  const pages = {};
  for (const p of ['users', 'machines', 'orders', 'requests', 'disputes']) {
    await page.goto(`http://localhost:3000/${p}`);
    await page.waitForTimeout(3500);
    pages[p] = (await page.evaluate(() => document.body.innerText)).slice(0, 350);
  }
  return pages;

  const url = page.url();
  const text = await page.evaluate(() => document.body.innerText);
  const token = await page.evaluate(() => document.cookie);
  return { url, text: text.slice(0, 800), cookies: token };
}
