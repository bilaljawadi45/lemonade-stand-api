import express from 'express';
import { randomUUID } from 'node:crypto';
import { getDb } from './db.js';
import { hashPassword, verifyPassword, issueToken } from './services/auth.js';

const app = express();
app.use(express.json());

// DRIFT (intentional): docs say POST /api/orders takes `email` and an optional
// `discount_code`. Reality: it takes `username` and ignores discounts.
app.post('/api/orders', async (req, res) => {
  const { username, items, total } = req.body;
  if (!username || !Array.isArray(items)) {
    return res.status(400).json({ error: 'username and items required' });
  }
  const db = await getDb();
  const id = randomUUID();
  await db.run(
    'INSERT INTO orders (id, username, items, total) VALUES (?, ?, ?, ?)',
    id, username, JSON.stringify(items), total ?? 0
  );
  res.status(201).json({ id, username, items, total: total ?? 0 });
});

// Listing orders — matches the doc.
app.get('/api/orders', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM orders ORDER BY created_at ASC');
  res.json(rows);
});

// DRIFT (intentional): docs describe POST /api/orders/export. We never built it.

// DRIFT (intentional): docs say login uses email + password. We use username + password.
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const db = await getDb();
  const user = await db.get(
    'SELECT * FROM customers WHERE username = ?',
    username
  );
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'invalid credentials' });
  }
  res.json({ token: issueToken(username) });
});

// Signup helper (not documented in the PRD but harmless)
app.post('/api/signup', async (req, res) => {
  const { username, password } = req.body;
  const db = await getDb();
  const id = randomUUID();
  await db.run(
    'INSERT INTO customers (id, username, password_hash) VALUES (?, ?, ?)',
    id, username, hashPassword(password)
  );
  res.status(201).json({ id, username });
});

const port = process.env.PORT ?? 3000;
app.listen(port, () => console.log(`lemonade-stand-api on :${port}`));
