const express = require("express");
const multer = require("multer");
const cors = require("cors");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Multer upload folder
const upload = multer({ dest: "uploads/" });

// In-memory storage for MVP (replace with database later)
const leads = {};
const jobs = {};

// POST /api/leads — store contact info
app.post("/api/leads", (req, res) => {
  const { name, email, phone, zip } = req.body;
  const id = Date.now().toString();

  leads[id] = {
    id,
    name,
    email,
    phone,
    zip,
    created_at: new Date(),
  };

  res.json({ lead_id: id });
});

// POST /api/generate-design — create job + start AI process
app.post("/api/generate-design", upload.single("image"), async (req, res) => {
  const { prompt, scope, lead_id } = req.body;
  const originalPath = req.file.path;
  const jobId = Date.now().toString();

  jobs[jobId] = {
    id: jobId,
    lead_id,
    prompt,
    scope,
    original_path: originalPath,
    status: "queued",
    result_image_url: null,
    created_at: new Date(),
  };

  // Simulated AI processing (replace with OpenAI call)
  setTimeout(async () => {
    // TODO: Replace this with actual OpenAI image editing API call
    const fakeResultUrl = `/static/results/${jobId}.jpg`;

    jobs[jobId].status = "done";
    jobs[jobId].result_image_url = fakeResultUrl;

    // Send email notification to you
    const lead = leads[lead_id];
    await sendResultEmail(lead, jobs[jobId]);
  }, 5000);

  res.json({ job_id: jobId });
});


  // Simulated AI processing (replace with OpenAI call)
  setTimeout(async () => {
    // TODO: Replace this with actual OpenAI image editing API call
    const fakeResultUrl = `/static/results/${jobId}.jpg`;

    jobs[jobId].status = "done";
    jobs[jobId].result_image_url = fakeResultUrl;

    // Send email notification to you
    const lead = leads[lead_id];
    await sendResultEmail(lead, jobs[jobId]);
  }, 5000);

  res.json({ job_id: jobId });
});

// GET /api/jobs/:id — check job status
app.get("/api/jobs/:id", (req, res) => {
  const job = jobs[req.params.id];
  if (!job) return res.status(404).json({ error: "Job not found" });

  res.json({
    status: job.status,
    result_image_url: job.result
