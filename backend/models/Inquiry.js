// models/Inquiry.js
import mongoose from "mongoose";

const EmailResultSchema = new mongoose.Schema({
  success: { type: Boolean, default: false },
  info: { type: mongoose.Schema.Types.Mixed, default: null },
  error: { type: String, default: null },
});

const InquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    number: { type: String, required: true },
    email: { type: String, default: "" },
    course: { type: String, required: true },
    message: { type: String, required: true },
    whatsappNumber: { type: String, default: "" },
    sourceForm: {
      type: String,
      enum: ["enquiry", "brochure-request", "callback-request", "general"],
      default: "enquiry",
    },
    consentGiven: { type: Boolean, default: false },
    consentTextVersion: { type: String, default: "" },
    consentAt: { type: Date, default: null },
    whatsappTemplateName: { type: String, default: "" },
    whatsappMessageStatus: { type: String, default: "not_requested" },
    whatsappProviderMessageId: { type: String, default: "" },
    whatsappPayloadSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    whatsappErrorMessage: { type: String, default: "" },
    whatsappLastReplyText: { type: String, default: "" },
    whatsappLastReplyAt: { type: Date, default: null },
    emailResult: {
      admin: { type: EmailResultSchema, default: () => ({}) },
      user: { type: EmailResultSchema, default: () => ({}) },
    },
    status: { type: String, enum: ["pending", "emails_sent", "emails_failed"], default: "pending" },
  },
  { timestamps: true }
);

const Inquiry = mongoose.model("Inquiry", InquirySchema);
export default Inquiry;
