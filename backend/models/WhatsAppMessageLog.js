import mongoose from "mongoose";

const WhatsAppMessageLogSchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Inquiry", default: null },
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Inquiry", default: null },
    whatsappNumber: { type: String, required: true },
    templateName: { type: String, required: true },
    messageType: { type: String, required: true },
    providerMessageId: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "sent", "delivered", "read", "failed", "not_configured", "skipped"],
      default: "pending",
    },
    payloadSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    errorMessage: { type: String, default: "" },
    sentAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const WhatsAppMessageLog = mongoose.model("WhatsAppMessageLog", WhatsAppMessageLogSchema);

export default WhatsAppMessageLog;
