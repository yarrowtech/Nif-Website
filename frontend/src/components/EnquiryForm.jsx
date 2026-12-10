import React, { useState } from "react";
import { getApiBaseUrl } from "../utils/apiBase";

const initialFormState = {
  name: "",
  whatsappNumber: "",
  email: "",
  course: "",
  sourceForm: "enquiry",
  message: "",
  consentGiven: false,
};

export default function EnquiryForm() {
  const [formData, setFormData] = useState(initialFormState);
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);
  const API_BASE = getApiBaseUrl();

  if (typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.info("EnquiryForm API_BASE =", API_BASE);
  }

  const handleInput = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    if (isSending) return;

    setIsSending(true);
    setStatus("Sending...");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    try {
      const payload = {
        ...formData,
        consentTextVersion: "v1",
      };

      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      const contentType = res.headers.get("content-type") || "";
      const result = contentType.includes("application/json")
        ? await res.json()
        : { success: false, message: await res.text() };

      if (res.ok && result.success) {
        setStatus("Enquiry sent successfully. WhatsApp confirmation is on the way.");
        setFormData(initialFormState);
      } else {
        const msg = result?.message || `Server returned ${res.status}`;
        setStatus(`Error: ${msg}`);
        // eslint-disable-next-line no-console
        console.warn("EnquiryForm failed:", res.status, result);
      }
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus("Request timed out. Try again later.");
      } else {
        setStatus(`Network or server error: ${error.message || error}`);
      }
      // eslint-disable-next-line no-console
      console.error("EnquiryForm error:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="bg-[#e94e2b] py-10 px-4 sm:px-6 md:px-12">
      <div className="text-center mb-6">
        <h2 className="font-poppins font-semibold text-white text-2xl sm:text-3xl md:text-4xl">
          Course Enquiry
        </h2>
        <p className="mt-3 text-white/90 text-sm sm:text-base">
          Share your WhatsApp number and consent so we can send the confirmation automatically.
        </p>
        <div className="mt-6 flex justify-center gap-1">
          <span className="w-1 h-1 rounded-full bg-black/70" />
          <span className="w-1 h-1 rounded-full bg-black/70" />
          <span className="w-1 h-1 rounded-full bg-black/70" />
          <span className="block w-20 sm:w-28 h-[4px] bg-black/70 rounded-full" />
        </div>
      </div>

      <div className="mt-8 sm:mt-10 p-4 sm:p-8 max-w-9xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          autoComplete="name"
          value={formData.name}
          onChange={handleInput}
          className="w-full bg-white text-black placeholder:text-black px-4 h-12 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/60 rounded"
          required
        />

        <input
          type="tel"
          name="whatsappNumber"
          placeholder="WhatsApp Number (919876543210)"
          autoComplete="tel"
          inputMode="numeric"
          value={formData.whatsappNumber}
          onChange={handleInput}
          className="w-full bg-white text-black placeholder:text-black px-4 h-12 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/60 rounded"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          autoComplete="email"
          value={formData.email}
          onChange={handleInput}
          className="w-full bg-white text-black placeholder:text-black px-4 h-12 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/60 rounded"
        />

        <select
          name="course"
          value={formData.course}
          onChange={handleInput}
          className="w-full bg-white text-black px-4 h-12 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/60 rounded"
          required
        >
          <option value="" disabled>
            Select Course
          </option>
          <option value="Fashion Design">Fashion Design</option>
          <option value="Interior Design">Interior Design</option>
          <option value="Retail Management">Retail Management</option>
          <option value="Design Management">Design Management</option>
          <option value="Beauty">Beauty</option>
        </select>

        <select
          name="sourceForm"
          value={formData.sourceForm}
          onChange={handleInput}
          className="w-full bg-white text-black px-4 h-12 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/60 rounded"
          required
        >
          <option value="enquiry">Admission enquiry</option>
          <option value="brochure-request">Brochure request</option>
          <option value="callback-request">Callback request</option>
        </select>

        <textarea
          name="message"
          placeholder="Your Message"
          rows={6}
          value={formData.message}
          onChange={handleInput}
          className="md:col-span-2 w-full bg-white text-black placeholder:text-black px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-black/60 rounded"
        />

        <label className="md:col-span-2 flex items-start gap-3 rounded bg-white/10 border border-white/20 px-4 py-3 text-white">
          <input
            type="checkbox"
            name="consentGiven"
            checked={formData.consentGiven}
            onChange={handleInput}
            className="mt-1 h-4 w-4 rounded border-gray-300 text-black focus:ring-black"
            required
          />
          <span className="text-sm leading-6">
            I agree to receive WhatsApp messages from NIF Fashion for admission updates, reminders, support, and related communication.
          </span>
        </label>

        <div className="md:col-span-2 flex justify-center pt-2">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSending}
            className={`bg-neutral-900 text-white font-semibold px-8 sm:px-10 py-3 sm:py-4 rounded-md shadow transition ${
              isSending ? "opacity-60 cursor-wait" : "hover:bg-neutral-800"
            }`}
          >
            {isSending ? "Sending..." : "Submit"}
          </button>
        </div>
      </div>

      {status && (
        <p className="text-center text-white mt-4 font-medium">{status}</p>
      )}
    </section>
  );
}
