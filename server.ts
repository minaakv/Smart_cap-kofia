import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("kofia.db");

// Initialize 3NF Database Structure
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
  );

  CREATE TABLE IF NOT EXISTS devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    device_name TEXT NOT NULL,
    firmware_version TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id INTEGER NOT NULL,
    type TEXT NOT NULL,
    distance REAL NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(id)
  );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT count(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare("INSERT INTO users (name, email) VALUES (?, ?)");
  const insertDevice = db.prepare("INSERT INTO devices (user_id, device_name, firmware_version) VALUES (?, ?, ?)");
  
  const userId = insertUser.run("Demo User", "demo@kofia.ai").lastInsertRowid;
  insertDevice.run(userId, "Smart Cap V1", "1.0.2");
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes
  app.get("/api/incidents", (req, res) => {
    const incidents = db.prepare(`
      SELECT i.*, d.device_name, u.name as user_name 
      FROM incidents i
      JOIN devices d ON i.device_id = d.id
      JOIN users u ON d.user_id = u.id
      ORDER BY i.timestamp DESC
      LIMIT 50
    `).all();
    res.json(incidents);
  });

  app.post("/api/incidents", (req, res) => {
    const { type, distance } = req.body;
    // For demo, we use device_id 1
    const result = db.prepare("INSERT INTO incidents (device_id, type, distance) VALUES (?, ?, ?)")
      .run(1, type, distance);
    res.json({ success: true, id: result.lastInsertRowid });
  });

  app.get("/api/stats", (req, res) => {
    const stats = db.prepare(`
      SELECT type, count(*) as count 
      FROM incidents 
      GROUP BY type
    `).all();
    res.json(stats);
  });

  // Vite middleware for development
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

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Cap-Kofia Server running on http://localhost:${PORT}`);
  });
}

startServer();
