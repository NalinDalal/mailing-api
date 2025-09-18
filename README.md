# mailing-api

A minimal SMTP email service built with Bun, Express, and Nodemailer.

This server allows you to:

- Configure SMTP settings dynamically via API
- Verify SMTP connection
- Send single or bulk emails
- Check server health

---

## Features

- Dynamic SMTP configuration
- Send single email (plain text or HTML)
- Send bulk emails with summary report
- Verify connection before sending
- Health check endpoint

---

## Getting Started

### Clone and install

```bash
git clone <your-repo>
cd <your-repo>
bun install
```

### Run the server

```bash
bun run server.ts
```

Server starts at:

```
http://localhost:3000
```

### Run the client

```bash
bun run client.ts
```

The client demonstrates:

1. Checking health
2. Getting SMTP config
3. Configuring SMTP
4. Verifying connection
5. Sending a test email
6. Sending bulk emails

---

## API Endpoints

### Health Check

```
GET /health
```

### Get SMTP Config

```
GET /smtp-config
```

### Configure SMTP

```
POST /configure-smtp
Content-Type: application/json
{
  "host": "smtp.example.com",
  "port": 587,
  "secure": false,
  "user": "user@example.com",
  "pass": "password"
}
```

### Verify SMTP

```
GET /verify-smtp
```

### Send Single Email

```
POST /send-email
Content-Type: application/json
{
  "to": "recipient@example.com",
  "subject": "Subject line",
  "text": "Plain text",
  "html": "<p>HTML version</p>"
}
```

### Send Bulk Emails

```
POST /send-bulk-emails
Content-Type: application/json
{
  "emails": ["a@example.com", "b@example.com"],
  "subject": "Subject line",
  "text": "Plain text",
  "html": "<p>HTML version</p>"
}
```

---

## Gmail Example

For Gmail SMTP:

1. Enable 2FA in your Google account
2. Create an App Password
3. Use that app password in `pass`

```json
{
  "host": "smtp.gmail.com",
  "port": 587,
  "secure": false,
  "user": "your-email@gmail.com",
  "pass": "your-app-password"
}
```

---

## Example Output

```
Checking server health...
Server Status: { success: true }

Getting SMTP configuration...
Current SMTP Config: { config: null }

Configuring SMTP settings...
SMTP configuration saved

Verifying SMTP connection...
SMTP connection successful

Sending single email...
Email sent

Sending bulk emails...
Bulk email results: { total: 3, successful: 3, failed: 0 }
```
