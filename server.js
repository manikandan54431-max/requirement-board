const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── PostgreSQL Connection Pool ───────────────────────────────────────────────

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "requirementsdb",
  password: "Mani@543751",  
  port: 5432,
});
// Pool connection test
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ PostgreSQL Database connected successfully!");
    release();
  }
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/requirements — Fetch all requirements (newest first)
app.get("/api/requirements", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM requirements ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("❌ GET /api/requirements error:", error.message);
    res.status(500).json({ error: "Failed to fetch requirements" });
  }
});

// POST /api/requirements — Create a new requirement
app.post("/api/requirements", async (req, res) => {
  const { title, description, status, created_by } = req.body;

  // Basic validation
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO requirements (title, description, status, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title, description || "", status || "Elicitation", created_by || "Anonymous"]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("❌ POST /api/requirements error:", error.message);
    res.status(500).json({ error: "Failed to create requirement" });
  }
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
