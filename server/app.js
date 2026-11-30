import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import multer from 'multer';
import sharp from 'sharp';
import { randomBytes, randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { openDatabase, listProducts } from './db.js';
import { categories } from './seed.js';
import { verifyPassword, passwordHash, createSession, readSession } from './auth.js';

const text = (min, max) => z.string().trim().min(min).max(max);
const productSchema = z.object({
  name: text(2, 100),
  category: z.enum(categories),
  summary: text(10, 240),
  description: text(10, 5000),
  image: z.string().regex(/^\/(images\/[a-zA-Z0-9-]+\.(jpg|png|webp)|uploads\/[a-f0-9-]+\.webp)$/),
  price: z.number().finite().min(0).max(1000000000).nullable(),
  featured: z.boolean(),
  published: z.boolean(),
  specifications: z.array(z.object({ label: text(1, 60), value: text(1, 200) })).max(15),
});
const enquirySchema = z.object({
  name: text(2, 100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{10,20}$/),
  email: z.union([z.email().max(254), z.literal('')]),
  company: z.string().trim().max(120),
  productId: z.string().max(100).optional(),
  quantity: z.number().int().min(1).max(10000),
  message: text(10, 3000),
  consent: z.literal(true),
  website: z.string().max(200).optional(),
});
export async function createApp({
  dataDir = path.resolve(process.env.DATA_DIR || 'data'),
  production = false,
  publicUrl = process.env.PUBLIC_URL || 'http://localhost:3000',
  trustProxy = process.env.TRUST_PROXY === '1',
  rateLimits = true,
} = {}) {
  const db = openDatabase(dataDir),
    app = express();
  const origin = new URL(publicUrl).origin;
  if (
    production &&
    !publicUrl.startsWith('https://') &&
    !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  )
    throw new Error('Production PUBLIC_URL must use HTTPS.');
  app.disable('x-powered-by');
  if (trustProxy) app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: production
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'"],
              imgSrc: ["'self'", 'blob:', 'data:'],
              connectSrc: ["'self'"],
              fontSrc: ["'self'"],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
              upgradeInsecureRequests: origin.startsWith('https:') ? [] : null,
            },
          }
        : false,
      strictTransportSecurity: production && origin.startsWith('https:') ? undefined : false,
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(express.json({ limit: '48kb' }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('origin') !== origin)
      return res
        .status(403)
        .json({ error: 'Request origin is not allowed. Refresh the page and try again.' });
    next();
  });
  const limit = (max, windowMs, message) =>
    rateLimit({
      windowMs,
      limit: max,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: message },
      skip: () => !rateLimits,
    });
  app.use('/api', limit(300, 15 * 60000, 'Too many requests. Please try again in a few minutes.'));
  const requireAdmin = (req, res, next) => {
    req.session = readSession(db, req);
    if (!req.session) return res.status(401).json({ error: 'Please sign in to continue.' });
    if (!['GET', 'HEAD'].includes(req.method) && req.get('x-csrf-token') !== req.session.csrf)
      return res
        .status(403)
        .json({ error: 'Security token expired. Refresh the page and try again.' });
    next();
  };
  app.get('/api/health', (_req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ status: 'ok' });
  });
  app.get('/api/products', (_req, res) => res.json(listProducts(db)));
  app.get('/api/products/:slug', (req, res) => {
    const p = listProducts(db).find((p) => p.slug === req.params.slug);
    p ? res.json(p) : res.status(404).json({ error: 'Panel not found.' });
  });
  const dummyHash = await passwordHash(randomBytes(32).toString('hex'));
  const loginLimit = limit(10, 15 * 60000, 'Too many sign-in attempts. Please wait 15 minutes.');
  app.post('/api/auth/login', loginLimit, async (req, res) => {
    const parsed = z
      .object({ email: z.email().max(254), password: z.string().min(1).max(128) })
      .safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Enter your email and password.' });
    const email = parsed.data.email.trim().toLowerCase();
    const admin = db.prepare('SELECT * FROM admins WHERE email=?').get(email);
    const valid = await verifyPassword(parsed.data.password, admin?.password_hash || dummyHash);
    if (!valid || !admin) return res.status(401).json({ error: 'Email or password is incorrect.' });
    const previous = readSession(db, req);
    if (previous) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(previous.token_hash);
    const session = createSession(db, email);
    res.cookie('sf_session', session.token, {
      httpOnly: true,
      secure: production && origin.startsWith('https:'),
      sameSite: 'strict',
      maxAge: 8 * 3600000,
      path: '/',
    });
    res.json({ email, csrf: session.csrf });
  });
  app.get('/api/auth/me', requireAdmin, (req, res) =>
    res.json({ email: req.session.email, csrf: req.session.csrf }),
  );
  app.post('/api/auth/logout', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM sessions WHERE token_hash=?').run(req.session.token_hash);
    res.clearCookie('sf_session', {
      path: '/',
      httpOnly: true,
      sameSite: 'strict',
      secure: production && origin.startsWith('https:'),
    });
    res.json({ success: true });
  });
  app.post(
    '/api/enquiries',
    limit(
      5,
      60 * 60000,
      'You have sent several enquiries. Please call or WhatsApp us for immediate help.',
    ),
    (req, res) => {
      const parsed = enquirySchema.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({
          error:
            'Please check your name, phone, email, quantity and requirement (at least 10 characters).',
        });
      const { website, productId, ...body } = parsed.data;
      if (website) return res.status(400).json({ error: 'Unable to submit this enquiry.' });
      const p = productId ? listProducts(db).find((p) => p.id === productId) : null;
      if (productId && !p)
        return res
          .status(400)
          .json({ error: 'Selected panel is unavailable. Please refresh and choose another.' });
      const id = `SF-${randomUUID().slice(0, 8).toUpperCase()}`;
      db.prepare('INSERT INTO enquiries(id,created_at,body) VALUES(?,?,?)').run(
        id,
        new Date().toISOString(),
        JSON.stringify({
          ...body,
          productId: p?.id || '',
          productName: p?.name || 'Custom requirement',
        }),
      );
      res.status(201).json({ id });
    },
  );
  app.get('/api/admin/products', requireAdmin, (_req, res) => res.json(listProducts(db, true)));
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({
        error:
          'Check panel details, image and specifications. Name, category, summary and description are required.',
      });
    const id = randomUUID();
    const slug = `${
      parsed.data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'panel'
    }-${id.slice(0, 8)}`;
    const p = { ...parsed.data, id, slug };
    db.prepare('INSERT INTO products VALUES(?,?,?)').run(id, slug, JSON.stringify(p));
    res.status(201).json(p);
  });
  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE id=?').get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Panel not found.' });
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({ error: 'Check panel details, image and specifications.' });
    const p = { ...parsed.data, id: row.id, slug: row.slug };
    db.prepare('UPDATE products SET body=? WHERE id=?').run(JSON.stringify(p), row.id);
    res.json(p);
  });
  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const result = db.prepare('DELETE FROM products WHERE id=?').run(req.params.id);
    res
      .status(result.changes ? 200 : 404)
      .json(result.changes ? { success: true } : { error: 'Panel not found.' });
  });
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
  });
  app.post('/api/admin/uploads', requireAdmin, upload.single('image'), async (req, res) => {
    if (!req.file)
      return res.status(400).json({ error: 'Select a JPG, PNG or WebP image, up to 5 MB.' });
    let buffer;
    try {
      const image = sharp(req.file.buffer, { limitInputPixels: 25000000, animated: false });
      const metadata = await image.metadata();
      if (!['jpeg', 'png', 'webp'].includes(metadata.format)) throw new Error('format');
      buffer = await image
        .rotate()
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      return res
        .status(400)
        .json({ error: 'This is not a valid JPG, PNG or WebP image (maximum 25 megapixels).' });
    }
    const filename = `${randomUUID()}.webp`;
    await writeFile(path.join(dataDir, 'uploads', filename), buffer);
    res.status(201).json({ image: `/uploads/${filename}` });
  });
  app.get('/api/admin/enquiries', requireAdmin, (_req, res) =>
    res.json(
      db
        .prepare('SELECT * FROM enquiries ORDER BY created_at DESC')
        .all()
        .map(({ body, ...r }) => ({ ...r, ...JSON.parse(body) })),
    ),
  );
  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const parsed = z
      .object({ status: z.enum(['new', 'contacted', 'quoted', 'closed']) })
      .safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Select a valid enquiry status.' });
    const result = db
      .prepare('UPDATE enquiries SET status=? WHERE id=?')
      .run(parsed.data.status, req.params.id);
    res
      .status(result.changes ? 200 : 404)
      .json(result.changes ? { success: true } : { error: 'Enquiry not found.' });
  });
  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const result = db.prepare('DELETE FROM enquiries WHERE id=?').run(req.params.id);
    res
      .status(result.changes ? 200 : 404)
      .json(result.changes ? { success: true } : { error: 'Enquiry not found.' });
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
  app.use(
    '/uploads',
    express.static(path.join(dataDir, 'uploads'), {
      dotfiles: 'deny',
      immutable: true,
      maxAge: '1y',
      index: false,
      setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
    }),
  );
  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError)
      return res.status(400).json({
        error:
          err.code === 'LIMIT_FILE_SIZE'
            ? 'Image must be no larger than 5 MB.'
            : 'Upload one image at a time.',
      });
    if (err?.type === 'entity.parse.failed' || err?.type === 'entity.too.large')
      return res.status(400).json({ error: 'Invalid or oversized request.' });
    console.error('Request failed:', err.message);
    res
      .status(500)
      .json({ error: 'Something went wrong. Please try again or contact us by phone.' });
  });
  return { app, db, dataDir };
}
