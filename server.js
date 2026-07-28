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

// In-memory storage for MVP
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
    const fakeResultUrl = `/static/results/${jobId}.jpg`;

    jobs[jobId].status = "done";
    jobs[jobId].result_image_url = fakeResultUrl;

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
    result_image_url: job.result_image_url,
  });
});

// GET /api/jobs/:id/original — serve original uploaded image
app.get("/api/jobs/:id/original", (req, res) => {
  const job = jobs[req.params.id];
  if (!job) return res.status(404).send("Not found");

  res.sendFile(path.resolve(job.original_path));
});

// Email sending function
async function sendResultEmail(lead, job) {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: '"MJ Martin" <you@mjmartin.com>',
    to: process.env.NOTIFY_EMAIL || "you@mjmartin.com",
    subject: `New AI Design Preview — ${lead.name}`,
    text: `
New lead from AI design widget:

Name: ${lead.name}
Email: ${lead.email}
Phone: ${lead.phone || "N/A"}
ZIP: ${lead.zip || "N/A"}

Prompt: ${job.prompt}
Scope: ${job.scope}
Job ID: ${job.id}

Log in to the server or admin tools to view images.
    `,
  };

  await transporter.sendMail(mailOptions);
}

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`MJ Martin AI backend running on port ${PORT}`);
});
