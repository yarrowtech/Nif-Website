// server.js
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import http from "http";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import connectDB from "./config/db.js";
import Inquiry from "./models/Inquiry.js";
import WhatsAppMessageLog from "./models/WhatsAppMessageLog.js";
import { DEFAULT_SENDER, sendMail } from "./lib/mailer.js";
import { setupExotelVapiBridge } from "./lib/exotelVapiBridge.js";
import { normalizeWhatsAppNumber, sendWhatsAppTemplate } from "./lib/whatsapp.js";

dotenv.config();
const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const getExotelBridgeUrl = (sampleRate = 16000) => {
  const publicBase = process.env.EXOTEL_BRIDGE_PUBLIC_URL?.trim();
  const mediaPath = process.env.EXOTEL_MEDIA_PATH?.trim() || "/exotel-media";

  if (!publicBase) return null;

  const url = new URL(mediaPath, publicBase);
  url.searchParams.set("sample-rate", String(sampleRate));
  return url.toString();
};

setupExotelVapiBridge({
  app,
  server: httpServer,
  config: {
    publicWsBase: process.env.EXOTEL_BRIDGE_PUBLIC_URL?.trim(),
    bridgePath: process.env.EXOTEL_MEDIA_PATH?.trim() || "/exotel-media",
    routePath: process.env.EXOTEL_VOICEBOT_ROUTE_PATH?.trim() || "/api/exotel/voicebot-route",
    sampleRate: process.env.EXOTEL_SAMPLE_RATE?.trim() || 16000,
    vapiApiKey: process.env.VAPI_API_KEY?.trim(),
    assistantId: process.env.VAPI_ASSISTANT_ID?.trim(),
  },
});

const getVoiceCallStatus = () => {
  const apiKey = process.env.VAPI_API_KEY?.trim();
  const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID?.trim();
  const assistantId = process.env.VAPI_ASSISTANT_ID?.trim();
  const staffNumber = process.env.VAPI_STAFF_NUMBER?.trim();
  const exotelOutboundUrl = process.env.EXOTEL_OUTBOUND_CALL_URL?.trim();

  const hasVapiFallback = Boolean(apiKey && phoneNumberId && assistantId && staffNumber);
  const hasExotelBridge = Boolean(exotelOutboundUrl);

  return {
    available: hasExotelBridge || hasVapiFallback,
    mode: hasExotelBridge ? "exotel" : hasVapiFallback ? "vapi" : "disabled",
    ready: hasExotelBridge || hasVapiFallback,
  };
};

const getWhatsAppConfig = () => ({
  accessToken: process.env.WHATSAPP_ACCESS_TOKEN?.trim(),
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
  apiVersion: process.env.WHATSAPP_API_VERSION?.trim() || "v21.0",
  templateLanguage: process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en_US",
  webhookVerifyToken: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim(),
  businessName: process.env.BUSINESS_NAME?.trim() || "NIF Fashion",
});

const ALLOWED_SOURCE_FORMS = new Set([
  "enquiry",
  "brochure-request",
  "callback-request",
  "general",
]);

const normalizeSourceForm = (value) => {
  const raw = typeof value === "string" ? value.trim() : "";
  return ALLOWED_SOURCE_FORMS.has(raw) ? raw : "enquiry";
};

const resolveWhatsAppStatusFromWebhook = async (statusItem) => {
  const providerMessageId = statusItem?.id;
  if (!providerMessageId) return;

  const status = String(statusItem?.status || "").toLowerCase();
  const timestamp = statusItem?.timestamp ? new Date(Number(statusItem.timestamp) * 1000) : new Date();

  const mappedStatus =
    status === "delivered"
      ? "delivered"
      : status === "read"
        ? "read"
        : status === "failed"
          ? "failed"
          : status === "sent"
            ? "sent"
            : status || "pending";

  const log = await WhatsAppMessageLog.findOneAndUpdate(
    { providerMessageId },
    {
      status: mappedStatus,
      ...(mappedStatus === "delivered" ? { deliveredAt: timestamp } : {}),
      ...(mappedStatus === "read" ? { readAt: timestamp } : {}),
      ...(mappedStatus === "failed" ? { errorMessage: statusItem?.errors?.[0]?.message || "" } : {}),
    },
    { new: true }
  );

  if (log?.leadId) {
    const update = {
      whatsappMessageStatus: mappedStatus,
      whatsappProviderMessageId: providerMessageId,
    };

    if (mappedStatus === "failed") {
      update.whatsappErrorMessage = statusItem?.errors?.[0]?.message || "WhatsApp delivery failed";
    }

    await Inquiry.findByIdAndUpdate(log.leadId, update);
  }
};

app.get("/api/call-status", (req, res) => {
  res.json({
    success: true,
    ...getVoiceCallStatus(),
  });
});

// ---------------------
// 🔐 Admin Auth Middleware
// ---------------------
const adminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Missing or invalid token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: "Invalid or expired token" });
  }
};

// ---------------------
// 👤 Admin Login Route
// ---------------------

app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password required" });

    if (email !== process.env.ADMIN_EMAIL)
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    // bcrypt comparison with hashed password from .env
    const isMatch = await bcrypt.compare(password, process.env.ADMIN_PASSWORD);
    if (!isMatch)
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = jwt.sign({ role: "admin", email }, process.env.JWT_SECRET, { expiresIn: "2h" });
    res.json({ success: true, token });
  } catch (err) {
    console.error("❌ Admin login error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


app.post("/api/contact", async (req, res) => {
  const {
    name,
    number,
    whatsappNumber,
    email,
    course,
    message,
    sourceForm,
    consentGiven,
    consentTextVersion,
  } = req.body;

  const trimmedName = typeof name === "string" ? name.trim() : "";
  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  const trimmedCourse = typeof course === "string" ? course.trim() : "";
  const trimmedMessage = typeof message === "string" ? message.trim() : "";
  const trimmedWhatsAppNumber = typeof whatsappNumber === "string" ? whatsappNumber.trim() : typeof number === "string" ? number.trim() : "";
  const normalizedWhatsAppNumber = normalizeWhatsAppNumber(trimmedWhatsAppNumber);
  const safeSourceForm = normalizeSourceForm(sourceForm);
  const isConsentGiven =
    consentGiven === true || consentGiven === "true" || consentGiven === 1 || consentGiven === "1";

  if (!trimmedName || !trimmedWhatsAppNumber) {
    return res.status(400).json({
      success: false,
      message: "Name and WhatsApp number are required",
    });
  }

  if (!isConsentGiven) {
    return res.status(400).json({
      success: false,
      message: "Consent is required before we can send WhatsApp updates",
    });
  }

  if (!normalizedWhatsAppNumber) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid WhatsApp number",
    });
  }

  const safeCourse = trimmedCourse || "Not specified";
  const safeMessage = trimmedMessage || "No message provided";

  const adminHtml = `
    <h1>New Contact Form Submission</h1>
    <p><strong>Name:</strong> ${trimmedName}</p>
    <p><strong>WhatsApp Number:</strong> ${normalizedWhatsAppNumber}</p>
    <p><strong>Email:</strong> ${trimmedEmail}</p>
    <p><strong>Course:</strong> ${safeCourse}</p>
    <p><strong>Source Form:</strong> ${safeSourceForm}</p>
    <p><strong>Consent Given:</strong> Yes</p>
    <p><strong>Message:</strong> ${safeMessage}</p>
  `;

  const userHtml = `
    <h1>Thank you for contacting us, ${trimmedName}!</h1>
    <p>We have received your message and will get back to you shortly.</p>
    <p><strong>Your Message:</strong> ${safeMessage}</p>
    <br/>
    <p>Best regards,<br/>NIF Team</p>
  `;

  const adminRecipient = process.env.ADMIN_EMAIL || DEFAULT_SENDER;

  const adminMail = {
    from: DEFAULT_SENDER,
    to: adminRecipient,
    subject: `New Inquiry: ${safeCourse}`,
    html: adminHtml,
    replyTo: trimmedEmail,
  };

  const userMail = trimmedEmail
    ? {
        from: DEFAULT_SENDER,
        to: trimmedEmail,
        subject: "Thank you for contacting NIF",
        html: userHtml,
      }
    : null;

  try {
    const inquiry = await Inquiry.create({
      name: trimmedName,
      number: normalizedWhatsAppNumber,
      email: trimmedEmail || "",
      course: safeCourse,
      message: safeMessage,
      whatsappNumber: normalizedWhatsAppNumber,
      sourceForm: safeSourceForm,
      consentGiven: true,
      consentTextVersion: typeof consentTextVersion === "string" ? consentTextVersion : "v1",
      consentAt: new Date(),
      whatsappMessageStatus: "pending",
    });

    res.status(200).json({
      success: true,
      message: "Inquiry received. We'll be in touch shortly.",
      id: inquiry._id,
      status: inquiry.status,
      emailStatus: "pending",
      whatsappStatus: "pending",
    });

    void (async () => {
      try {
        const mailJobs = [sendMail(adminMail)];
        if (userMail) mailJobs.push(sendMail(userMail));

        const results = await Promise.allSettled(mailJobs);
        const [adminResult, userResult] = results;

        const emailResult = {
          admin: {
            success: adminResult.status === "fulfilled",
            info: adminResult.status === "fulfilled" ? adminResult.value : null,
            error:
              adminResult.status === "rejected"
                ? adminResult.reason?.message || String(adminResult.reason)
                : null,
          },
          user: {
            success: userMail ? userResult?.status === "fulfilled" : true,
            info: userMail && userResult?.status === "fulfilled" ? userResult.value : null,
            error:
              userMail && userResult?.status === "rejected"
                ? userResult.reason?.message || String(userResult.reason)
                : null,
          },
        };

        const allEmailsSent = emailResult.admin.success && emailResult.user.success;
        const nextStatus = allEmailsSent ? "emails_sent" : "emails_failed";

        if (!allEmailsSent) {
          console.warn("⚠️ One or more inquiry emails failed", emailResult);
        }

        await Inquiry.findByIdAndUpdate(inquiry._id, {
          emailResult,
          status: nextStatus,
        });
      } catch (emailErr) {
        console.error("❌ Failed to process enquiry emails", emailErr);
        await Inquiry.findByIdAndUpdate(inquiry._id, {
          status: "emails_failed",
          emailResult: {
            admin: { success: false, info: null, error: emailErr.message },
            user: { success: false, info: null, error: emailErr.message },
          },
        });
      }
    })();

    void (async () => {
      const whatsappConfig = getWhatsAppConfig();
      const templateName =
        safeSourceForm === "brochure-request"
          ? "nif_brochure_request"
          : safeSourceForm === "callback-request"
            ? "nif_callback_confirmed"
            : "nif_enquiry_received";
      const messageType = "utility";

      const messageLog = await WhatsAppMessageLog.create({
        leadId: inquiry._id,
        customerId: inquiry._id,
        whatsappNumber: normalizedWhatsAppNumber,
        templateName,
        messageType,
        status: "pending",
      });

      try {
        const whatsappResult = await sendWhatsAppTemplate({
          accessToken: whatsappConfig.accessToken,
          phoneNumberId: whatsappConfig.phoneNumberId,
          apiVersion: whatsappConfig.apiVersion,
          templateLanguage: whatsappConfig.templateLanguage,
          sourceForm: safeSourceForm,
          name: trimmedName,
          whatsappNumber: normalizedWhatsAppNumber,
          businessName: whatsappConfig.businessName,
        });

        await WhatsAppMessageLog.findByIdAndUpdate(messageLog._id, {
          templateName: whatsappResult.templateName,
          messageType: whatsappResult.messageType,
          providerMessageId: whatsappResult.providerMessageId || "",
          status: whatsappResult.status,
          payloadSnapshot: whatsappResult.payload,
          errorMessage: whatsappResult.errorMessage || "",
          sentAt: whatsappResult.success ? new Date() : null,
        });

        await Inquiry.findByIdAndUpdate(inquiry._id, {
          whatsappTemplateName: whatsappResult.templateName,
          whatsappMessageStatus: whatsappResult.status,
          whatsappProviderMessageId: whatsappResult.providerMessageId || "",
          whatsappPayloadSnapshot: whatsappResult.payload,
          whatsappErrorMessage: whatsappResult.errorMessage || "",
        });
      } catch (whatsappErr) {
        console.error("❌ Failed to send WhatsApp template", whatsappErr);

        await WhatsAppMessageLog.findByIdAndUpdate(messageLog._id, {
          status: "failed",
          errorMessage: whatsappErr.message,
        });

        await Inquiry.findByIdAndUpdate(inquiry._id, {
          whatsappMessageStatus: "failed",
          whatsappErrorMessage: whatsappErr.message,
        });
      }
    })();
  } catch (err) {
    console.error("❌ Contact form error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ---------------------
// 🗂️ Admin Inquiries (Protected)
// ---------------------
app.get("/api/admin/inquiries", adminAuth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(100, parseInt(req.query.limit || "20", 10));
    const skip = (page - 1) * limit;
    const search = (req.query.search || "").trim();

    const filter = {};
    if (search) {
      const re = new RegExp(search, "i");
      filter.$or = [{ name: re }, { email: re }, { message: re }, { course: re }];
    }

    const [total, items] = await Promise.all([
      Inquiry.countDocuments(filter),
      Inquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), items });
  } catch (err) {
    console.error("❌ Fetch inquiries error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.get("/api/admin/inquiries/:id", adminAuth, async (req, res) => {
  try {
    const doc = await Inquiry.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ success: false, message: "Inquiry not found" });
    res.json({ success: true, item: doc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.delete("/api/admin/inquiries/:id", adminAuth, async (req, res) => {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Inquiry deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ---------------------
// 📞 Twilio → Vapi Setup (run once to import your Twilio number into Vapi)
// ---------------------
app.post("/api/admin/setup-twilio", adminAuth, async (req, res) => {
  const apiKey = process.env.VAPI_API_KEY?.trim();
  const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER?.trim();

  if (!apiKey)
    return res.status(500).json({ message: "VAPI_API_KEY not configured" });

  if (!twilioAccountSid || !twilioAuthToken || !twilioPhoneNumber)
    return res.status(400).json({
      message:
        "Twilio credentials missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER in .env",
    });

  try {
    // Check if this number is already imported into Vapi
    const listRes = await fetch("https://api.vapi.ai/phone-number", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (listRes.ok) {
      const list = await listRes.json();
      const existing = Array.isArray(list)
        ? list.find((n) => n.number === twilioPhoneNumber)
        : null;

      if (existing) {
        return res.json({
          message: "Number already registered with Vapi",
          phoneNumberId: existing.id,
          number: existing.number,
          action: `Set VAPI_PHONE_NUMBER_ID=${existing.id} in your .env and redeploy`,
        });
      }
    }

    // Import Twilio number into Vapi
    const importRes = await fetch("https://api.vapi.ai/phone-number", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        provider: "twilio",
        number: twilioPhoneNumber,
        twilioAccountSid,
        twilioAuthToken,
      }),
    });

    const data = await importRes.json();

    if (!importRes.ok) {
      return res.status(importRes.status).json({
        message: "Failed to import Twilio number into Vapi",
        details: data,
      });
    }

    res.json({
      message: "Twilio number imported into Vapi successfully",
      phoneNumberId: data.id,
      number: data.number,
      action: `Set VAPI_PHONE_NUMBER_ID=${data.id} in your .env and redeploy`,
    });
  } catch (err) {
    console.error("Twilio setup error:", err);
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/initiate-call", async (req, res) => {
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ message: "Name and phone are required" });
  }

  const normalizedPhone = String(phone).replace(/[^\d+]/g, "");
  const phoneForCall =
    /^\d{10}$/.test(normalizedPhone) ? `+91${normalizedPhone}` : normalizedPhone;

  const apiKey = process.env.VAPI_API_KEY?.trim();
  const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID?.trim();
  const assistantId = process.env.VAPI_ASSISTANT_ID?.trim();
  const staffNumber = process.env.VAPI_STAFF_NUMBER?.trim();
  const exotelOutboundUrl = process.env.EXOTEL_OUTBOUND_CALL_URL?.trim();
  const exotelApiKey = process.env.EXOTEL_API_KEY?.trim();
  const exotelApiSecret = process.env.EXOTEL_API_SECRET?.trim();

  if (exotelOutboundUrl) {
    try {
      const bridgeUrl = getExotelBridgeUrl(process.env.EXOTEL_SAMPLE_RATE?.trim() || 16000);
      const response = await fetch(exotelOutboundUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(exotelApiKey ? { Authorization: `Bearer ${exotelApiKey}` } : {}),
          ...(exotelApiSecret ? { "X-API-SECRET": exotelApiSecret } : {}),
        },
        body: JSON.stringify({
          name,
          phone: phoneForCall,
          assistantId: assistantId || null,
          bridgeUrl,
          metadata: {
            name,
            phone: phoneForCall,
            staff_number: staffNumber || null,
          },
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        return res.status(response.status).json({
          message: "Failed to initiate Exotel call",
          details: data?.message || data || "Unknown Exotel error",
        });
      }

      return res.json({
        message: "Exotel call initiated",
        callId: data?.callId || data?.id || data?.sid || null,
        details: data,
      });
    } catch (err) {
      console.error("Exotel outbound call error:", err);
      return res.status(500).json({
        message: "Failed to initiate Exotel call",
        details: err.message,
      });
    }
  }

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
            customer_number: phoneForCall,
          },
        },
        phoneNumberId,
        customer: { number: phoneForCall, name },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Vapi error:", response.status, errText);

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

    const data = await response.json().catch(() => ({}));
    res.json({ message: "Call initiated", callId: data.id });
  } catch (err) {
    console.error("Call error:", err);
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/whatsapp/webhook", (req, res) => {
  const config = getWhatsAppConfig();
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token && token === config.webhookVerifyToken) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

app.post("/api/whatsapp/webhook", async (req, res) => {
  try {
    const body = req.body || {};
    const entries = Array.isArray(body.entry) ? body.entry : [];

    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];

      for (const change of changes) {
        const value = change?.value || {};
        const statuses = Array.isArray(value.statuses) ? value.statuses : [];
        const messages = Array.isArray(value.messages) ? value.messages : [];

        for (const statusItem of statuses) {
          await resolveWhatsAppStatusFromWebhook(statusItem);
        }

        for (const inboundMessage of messages) {
          const sender = inboundMessage?.from;
          const text = inboundMessage?.text?.body || inboundMessage?.button?.text || "";
          if (!sender || !text) continue;

          const normalizedSender = normalizeWhatsAppNumber(sender);
          await Inquiry.findOneAndUpdate(
            {
              whatsappNumber: { $in: [normalizedSender, sender] },
            },
            {
              whatsappLastReplyText: text,
              whatsappLastReplyAt: new Date(),
            }
          );
        }
      }
    }

    return res.sendStatus(200);
  } catch (err) {
    console.error("❌ WhatsApp webhook error:", err);
    return res.sendStatus(500);
  }
});

// ---------------------
app.get("/", (req, res) => {
  res.send("✅ NIF API is running...");
});

// ---------------------
connectDB()
  .then(() => {
    httpServer.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("❌ Failed to connect to DB:", err);
    process.exit(1);
  });
