import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import sqlite3 from "better-sqlite3";
import fs from "fs";
import { Jimp } from "jimp";
import * as math from "mathjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new sqlite3("eigenvision.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS people (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    projection TEXT NOT NULL, -- JSON array
    image_path TEXT
  );
  CREATE TABLE IF NOT EXISTS model_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    mean_face TEXT, -- JSON array
    eigenfaces TEXT, -- JSON array of arrays
    is_trained INTEGER DEFAULT 0
  );
`);

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR);
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json({ limit: "50mb" }));

  // --- API Routes ---

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Training Endpoint
  app.post("/api/train", async (req, res) => {
    console.log("Received training request");
    try {
      const { images } = req.body; // Array of { name: string, data: base64 }
      if (!images || images.length < 2) {
        console.log("Training failed: Not enough images");
        return res.status(400).json({ error: "At least 2 images required for PCA" });
      }

      console.log(`Processing ${images.length} images...`);
      const processedImages: number[][] = [];
      const names: string[] = [];

      for (const img of images) {
        try {
          const buffer = Buffer.from(img.data.split(",")[1], "base64");
          const jimpImg = await Jimp.read(buffer);
          jimpImg.resize({ w: 100, h: 100 }).greyscale();
          
          const pixels: number[] = [];
          const data = jimpImg.bitmap.data;
          for (let i = 0; i < data.length; i += 4) {
            pixels.push(data[i]); // R channel (same as G, B in greyscale)
          }
          processedImages.push(pixels);
          names.push(img.name);
        } catch (imgErr) {
          console.error(`Error processing image ${img.name}:`, imgErr);
        }
      }

      // PCA Implementation
      const N = processedImages.length;
      const D = 10000; // 100x100

      // 1. Compute Mean Face
      const meanFace = new Array(D).fill(0);
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < D; j++) {
          meanFace[j] += processedImages[i][j];
        }
      }
      for (let j = 0; j < D; j++) meanFace[j] /= N;

      // 2. Center Data (Phi)
      const phi = processedImages.map(img => img.map((p, i) => p - meanFace[i]));

      // 3. Covariance Trick: L = Phi * Phi^T (N x N)
      // Note: Phi is N x D here for easier calculation
      const L = math.zeros(N, N) as math.Matrix;
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          let sum = 0;
          for (let k = 0; k < D; k++) {
            sum += phi[i][k] * phi[j][k];
          }
          L.set([i, j], sum);
        }
      }

      // 4. Eigenvalues and Eigenvectors of L
      const { eigenvectors } = math.eigs(L) as any;
      
      // Sort by eigenvalues descending
      const eigenPairs = eigenvectors.map((ev: any) => ({
        val: ev.value,
        vec: ev.vector.toArray()
      })).sort((a: any, b: any) => b.val - a.val);

      // 5. Compute Eigenfaces: u_i = Phi^T * v_i
      // We take top K eigenfaces (e.g., N-1)
      const K = Math.min(N - 1, 10); 
      const eigenfaces: number[][] = [];
      for (let i = 0; i < K; i++) {
        const v = eigenPairs[i].vec;
        const u = new Array(D).fill(0);
        for (let j = 0; j < D; j++) {
          for (let k = 0; k < N; k++) {
            u[j] += phi[k][j] * v[k];
          }
        }
        // Normalize u
        const norm = Math.sqrt(u.reduce((acc, val) => acc + val * val, 0));
        eigenfaces.push(u.map(val => val / norm));
      }

      // 6. Project trained images onto eigenface space
      console.log("Projecting images onto face space...");
      db.prepare("DELETE FROM people").run();
      for (let i = 0; i < N; i++) {
        const projection = eigenfaces.map(ef => {
          let dot = 0;
          for (let j = 0; j < D; j++) {
            dot += ef[j] * phi[i][j];
          }
          return dot;
        });
        db.prepare("INSERT INTO people (name, projection) VALUES (?, ?)").run(names[i], JSON.stringify(projection));
      }

      // Save Model State
      console.log("Saving model state...");
      db.prepare("DELETE FROM model_state").run();
      db.prepare("INSERT INTO model_state (id, mean_face, eigenfaces, is_trained) VALUES (1, ?, ?, 1)")
        .run(JSON.stringify(meanFace), JSON.stringify(eigenfaces));

      console.log("Training complete!");
      res.json({ success: true, num_eigenfaces: K });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  // Recognition Endpoint
  app.post("/api/recognize", async (req, res) => {
    try {
      const { image } = req.body; // base64
      const model = db.prepare("SELECT * FROM model_state WHERE id = 1").get() as any;
      if (!model || !model.is_trained) {
        return res.status(400).json({ error: "Model not trained" });
      }

      const meanFace = JSON.parse(model.mean_face);
      const eigenfaces = JSON.parse(model.eigenfaces) as number[][];
      const people = db.prepare("SELECT * FROM people").all() as any[];

      const buffer = Buffer.from(image.split(",")[1], "base64");
      const jimpImg = await Jimp.read(buffer);
      jimpImg.resize({ w: 100, h: 100 }).greyscale();
      
      const pixels: number[] = [];
      const data = jimpImg.bitmap.data;
      for (let i = 0; i < data.length; i += 4) {
        pixels.push(data[i]);
      }

      // 1. Center input
      const phi_input = pixels.map((p, i) => p - meanFace[i]);

      // 2. Project onto eigenfaces
      const projection_input = eigenfaces.map(ef => {
        let dot = 0;
        for (let j = 0; j < 10000; j++) {
          dot += ef[j] * phi_input[j];
        }
        return dot;
      });

      // 2.5 Reconstruction error (Distance from face space)
      let reconstructed = new Array(10000).fill(0);
      for (let i = 0; i < eigenfaces.length; i++) {
        for (let j = 0; j < 10000; j++) {
          reconstructed[j] += projection_input[i] * eigenfaces[i][j];
        }
      }
      let reconstructionErrorSq = 0;
      for (let i = 0; i < 10000; i++) {
        reconstructionErrorSq += Math.pow(phi_input[i] - reconstructed[i], 2);
      }
      const reconstructionError = Math.sqrt(reconstructionErrorSq);

      // 3. Find closest match (Euclidean distance in face space)
      let minDistance = Infinity;
      let bestMatch = null;
      const distances: number[] = [];

      for (const person of people) {
        const proj_person = JSON.parse(person.projection);
        let distSq = 0;
        for (let i = 0; i < projection_input.length; i++) {
          distSq += Math.pow(projection_input[i] - proj_person[i], 2);
        }
        const dist = Math.sqrt(distSq);
        distances.push(dist);
        if (dist < minDistance) {
          minDistance = dist;
          bestMatch = person;
        }
      }

      // Stricter Thresholding
      // 1. Is it a face? (Reconstruction error threshold)
      // 2. Is it a known face? (Face space distance threshold)
      
      const faceThreshold = 5000; // Heuristic for "is it a face"
      const recognitionThreshold = 3000; // Heuristic for "is it this person"
      
      let match = "Unknown";
      let confidence = 0;

      if (reconstructionError < faceThreshold) {
        if (minDistance < recognitionThreshold) {
          match = bestMatch.name;
          // Confidence based on how far below threshold it is
          confidence = Math.max(0, Math.min(100, 100 * (1 - minDistance / recognitionThreshold)));
        }
      } else {
        match = "Non-Face Detected";
      }

      res.json({
        match,
        distance: minDistance,
        reconstructionError,
        threshold: recognitionThreshold,
        confidence,
        projection: projection_input
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/model-info", (req, res) => {
    const model = db.prepare("SELECT * FROM model_state WHERE id = 1").get() as any;
    const people = db.prepare("SELECT name FROM people").all();
    res.json({
      isTrained: !!model?.is_trained,
      numPeople: people.length,
      people: people.map(p => p.name)
    });
  });

  app.get("/api/eigenfaces", async (req, res) => {
    const model = db.prepare("SELECT * FROM model_state WHERE id = 1").get() as any;
    if (!model || !model.is_trained) return res.json({ eigenfaces: [] });
    
    const eigenfaces = JSON.parse(model.eigenfaces) as number[][];
    const meanFace = JSON.parse(model.mean_face);

    // Convert eigenfaces to base64 images for visualization
    const images = await Promise.all(eigenfaces.slice(0, 5).map(async (ef) => {
      const img = new Jimp({ width: 100, height: 100 });
      // Normalize ef for display (0-255)
      const min = Math.min(...ef);
      const max = Math.max(...ef);
      ef.forEach((val, i) => {
        const normalized = Math.round(((val - min) / (max - min)) * 255);
        const idx = i * 4;
        img.bitmap.data[idx] = normalized;
        img.bitmap.data[idx + 1] = normalized;
        img.bitmap.data[idx + 2] = normalized;
        img.bitmap.data[idx + 3] = 255;
      });
      return await img.getBase64("image/png");
    }));

    const meanImg = new Jimp({ width: 100, height: 100 });
    meanFace.forEach((val: number, i: number) => {
      const normalized = Math.round(val);
      const idx = i * 4;
      meanImg.bitmap.data[idx] = normalized;
      meanImg.bitmap.data[idx + 1] = normalized;
      meanImg.bitmap.data[idx + 2] = normalized;
      meanImg.bitmap.data[idx + 3] = 255;
    });
    const meanBase64 = await meanImg.getBase64("image/png");

    res.json({ eigenfaces: images, meanFace: meanBase64 });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
