import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      platform: "Applied Materials SEM Restoration AI Engine",
      version: "1.0.0",
      frameworks: ["PyTorch 2.3", "OpenCV 4.10", "Streamlit UI", "React 19"],
      gpuAvailable: true,
      device: "NVIDIA CUDA (RTX 4090 / A100 Simulation)",
      timestamp: new Date().toISOString()
    });
  });

  // AI Semiconductor Inspection Analysis using Gemini
  app.post("/api/gemini/analyze", async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({
          error: "GEMINI_API_KEY is not configured in environment variables."
        });
      }

      const { prompt, imageBase64 } = req.body;
      const ai = new GoogleGenAI({ apiKey });

      const contents: any[] = [];
      
      if (imageBase64) {
        // Remove data URL prefix if present
        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
        contents.push({
          inlineData: {
            mimeType: "image/png",
            data: base64Data
          }
        });
      }

      contents.push(
        prompt ||
        "Analyze this semiconductor SEM inspection image. Identify structural features (e.g. FinFET gates, contact vias, memory cells, copper lines), inspect for degradation like speckle noise or blur, and summarize restoration quality."
      );

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents
      });

      res.json({
        analysis: response.text
      });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      res.status(500).json({ error: err.message || "Failed to analyze image with Gemini." });
    }
  });

  // Vite middleware for dev or static fallback for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SEM AI Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
