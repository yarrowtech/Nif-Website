
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
import express from "express";
import cors from "cors";

const envPath = path.join(path.dirname(fileURLToPath(import.meta.url)), ".env");

if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, "utf8");

  for (const rawLine of envFile.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separatorIndex = line.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    let value = line.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key) {
      process.env[key] = value;
    }
  }
}

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors())

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export async function sendEmail(to, subject, html) {
  try {
    const mailOptions = {
      from: "NIF Team (:",
      to: to,
      subject: subject,
      html: html,
    };

    await transporter.sendMail(mailOptions);
  } catch (err) {
    throw new Error(err.message);
  }
}


app.get("/", (req, res) => {
    res.send("Hello World!");
})

app.post("/send", async (req, res) => {
    try {
        const { to, subject, html } = req.body;
        await sendEmail(to, subject, html);
        res.status(200).json({ message: "Email sent successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})



app.post("/api/initiate-call", async (req, res) => {
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ message: "Name and phone are required" });
  }

  const apiKey = process.env.VAPI_API_KEY?.trim();
  const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID?.trim();
  const assistantId = process.env.VAPI_ASSISTANT_ID?.trim();
  const staffNumber = process.env.VAPI_STAFF_NUMBER?.trim();

  if (!apiKey || !phoneNumberId || !assistantId || !staffNumber) {
    return res.status(500).json({ message: "Calling service not configured" });
  }

  try {
    const response = await fetch("https://api.vapi.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assistantId,
        assistantOverrides: {
          variableValues: {
            name,
            staff_number: staffNumber,
            customer_name: name,
            customer_number: phone,
          },
        },
        phoneNumberId,
        customer: { number: phone, name },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Vapi error:", errText);

      if (/Free Vapi numbers do not support international calls/i.test(errText)) {
        return res.status(400).json({
          message:
            "This Vapi number cannot call international numbers. To call India numbers, use a paid Vapi number that supports international calls or switch to a telephony provider that supports your region.",
          details: errText,
          status: response.status,
        });
      }

      return res.status(500).json({
        message: "Failed to initiate call",
        details: errText,
        status: response.status,
      });
    }

    const data = await response.json();
    res.json({ message: "Call initiated", callId: data.id });
  } catch (err) {
    console.error("Call error:", err);
    res.status(500).json({ message: err.message });
  }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
