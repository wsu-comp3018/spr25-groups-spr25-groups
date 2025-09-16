import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";
import fs from "node:fs";
import fileUpload from "express-fileupload"
import RenderEngine from "./RenderEngine.js";
import path from "node:path";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors());
app.use(fileUpload())

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/generate-photo", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt required" });
  }

  console.log("Received image generation request:", prompt);

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
      response_format: "url",
    });

    const imageUrl = response.data[0].url;
    res.json({ imageUrl });
    console.log("Generated image URL:", imageUrl);
  } catch (error) {
    console.error("Error generating image:", error.message);

    if (error.code === "insufficient_quota") {
      res.status(429).json({ error: "API quota exceeded" });
    } else if (error.code === "invalid_api_key") {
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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

// Video processing endpoint
app.post("/process", async (req, res) => {
  if (
      !req.files?.audio ||
      !req.files?.background ||
      !req.files?.visualiser ||
      !req.body?.bpm ||
      !req.files.lyrics
  ) {
    return res
        .status(400)
        .json({ error: "All required files and bpm must be uploaded" });
  }

  try {
    const { outputPath, basePath } = await RenderEngine.process({
      audioFile: req.files.audio,
      backgroundFile: req.files.background,
      visualiserFile: req.files.visualiser,
      bpm: parseInt(req.body.bpm, 10),
      lyricFile: req.files.lyrics
    });

    res.sendFile(path.resolve(outputPath), {}, (err) => {
      try {
        fs.rmSync(basePath, { recursive: true, force: true });
      } catch (error) {
        console.error("Cleanup failed", error);
      }

      if (err) {
        console.error("Error sending file:", err);
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Video rendering failed.");
  }
});
