import { chromium } from '@playwright/test';
import { writeFile, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import express from 'express';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { setAdmin } from '../server/auth.js';
const dataDir = await mkdtemp(path.join(tmpdir(), 'satyam-browser-'));
const server = createServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = 'http://localhost:' + server.address().port;
const { app, db } = await createApp({
  dataDir,
  production: true,
  publicUrl: base,
  rateLimits: false,
});
const auth = { email: 'browser-test@example.com', password: randomBytes(24).toString('hex') };
await setAdmin(db, auth.email, auth.password);
app.use(express.static(path.resolve('dist')));
app.get('/{*path}', (_req, res) => res.sendFile(path.resolve('dist/index.html')));
server.on('request', app);
const artifactDir = process.env.E2E_ARTIFACT_DIR || 'docs';
await mkdir(artifactDir, { recursive: true });
let browser;
const errors = [];
const results = [];
try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
      : {}),
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base);
  await page.waitForLoadState('networkidle');
  if ((await page.locator('.product-card').count()) !== 4)
    throw new Error('Expected 4 featured products');
  await page.screenshot({ path: path.join(artifactDir, 'preview-desktop.png'), fullPage: true });
  results.push('Desktop homepage renders 4 featured panels');
  await page.getByRole('button', { name: 'Chat with us on WhatsApp' }).click();
  await page.getByLabel('Your message', { exact: true }).fill('I need a PCC panel');
  const wa = await page.getByRole('link', { name: 'Continue on WhatsApp' }).getAttribute('href');
  if (!wa.includes('919824807690') || !wa.includes('PCC'))
    throw new Error('WhatsApp link missing correct number or message');
  await page.getByRole('button', { name: 'Close WhatsApp contact' }).click();
  results.push('WhatsApp composer uses correct phone and entered message');
  await page.goto(base + '/panels');
  await page.waitForSelector('.product-card');
  if ((await page.locator('.product-card').count()) !== 10)
    throw new Error('Expected 10 public panels');
  await page.getByRole('button', { name: 'Enclosures 1', exact: true }).click();
  if ((await page.locator('.product-card').count()) !== 1) throw new Error('Filter failed');
  await page.getByRole('button', { name: 'All panels 10', exact: true }).click();
  await page.getByLabel('Search panels', { exact: true }).fill('Compact');
  if ((await page.locator('.product-card').count()) !== 1) throw new Error('Search failed');
  await page.getByRole('button', { name: 'Simple list view' }).click();
  await page
    .getByRole('heading', { name: 'Compact Control Panel', exact: true })
    .getByRole('link')
    .click();
  await page.getByRole('button', { name: 'Request a quotation', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Your name').fill('Browser Test Customer');
  await dialog.getByLabel('Phone number').fill('9876543210');
  await dialog.getByLabel('Email address').fill('browser-customer@example.com');
  await dialog
    .getByLabel('Your requirement')
    .fill('Please quote a compact enclosure for our workshop.');
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Send quote request' }).click();
  await dialog.getByText('REQUIREMENT RECEIVED').waitFor();
  results.push('Catalogue filters, search, list view, product details and quote submission work');
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await page.goto(base + '/admin');
  await page.getByLabel('Admin email').fill(auth.email);
  await page.getByLabel('Password', { exact: true }).fill(auth.password);
  await page.getByRole('button', { name: 'Sign in securely' }).click();
  await page.getByRole('heading', { name: 'Workspace overview.' }).waitFor();
  await page.getByRole('button', { name: 'Enquiries', exact: false }).first().click();
  await page.getByRole('heading', { name: 'Browser Test Customer' }).waitFor();
  await page.locator('.enquiry-card select').selectOption('quoted');
  await page.getByRole('status').filter({ hasText: 'Changes saved.' }).waitFor();
  results.push('Admin login sees saved quote and updates its status');
  await page.getByRole('button', { name: 'Panel catalogue', exact: true }).click();
  await page.getByRole('button', { name: 'Add panel', exact: true }).click();
  const editor = page.getByRole('dialog');
  await editor.getByLabel('Panel name').fill('Browser Test Custom Panel');
  await editor.getByLabel('Short summary').fill('A custom enclosure for browser verification.');
  await editor
    .getByLabel('Full description')
    .fill('This panel exists only in the isolated test database.');
  await editor.getByLabel('Price per unit').fill('12345');
  await editor.getByLabel('Publish to website').check();
  await editor.getByRole('button', { name: 'Save panel', exact: true }).click();
  await editor.waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'Edit Browser Test Custom Panel', exact: true }).click();
  await page.getByRole('dialog').getByLabel('Price per unit').fill('14500');
  await page.getByRole('dialog').getByRole('button', { name: 'Save panel', exact: true }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });

  const publicPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await publicPage.goto(base + '/panels');
  await publicPage.getByLabel('Search panels', { exact: true }).fill('Browser Test Custom');
  await publicPage.getByRole('heading', { name: 'Browser Test Custom Panel' }).waitFor();
  if (!(await publicPage.locator('.price').textContent()).includes('14,500'))
    throw new Error('Updated price not public');
  results.push('Admin creates and edits a published panel; fresh visitor sees updated price');
  await publicPage.close();
  await page
    .getByRole('button', { name: 'Delete Browser Test Custom Panel' })
    .click({ trial: true });
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Delete Browser Test Custom Panel' }).click();
  await page
    .getByRole('button', { name: 'Edit Browser Test Custom Panel' })
    .waitFor({ state: 'hidden' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(artifactDir, 'preview-admin.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth))
    throw new Error('Mobile admin workspace overflows');
  await page.getByRole('button', { name: 'Add panel', exact: true }).click();
  if (await page.getByRole('dialog').evaluate((el) => el.scrollWidth > el.clientWidth))
    throw new Error('Mobile panel editor overflows');
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel', exact: true }).click();
  results.push('Authenticated mobile admin workspace and panel editor fit viewport');
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.getByRole('heading', { name: 'Welcome back.' }).waitFor();
  results.push('Admin delete confirmation and logout work');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(artifactDir, 'preview-mobile.png'), fullPage: true });
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Our panels' })
    .click();
  await page.waitForSelector('.product-card');
  for (const route of ['/', '/panels', '/about', '/contact', '/privacy', '/admin']) {
    await page.goto(base + route);
    await page.waitForLoadState('networkidle');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    if (overflow) throw new Error('Horizontal overflow at mobile ' + route);
  }
  results.push('390px mobile navigation and all public/admin pages fit viewport');
  if (errors.length) throw new Error(errors.join('; '));
  await writeFile(
    path.join(artifactDir, 'browser-verification.json'),
    JSON.stringify(
      {
        verifiedAt: new Date().toISOString(),
        browser: 'Chromium via Playwright',
        results,
        pageErrors: errors,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ passed: results, pageErrors: errors }, null, 2));
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  db.close();
  if (
    path.dirname(path.resolve(dataDir)) !== path.resolve(tmpdir()) ||
    !path.basename(dataDir).startsWith('satyam-browser-')
  )
    throw new Error('Unexpected temporary directory');
  await rm(dataDir, { recursive: true, force: true });
}
