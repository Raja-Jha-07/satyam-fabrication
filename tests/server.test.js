import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { createApp } from '../server/app.js';
import { setAdmin } from '../server/auth.js';
import { openDatabase, listProducts } from '../server/db.js';

const origin = 'http://localhost:3000';
const password = 'Test-only-secret-8274!';
async function fixture(rateLimits = false) {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'satyam-test-'));
  const context = await createApp({ dataDir, publicUrl: origin, rateLimits, production: true });
  await setAdmin(context.db, 'admin@example.com', password);
  const server = context.app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const call = (route, method = 'GET', body, cookie, csrf, requestOrigin = origin) =>
    fetch(url + route, {
      method,
      headers: {
        Origin: requestOrigin,
        ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(cookie ? { Cookie: cookie } : {}),
        ...(csrf ? { 'X-CSRF-Token': csrf } : {}),
      },
      ...(body === undefined
        ? {}
        : { body: body instanceof FormData ? body : JSON.stringify(body) }),
    });
  const close = async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    context.db.close();
  };
  return { ...context, call, close, cleanup: () => rm(dataDir, { recursive: true, force: true }) };
}

test('catalogue, security boundaries, uploads, enquiries and persistence', async (t) => {
  const f = await fixture();
  let cookie, csrf, product, enquiry;
  try {
    await t.test(
      'published catalogue only; authentication required for all admin data',
      async () => {
        const res = await f.call('/api/products');
        assert.equal(res.status, 200);
        assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
        const products = await res.json();
        assert.equal(products.length, 10);
        assert.ok(products.every((p) => p.published));
        assert.equal((await f.call('/api/products/three-phase-panel-reference')).status, 404);
        assert.equal((await f.call('/api/admin/products')).status, 401);
        assert.equal((await f.call('/api/admin/enquiries')).status, 401);
        assert.equal((await f.call('/api/admin/products', 'POST', {})).status, 401);
        assert.equal((await f.call('/api/admin/uploads', 'POST', new FormData())).status, 401);
        assert.notEqual(
          f.db.prepare('SELECT password_hash FROM admins').get().password_hash,
          password,
        );
      },
    );
    await t.test('cross-origin mutations rejected; login sets protected cookie', async () => {
      assert.equal(
        (
          await f.call(
            '/api/auth/login',
            'POST',
            { email: 'admin@example.com', password },
            null,
            null,
            'https://evil.example',
          )
        ).status,
        403,
      );
      assert.equal(
        (await f.call('/api/auth/login', 'POST', { email: 'admin@example.com', password: 'wrong' }))
          .status,
        401,
      );
      const res = await f.call('/api/auth/login', 'POST', { email: 'admin@example.com', password });
      assert.equal(res.status, 200);
      const setCookie = res.headers.get('set-cookie');
      assert.match(setCookie, /HttpOnly/);
      assert.match(setCookie, /SameSite=Strict/);
      cookie = setCookie.split(';')[0];
      csrf = (await res.json()).csrf;
      assert.equal((await f.call('/api/auth/me', 'GET', undefined, cookie)).status, 200);
      assert.equal((await f.call('/api/admin/products', 'POST', {}, cookie)).status, 403);
    });
    await t.test('drafts, publishing, validation and stable product URLs', async () => {
      const body = {
        name: 'Test Panel',
        category: 'Enclosures',
        summary: 'Custom test enclosure for integration testing.',
        description: 'A test description with clear fabrication scope.',
        image: '/images/pcc-control.jpg',
        price: null,
        featured: false,
        published: false,
        specifications: [{ label: 'Finish', value: 'As quoted' }],
      };
      const res = await f.call('/api/admin/products', 'POST', body, cookie, csrf);
      assert.equal(res.status, 201);
      product = await res.json();
      assert.equal((await f.call(`/api/products/${product.slug}`)).status, 404);
      const changed = await f.call(
        `/api/admin/products/${product.id}`,
        'PUT',
        { ...product, name: 'Updated Test Panel', price: 12500, published: true },
        cookie,
        csrf,
      );
      assert.equal(changed.status, 200);
      assert.equal((await changed.json()).slug, product.slug);
      const pub = await (await f.call(`/api/products/${product.slug}`)).json();
      assert.equal(pub.price, 12500);
      assert.equal(pub.name, 'Updated Test Panel');
      assert.equal(
        (
          await f.call(
            `/api/admin/products/${product.id}`,
            'PUT',
            { ...body, price: -1 },
            cookie,
            csrf,
          )
        ).status,
        400,
      );
      assert.equal(
        (
          await f.call(
            '/api/admin/products',
            'POST',
            { ...body, image: 'https://evil.example/tracker.svg' },
            cookie,
            csrf,
          )
        ).status,
        400,
      );
    });
    await t.test('uploads inspect bytes and reject SVG; valid image stored as WebP', async () => {
      const invalid = new FormData();
      invalid.append(
        'image',
        new Blob(['<svg><script>alert(1)</script></svg>'], { type: 'image/jpeg' }),
        'fake.jpg',
      );
      assert.equal((await f.call('/api/admin/uploads', 'POST', invalid, cookie, csrf)).status, 400);
      const png = await sharp({
        create: { width: 30, height: 30, channels: 3, background: '#fff' },
      })
        .png()
        .toBuffer();
      const valid = new FormData();
      valid.append('image', new Blob([png], { type: 'image/png' }), 'panel.png');
      const response = await f.call('/api/admin/uploads', 'POST', valid, cookie, csrf);
      assert.equal(response.status, 201);
      const image = (await response.json()).image;
      assert.match(image, /^\/uploads\/[a-f0-9-]+\.webp$/);
      const file = await f.call(image);
      assert.equal(file.status, 200);
      assert.match(file.headers.get('content-type'), /image\/webp/);
      assert.equal((await readdir(path.join(f.dataDir, 'uploads'))).length, 1);
    });
    await t.test(
      'quote request validation, persistent inbox, statuses and no public PII',
      async () => {
        const body = {
          name: 'Test Customer',
          phone: '9876543210',
          email: 'customer@example.com',
          company: 'Test business',
          quantity: 2,
          message: 'Please quote a custom panel enclosure.',
          consent: true,
          productId: product.id,
          website: '',
        };
        assert.equal(
          (await f.call('/api/enquiries', 'POST', { ...body, consent: false })).status,
          400,
        );
        assert.equal(
          (await f.call('/api/enquiries', 'POST', { ...body, productId: 'sf-011' })).status,
          400,
        );
        const res = await f.call('/api/enquiries', 'POST', body);
        assert.equal(res.status, 201);
        enquiry = (await res.json()).id;
        const inbox = await (await f.call('/api/admin/enquiries', 'GET', undefined, cookie)).json();
        assert.equal(inbox.length, 1);
        assert.equal(inbox[0].productName, 'Updated Test Panel');
        assert.equal(inbox[0].id, enquiry);
        assert.equal(
          (
            await f.call(
              `/api/admin/enquiries/${enquiry}`,
              'PATCH',
              { status: 'quoted' },
              cookie,
              csrf,
            )
          ).status,
          200,
        );
        assert.equal(
          (
            await f.call(
              `/api/admin/enquiries/${enquiry}`,
              'PATCH',
              { status: 'arbitrary' },
              cookie,
              csrf,
            )
          ).status,
          400,
        );
        assert.equal(
          (await f.call(`/api/admin/products/${product.id}`, 'DELETE', undefined, cookie, csrf))
            .status,
          200,
        );
        assert.equal((await f.call('/api/admin/enquiries', 'GET', undefined, cookie)).status, 200);
      },
    );
    await t.test('session logout revokes server access', async () => {
      assert.equal((await f.call('/api/auth/logout', 'POST', undefined, cookie, csrf)).status, 200);
      assert.equal((await f.call('/api/auth/me', 'GET', undefined, cookie)).status, 401);
    });
    await f.close();
    await t.test('database reopens with saved changes and does not reseed deleted products', () => {
      const db = openDatabase(f.dataDir);
      try {
        assert.equal(
          listProducts(db, true).some((p) => p.id === product.id),
          false,
        );
        assert.equal(
          db.prepare('SELECT status FROM enquiries WHERE id=?').get(enquiry).status,
          'quoted',
        );
        assert.equal(listProducts(db, true).length, 11);
      } finally {
        db.close();
      }
    });
  } finally {
    if (f.db.isOpen) await f.close();
    await f.cleanup();
  }
});
test('login throttling limits repeated attempts', async () => {
  const f = await fixture(true);
  try {
    for (let i = 0; i < 10; i++)
      assert.equal((await f.call('/api/auth/login', 'POST', {})).status, 400);
    assert.equal((await f.call('/api/auth/login', 'POST', {})).status, 429);
  } finally {
    await f.close();
    await f.cleanup();
  }
});
test('password reset revokes sessions and enforces password length', async () => {
  const f = await fixture();
  try {
    await assert.rejects(setAdmin(f.db, 'admin@example.com', 'short'));
    const login = await f.call('/api/auth/login', 'POST', { email: 'admin@example.com', password });
    const cookie = login.headers.get('set-cookie').split(';')[0];
    await setAdmin(f.db, 'admin@example.com', 'A-different-long-test-password!');
    assert.equal((await f.call('/api/auth/me', 'GET', undefined, cookie)).status, 401);
    assert.equal(
      (await f.call('/api/auth/login', 'POST', { email: 'admin@example.com', password })).status,
      401,
    );
  } finally {
    await f.close();
    await f.cleanup();
  }
});
