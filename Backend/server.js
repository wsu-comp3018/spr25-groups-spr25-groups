import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import multer from "multer";
import path from "path";
import { Readable } from "stream";
import crypto from "crypto";
import { fileTypeFromFile } from "file-type";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors()); // Allow requests from React frontend
app.use(helmet()); // basic security headers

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
      size: "1792x1024",        // ✅ DALL-E 3 supports this size
      quality: "standard",      // ✅ Optional: "standard" or "hd"
      response_format: "url",
    });

    const imageUrl = response.data[0].url;
    const r = await fetch(imageUrl, { redirect: "follow" });
    if (!r.ok) return res.status(502).json({ error: "Upstream image fetch failed" });

    const ct = r.headers.get("content-type") || "image/png";
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
    res.setHeader("Content-Type", ct);
    Readable.fromWeb(r.body).pipe(res);
    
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

// ensure uploads folder exists with restrictive permissions
// only the owner can read write or exec (perms 0o700) so other users cant access people's uploads
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true, mode: 0o700 });
else {
  try { fs.chmodSync(uploadsDir, 0o700); } catch (e) { /* best-effort */ }
}

// multer disk storage
// temp write to uploads/ 
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // generate a random filename 
    const rand = crypto.randomBytes(16).toString("hex");
    cb(null, rand); // extension added after validation
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500 MB max upload
  }
});

// rate limiter for transcription endpoint
const transcribeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 6, // limit each IP to 6 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." }
});


function requireApiKey(req, res, next) {
  const configured = process.env.TRANSCRIBE_API_KEY;
  if (!configured) return next(); 
  const key = req.header("x-api-key") || (req.header("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!key || key !== configured) return res.status(401).json({ error: "Unauthorized" });
  return next();
}

//  delete files older than 24h from uploads directory in case it doesnt get deleted stragiht away
const MAX_UPLOAD_AGE_MS = 24 * 60 * 60 * 1000; 
function cleanupOldFiles() {
  try {
    const entries = fs.readdirSync(uploadsDir);
    const now = Date.now();
    for (const name of entries) {
      const p = path.join(uploadsDir, name);
      try {
        const st = fs.statSync(p);
        if (st.isFile() && (now - st.mtimeMs) > MAX_UPLOAD_AGE_MS) {
          fs.unlinkSync(p);
          console.log("cleanup: deleted old upload", p);
        }
      } catch (e) {
        // ignore per-file errors
      }
    }
  } catch (e) {
    console.warn("cleanup failed:", e && e.message);
  }
}

// run cleanup at startup and every hour
cleanupOldFiles();
setInterval(cleanupOldFiles, 60 * 60 * 1000);


app.post("/transcribe-audio", transcribeLimiter, requireApiKey, upload.single("audio"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  let filePath = req.file.path; 
  const uploadedName = req.file.originalname;

  try {
    // validate file header, make sure audio and reject if not 
    const type = await fileTypeFromFile(filePath);
    if (!type || !type.mime?.startsWith("audio/")) {
      // not an audio file - remove and reject
      try { fs.unlinkSync(filePath); } catch (e) {}
      console.warn("rejected upload - invalid audio type", uploadedName, type?.mime);
      return res.status(400).json({ error: "uploaded file is not a supported audio type" });
    }

    // rename the file to include the detected extension 
    const newPath = `${filePath}.${type.ext}`;
    try { fs.renameSync(filePath, newPath); filePath = newPath; } catch (e) { /* non fatal */ }

    // restrict file permissions 
    try { fs.chmodSync(filePath, 0o600); } catch (e) {  /* best effort */ }

    // stream to transcription API
    const stream = fs.createReadStream(filePath);

    const transcription = await openai.audio.transcriptions.create({
      model: "whisper-1",
      file: stream,
      response_format: "srt"
    });

    console.log("trace: transcription worked");
    res.json({ transcription: transcription?.text || transcription });
  } catch (error) {
    console.error("trace: transcription error:", error);
    // try to remove the temp file on error
    try { fs.unlinkSync(filePath); } catch (e) {}
    return res.status(500).json({ error: "transcription failed" });
  } finally {
    // ensure temp file is removed (if it still exists)
    try {
      if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
          if (err) console.warn("failed to delete temp file", filePath, err.message);
          else console.log("deleted temp file", filePath);
        });
      }
    } catch (e) { /* ignore */ }
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running!" });
});

const PORT = process.env.PORT || 5000; // ✅ Changed to 5000 to match frontend
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
