const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.PGUSER || "postgres",
  host: process.env.PGHOST || "localhost",
  database: process.env.PGDATABASE || "requirementsdb",
  password: process.env.PGPASSWORD || "YOUR_PASSWORD",
  port: process.env.PGPORT || 5432,
  ssl: process.env.PGHOST ? { rejectUnauthorized: false } : false,
});

pool.connect((err, client, release) => {
  if (err) console.error("❌ Database connection failed:", err.message);
  else { console.log("✅ PostgreSQL connected!"); release(); }
});

// GET all requirements
app.get("/api/requirements", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM requirements ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch requirements" });
  }
});

// POST new requirement
app.post("/api/requirements", async (req, res) => {
  const { title, description, status, created_by } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });
  try {
    const result = await pool.query(
      `INSERT INTO requirements (title, description, status, created_by) VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, description || "", status || "Elicitation", created_by || "Anonymous"]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to create requirement" });
  }
});

// DELETE requirement
app.delete("/api/requirements/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM requirements WHERE id = $1", [id]);
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete requirement" });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));