import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";

// -- Auth deps ---
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import crypto from "crypto";

// --- Filesystem utils (for serving static login/register) ---
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();

// ------------------------------
// CORS (Frontend -> Backend)
// ------------------------------
// IMPORTANT: to use httpOnly cookies across origins, you must set:
//   - credentials:true here
//   - a specific origin (not "*")
//   - include `credentials:'include'` in frontend fetch()
// Default origin for dev:
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true
}));

app.use(express.json());
app.use(cors()); // Allow requests from React frontend

// ------------------------------
// Config
// ------------------------------
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";
const isProd = process.env.NODE_ENV === "production";
const cookieOpts = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProd, // true in prod (HTTPS), false in local dev
  path: "/"
};

// ------------------------------
// Serve static auth pages (login.html/register.html)
// ------------------------------
// Point this to your Authentication/public folder on disk.
// Update this path if your repo layout changes.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Example project layout (adjust if needed):
// /spr25-groups-spr25-groups/Authentication/public
const AUTH_PUBLIC_DIR = path.join(__dirname, "Authentication", "public");
app.use(express.static(AUTH_PUBLIC_DIR)); // serves /login.html and /register.html

// ------------------------------
// In-memory Users (Demo)
// ------------------------------
// key: email → value: { id, email, password_hash, plan }
const users = new Map();

// Seed a premium demo user for testing:
// email: demo@example.com, password: demo123, plan: premium
const demoHash = await bcrypt.hash("demo123", 12);
users.set("demo@example.com", {
  id: crypto.randomUUID(),
  email: "demo@example.com",
  password_hash: demoHash,
  plan: "premium"
});

// ------------------------------
// Helpers
// ------------------------------
function sign(user) {
  return jwt.sign({ uid: user.id, plan: user.plan }, JWT_SECRET, { expiresIn: "7d" });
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

// ------------------------------
// AUTH ROUTES
// ------------------------------

// POST /auth/register
// Body: { email, password }
app.post("/auth/register", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ msg: "Email and password required" });
  if (users.has(email)) return res.status(409).json({ msg: "Email exists" });

  // 🔐 Hash password (12 rounds per requirement)
  const password_hash = await bcrypt.hash(password, 12);
  const user = { id: crypto.randomUUID(), email, password_hash, plan: "free" };
  users.set(email, user);

  const token = sign(user);
  res.cookie("token", token, cookieOpts);
  res.json({ id: user.id, email: user.email, plan: user.plan });
});

// POST /auth/login
// Body: { email, password }
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  const user = users.get(email);
  if (!user) return res.status(401).json({ msg: "Invalid credentials" });

  // 🔐 Compare password
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ msg: "Invalid credentials" });

  const token = sign(user);
  res.cookie("token", token, cookieOpts);
  res.json({ id: user.id, email: user.email, plan: user.plan });
});

// POST /auth/logout
app.post("/auth/logout", (req, res) => {
  res.clearCookie("token", cookieOpts);
  res.sendStatus(204);
});

// GET /auth/me
app.get("/auth/me", requireAuth, (req, res) => {
  const { id, email, plan } = req.user;
  res.json({ id, email, plan });
});

// ------------------------------
// EXPORT (server-side watermark enforcement)
// ------------------------------
// Body: { watermarkDisabled: boolean }
app.post("/export", requireAuth, (req, res) => {
  const { watermarkDisabled } = req.body || {};
  const isPremium = req.user.plan === "premium";
  // final rule: watermark applies unless premium && user disabled it
  const applyWatermark = !isPremium || !watermarkDisabled;
  res.json({ jobId: "mock-job-123", applyWatermark });
});


const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

app.post("/generate-photo", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt required" });
  }

  console.log("Received image generation request:", prompt);
  
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",        // ✅ Correct model name
      prompt,
      n: 1,
      size: "1024x1024",        // ✅ DALL-E 3 supports this size
      quality: "standard",      // ✅ Optional: "standard" or "hd"
      response_format: "url",
    });

    const imageUrl = response.data[0].url;
    res.json({ imageUrl });
    console.log("Generated image URL:", imageUrl);
    
  } catch (error) {
    console.error("Error generating image:", error.message);
    
    // More specific error handling
    if (error.code === 'insufficient_quota') {
      res.status(429).json({ error: "API quota exceeded" });
    } else if (error.code === 'invalid_api_key') {
      res.status(401).json({ error: "Invalid API key" });
    } else {
      res.status(500).json({ error: "Failed to generate image" });
    }
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running!" });
});

const PORT = process.env.PORT || 5000; // ✅ Changed to 5000 to match frontend
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`CORS origin: ${FRONTEND_ORIGIN}`);
  console.log(`Static auth pages served from: ${AUTH_PUBLIC_DIR}`);
});