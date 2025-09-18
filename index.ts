import express from "express";
import nodemailer from "nodemailer";
import "dotenv/config";
const app = express();
app.use(express.json());

let smtpConfig: any = null;

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Bun SMTP Email Server is running",
    timestamp: new Date().toISOString(),
    bun_version: process.versions.bun,
    runtime: "Bun",
  });
});

// Get current SMTP config
app.get("/smtp-config", (req, res) => {
  res.json({
    success: true,
    config: smtpConfig
      ? {
          host: smtpConfig.host,
          port: smtpConfig.port,
          secure: smtpConfig.secure,
          user: smtpConfig.auth.user,
        }
      : null,
  });
});

// Configure SMTP
app.post("/configure-smtp", (req, res) => {
  const { host, port, user, pass, secure } = req.body;

  if (!user || !pass) {
    return res.json({
      success: false,
      message: "Email and password are required",
    });
  }

  smtpConfig = {
    host,
    port,
    secure,
    auth: { user, pass },
  };

  res.json({
    success: true,
    message: "SMTP configuration saved",
    config: smtpConfig,
  });
});

// Verify SMTP
app.get("/verify-smtp", async (req, res) => {
  if (!smtpConfig) {
    return res.json({ success: false, message: "SMTP not configured" });
  }

  try {
    const transporter = nodemailer.createTransport(smtpConfig);
    await transporter.verify();
    res.json({ success: true, message: "SMTP connection successful" });
  } catch (error) {
    res.json({
      success: false,
      message: "SMTP server connection failed",
      error: String(error),
    });
  }
});

// Send single email
app.post("/send-email", async (req, res) => {
  if (!smtpConfig) {
    return res.json({ success: false, message: "SMTP not configured" });
  }

  const { to, subject, text, html } = req.body;

  try {
    const transporter = nodemailer.createTransport(smtpConfig);
    const info = await transporter.sendMail({
      from: process.env.DEFAULT_FROM_EMAIL,
      to,
      subject,
      text,
      html,
    });

    res.json({ success: true, message: "Email sent", info });
  } catch (error) {
    res.json({
      success: false,
      message: "Failed to send email",
      error: String(error),
    });
  }
});

// Send bulk emails
app.post("/send-bulk-emails", async (req, res) => {
  if (!smtpConfig) {
    return res.json({ success: false, message: "SMTP not configured" });
  }

  const { emails, subject, text, html } = req.body;
  const transporter = nodemailer.createTransport(smtpConfig);

  let successful = 0;
  let failed = 0;

  for (const email of emails) {
    try {
      await transporter.sendMail({
        from: smtpConfig.auth.user,
        to: email,
        subject,
        text,
        html,
      });
      successful++;
    } catch {
      failed++;
    }
  }

  res.json({
    success: true,
    summary: { total: emails.length, successful, failed },
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 SMTP server running at http://localhost:${PORT}\n`);

  console.log("Available endpoints:");
  console.log(`  GET    /health            → Check if server is running`);
  console.log(`  GET    /smtp-config       → View current SMTP configuration`);
  console.log(
    `  POST   /configure-smtp    → Set SMTP settings (host, port, user, pass, secure)`,
  );
  console.log(`  GET    /verify-smtp       → Verify SMTP connection`);
  console.log(`  POST   /send-email        → Send a single email`);
  console.log(`  POST   /send-bulk-emails  → Send multiple emails in bulk\n`);

  console.log("Example usage:");
  console.log(`  curl http://localhost:${PORT}/health`);
  console.log(
    `  curl -X POST http://localhost:${PORT}/configure-smtp -H "Content-Type: application/json" -d '{"host":"smtp.gmail.com","port":587,"user":"xxx@gmail.com","pass":"your-app-password","secure":false}'\n`,
  );
});
