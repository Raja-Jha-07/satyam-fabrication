import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import path from 'node:path';
import { openDatabase } from '../server/db.js';
import { setAdmin } from '../server/auth.js';
let hidden = false;
const output = new Writable({
  write(chunk, _encoding, next) {
    if (!hidden) process.stdout.write(chunk);
    next();
  },
});
const rl = readline.createInterface({
  input: process.stdin,
  output,
  terminal: !!process.stdin.isTTY,
});
let db;
try {
  const email = (await rl.question('Admin email (new or existing account): ')).trim().toLowerCase();
  process.stdout.write('Password (14–128 characters, hidden): ');
  hidden = true;
  const password = await rl.question('');
  hidden = false;
  process.stdout.write('\nConfirm password (hidden): ');
  hidden = true;
  const confirm = await rl.question('');
  hidden = false;
  process.stdout.write('\n');
  if (password !== confirm) throw new Error('Passwords do not match. No account was changed.');
  db = openDatabase(path.resolve(process.env.DATA_DIR || 'data'));
  await setAdmin(db, email, password);
  console.log(`Admin account saved for ${email}. Previous sessions for this account were revoked.`);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  hidden = false;
  rl.close();
  db?.close();
}
