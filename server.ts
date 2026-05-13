import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from "url";
import admin from "firebase-admin";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
admin.initializeApp({
  projectId: "gen-lang-client-0804597970"
});

// Use the specific database ID from config
const db = admin.firestore();
// Setting settings for the firestore instance
db.settings({
  databaseId: "ai-studio-hostit-c572e92b-78c3-499f-99d0-0591d3b75ae2"
});
const pagesCollection = db.collection("pages");

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser with 5MB limit
  app.use(express.json({ limit: "5mb" }));

  // API Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // POST /api/create
  app.post("/api/create", async (req, res) => {
    try {
      const { name, code } = req.body;

      if (!name || !code) {
        return res.status(400).json({ error: "Name and code are required" });
      }

      // Sanitize slug: only a-z, 0-9, dash
      const sanitizedName = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]/g, "-")
        .replace(/-+/g, "-") 
        .replace(/^-|-$/g, ""); 

      if (!sanitizedName) {
        return res.status(400).json({ error: "Invalid page name" });
      }

      // Check for collision
      const docRef = pagesCollection.doc(sanitizedName);
      const doc = await docRef.get();
      
      if (doc.exists) {
        return res.status(400).json({ error: "Page name already taken. Try another." });
      }

      await docRef.set({
        slug: sanitizedName,
        code: code,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      res.json({
        success: true,
        slug: sanitizedName,
        url: `/p/${sanitizedName}`,
      });
    } catch (error) {
      console.error("Create error:", error);
      res.status(500).json({ error: "Failed to create page. Please try again." });
    }
  });

  // GET /p/:name
  app.get("/p/:name", async (req, res) => {
    try {
      const { name } = req.params;
      const sanitizedName = name.replace(/[^a-z0-9-]/g, "");
      
      const docRef = pagesCollection.doc(sanitizedName);
      const doc = await docRef.get();

      if (!doc.exists) {
        return res.status(404).send("<h1>404 - Page Not Found</h1><p>The requested page does not exist or has been removed.</p>");
      }

      const data = doc.data();
      res.setHeader("Content-Type", "text/html");
      // Add a header to discourage caching and make it feel more "live/backend"
      res.setHeader("Cache-Control", "no-store");
      res.send(data?.code);
    } catch (error) {
      console.error("Fetch error:", error);
      res.status(500).send("<h1>500 - Internal Server Error</h1>");
    }
  });

  // Vite integration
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server startup error:", err);
});
