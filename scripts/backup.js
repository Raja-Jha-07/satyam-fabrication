import { backup } from 'node:sqlite';
import { mkdir, cp, stat } from 'node:fs/promises';
import path from 'node:path';
import { openDatabase } from '../server/db.js';
const data = path.resolve(process.env.DATA_DIR || 'data');
if (!(await stat(path.join(data, 'satyam.sqlite'))).isFile())
  throw new Error('No database found at DATA_DIR. Check configuration before creating a backup.');
const dest = path.resolve('backups', new Date().toISOString().replace(/[:.]/g, '-'));
await mkdir(dest, { recursive: true });
const db = openDatabase(data);
try {
  await backup(db, path.join(dest, 'satyam.sqlite'));
  await cp(path.join(data, 'uploads'), path.join(dest, 'uploads'), { recursive: true });
  console.log(
    `Backup complete: ${dest}. Keep this directory private; it contains customer data and password hashes.`,
  );
} finally {
  db.close();
}
