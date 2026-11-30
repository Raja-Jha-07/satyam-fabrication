import path from 'node:path';
import express from 'express';
import { createApp } from './app.js';
const production = process.argv.includes('--production') || process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 3000);
const { app, db } = await createApp({
  production,
  publicUrl: process.env.PUBLIC_URL || `http://localhost:${port}`,
});
if (production) {
  app.use(express.static(path.resolve('dist'), { index: false, maxAge: '1h' }));
  app.get(
    ['/', '/panels', '/panels/:slug', '/contact', '/about', '/privacy', '/admin', '/admin/*path'],
    (_req, res) => res.sendFile(path.resolve('dist/index.html')),
  );
  app.use((_req, res) => res.status(404).sendFile(path.resolve('dist/index.html')));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}
const server = app.listen(port, '0.0.0.0', () =>
  console.log(
    `Satyam Fabrication: http://localhost:${port} (${production ? 'production' : 'development'})`,
  ),
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () =>
    server.close(() => {
      db.close();
      process.exit(0);
    }),
  );
