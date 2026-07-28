const express = require("express");
const multer = require("multer");
const cors = require("cors");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const path = require("path");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Multer upload folder
const upload = multer({ dest: "uploads/" });

// -----------------------------
// CREATE LEAD
// -----------------------------
app.post("/api/leads", async (req, res) => {
  try {
    const { name, email, phone, zip } = req.body;

    const result = await pool.query(
      `INSERT INTO leads (name, email, phone, zip)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [name, email, phone, zip]
    );

    const leadId = result.rows[0].id;
    res.json({ lead_id: leadId });
  } catch (err) {
    console.error("Lead creation error:", err);
    res.status(500).json({ error: "Failed to create lead" });
  }
});

// -----------------------------
// CREATE JOB
// -----------------------------
app.post("/api/generate-design", upload.single("image"), async (req, res) => {
  try {
    const { prompt, scope, lead_id } = req.body;
    const originalPath = req.file.path;

    const jobResult = await pool.query(
      `INSERT INTO jobs (lead_id, prompt, scope, original_path, status)
       VALUES ($1, $2, $3, $4
