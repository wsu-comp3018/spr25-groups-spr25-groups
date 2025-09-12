import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const app = express();

app.use(express.json());
app.use(cors()); // Allow requests from React frontend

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
});