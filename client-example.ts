const BASE_URL = "http://localhost:3000";

// Helper function
async function makeRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { "Content-Type": "application/json", ...options.headers },
      ...options,
    });
    const data = await response.json();
    return { success: response.ok, data, status: response.status };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Configure SMTP
async function configureSMTP() {
  console.log("📧 Configuring SMTP settings...");

  const result = await makeRequest("/configure-smtp", {
    method: "POST",
    body: JSON.stringify({
      host: "smtp.gmail.com",
      port: 587,
      user: "your-email@gmail.com",
      pass: "your-app-password", // Gmail App Password
      secure: false,
    }),
  });

  if (result.success) console.log("✅ SMTP Configuration:", result.data);
  else console.error("❌ Error configuring SMTP:", result.error || result.data);

  return result;
}

// Send single email
async function sendSingleEmail() {
  console.log("📤 Sending single email...");

  const result = await makeRequest("/send-email", {
    method: "POST",
    body: JSON.stringify({
      to: "recipient@example.com",
      subject: "Test Email from Bun SMTP Server",
      text: "This is a plain text email sent from Bun!",
      html: `
        <h1>🦕 Hello from Bun!</h1>
        <p>This is an <strong>HTML email</strong> sent from a Bun SMTP server.</p>
        <p>Runtime: Bun ${process.versions.bun}</p>
        <p>Sent at: ${new Date().toISOString()}</p>
      `,
    }),
  });

  if (result.success) console.log("✅ Single Email Result:", result.data);
  else
    console.error(
      "❌ Error sending single email:",
      result.error || result.data,
    );

  return result;
}

// Send bulk emails
async function sendBulkEmails() {
  console.log("📬 Sending bulk emails...");

  const emailList = [
    "user1@example.com",
    "user2@example.com",
    "user3@example.com",
  ];

  const result = await makeRequest("/send-bulk-emails", {
    method: "POST",
    body: JSON.stringify({
      emails: emailList,
      subject: "🦕 Bun Newsletter",
      text: "This is a bulk email sent to multiple recipients using Bun!",
      html: `
        <h2>🦕 Bun Newsletter</h2>
        <p>This email was sent to <strong>${emailList.length}</strong> subscribers.</p>
        <em>Sent on ${new Date().toLocaleString()}</em>
      `,
    }),
  });

  if (result.success) {
    console.log("✅ Bulk Email Results:", result.data);
    console.log(
      `📈 Summary: ${result.data.summary.successful}/${result.data.summary.total} sent successfully`,
    );
  } else {
    console.error("❌ Error sending bulk emails:", result.error || result.data);
  }

  return result;
}

// Verify SMTP
async function verifySMTP() {
  console.log("🔍 Verifying SMTP connection...");

  const result = await makeRequest("/verify-smtp");
  if (result.success) console.log("✅ SMTP Verification:", result.data);
  else console.error("❌ Error verifying SMTP:", result.error || result.data);

  return result;
}

// Get SMTP config
async function getSMTPConfig() {
  console.log("⚙️  Getting SMTP configuration...");

  const result = await makeRequest("/smtp-config");
  if (result.success) console.log("✅ Current SMTP Config:", result.data);
  else
    console.error("❌ Error getting SMTP config:", result.error || result.data);

  return result;
}

// Health check
async function checkHealth() {
  console.log("🏥 Checking server health...");

  const result = await makeRequest("/health");
  if (result.success) console.log("✅ Server Status:", result.data);
  else
    console.error(
      "❌ Server health check failed:",
      result.error || result.data,
    );

  return result;
}

// Run all examples
async function runExamples() {
  console.log("🦕 === Bun SMTP Server Client Examples ===\n");

  const health = await checkHealth();
  if (!health.success) {
    console.error("🚨 Server is not running! Start with: bun run server.ts");
    return;
  }

  await getSMTPConfig();
  await configureSMTP();
  await verifySMTP();
  await sendSingleEmail();
  await sendBulkEmails();

  console.log("\n🎉 All examples completed!");
}

if (import.meta.main) {
  await runExamples();
}

export {
  configureSMTP,
  sendSingleEmail,
  sendBulkEmails,
  verifySMTP,
  getSMTPConfig,
  checkHealth,
};
