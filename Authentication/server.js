// server.js
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';

const app = express();
app.use(express.json());
app.use(cookieParser());

// [TEAM NOTE]: This server handles auth only. Later, integrate with full stack app.
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';
const isProd = process.env.NODE_ENV === 'production';

// Cookie options
const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProd,
  path: '/',
};

// Static frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));

// [TEAM NOTE]: In-memory "DB" for demo. Replace with real DB later.
const users = new Map();

// Seed demo user (premium)
const demoPasswordHash = await bcrypt.hash('demo123', 12);
users.set('demo@example.com', {
  id: crypto.randomUUID(),
  email: 'demo@example.com',
  password_hash: demoPasswordHash,
  plan: 'premium',
});

function sign(user) {
  return jwt.sign({ uid: user.id, plan: user.plan }, JWT_SECRET, { expiresIn: '7d' });
}

function requireAuth(req, res, next) {
  try {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);
    const payload = jwt.verify(token, JWT_SECRET);
    const user = [...users.values()].find(u => u.id === payload.uid);
    if (!user) return res.sendStatus(401);
    req.user = user;
    next();
  } catch {
    return res.sendStatus(401);
  }
}

// --- Login rate limit (security) ---
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { msg: 'Too many login attempts. Try again later.' },
});

// --- Auth routes ---
app.post('/auth/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ msg: 'Email and password required' });
  if (users.has(email)) return res.status(409).json({ msg: 'Email exists' });

  const password_hash = await bcrypt.hash(password, 12);
  const user = { id: crypto.randomUUID(), email, password_hash, plan: 'free' };
  users.set(email, user);

  const token = sign(user);
  res.cookie('token', token, cookieOpts);
  res.json({ id: user.id, email: user.email, plan: user.plan });
});

app.post('/auth/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  const user = users.get(email);
  if (!user) return res.status(401).json({ msg: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ msg: 'Invalid credentials' });

  const token = sign(user);
  res.cookie('token', token, cookieOpts);
  res.json({ id: user.id, email: user.email, plan: user.plan });
});

app.post('/auth/logout', (req, res) => {
  res.clearCookie('token', cookieOpts);
  res.sendStatus(204);
});

app.get('/auth/me', requireAuth, (req, res) => {
  const { id, email, plan } = req.user;
  res.json({ id, email, plan });
});

// [TEAM NOTE]: Export route below checks plan (premium vs normal)
app.post('/export', requireAuth, async (req, res) => {
  const { watermarkDisabled } = req.body || {};
  const isPremium = req.user.plan === 'premium';
  const applyWatermark = !isPremium || !watermarkDisabled;
  res.json({ jobId: 'mock-job-123', applyWatermark });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'login.html'));
});

// [CONNECT HERE]: Later when integrating React app,
// serve index.html of built frontend here for SPA routing.

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API on :${PORT}`));
