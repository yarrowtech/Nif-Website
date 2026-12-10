const TEMPLATE_MAP = {
  enquiry: {
    templateName: "nif_enquiry_received",
    messageType: "utility",
  },
  "brochure-request": {
    templateName: "nif_brochure_request",
    messageType: "utility",
  },
  "callback-request": {
    templateName: "nif_callback_confirmed",
    messageType: "utility",
  },
  general: {
    templateName: "nif_enquiry_received",
    messageType: "utility",
  },
};

export function normalizeWhatsAppNumber(input) {
  if (!input) return "";

  const raw = String(input).trim().replace(/[^\d+]/g, "");
  const digitsOnly = raw.replace(/\D/g, "");

  if (!digitsOnly) return "";

  if (digitsOnly.length === 10) {
    return `91${digitsOnly}`;
  }

  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
    return digitsOnly;
  }

  if (raw.startsWith("+") && digitsOnly.length >= 10) {
    return digitsOnly;
  }

  return digitsOnly;
}

export function resolveWhatsAppTemplate(sourceForm) {
  return TEMPLATE_MAP[sourceForm] || TEMPLATE_MAP.enquiry;
}

export function buildWhatsAppTemplatePayload({
  to,
  templateName,
  language = "en_US",
  name,
}) {
  return {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: language },
      components: [
        {
          type: "body",
          parameters: [{ type: "text", text: name || "there" }],
        },
      ],
    },
  };
}

export async function sendWhatsAppTemplate({
  accessToken,
  phoneNumberId,
  apiVersion = "v21.0",
  templateLanguage = "en_US",
  sourceForm,
  name,
  whatsappNumber,
  businessName = "NIF Fashion",
}) {
  const normalizedTo = normalizeWhatsAppNumber(whatsappNumber);
  const { templateName, messageType } = resolveWhatsAppTemplate(sourceForm);
  const configured = Boolean(accessToken && phoneNumberId);

  const payload = buildWhatsAppTemplatePayload({
    to: normalizedTo,
    templateName,
    language: templateLanguage,
    name,
    sourceForm,
    businessName,
  });

  if (!configured) {
    return {
      configured: false,
      success: false,
      status: "not_configured",
      templateName,
      messageType,
      payload,
      providerMessageId: "",
      response: null,
      errorMessage: "WhatsApp API is not configured",
    };
  }

  const url = `https://graph.facebook.com/${apiVersion.replace(/^v/i, "v")}/${phoneNumberId}/messages`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseJson = await response.json().catch(() => null);
  const providerMessageId = responseJson?.messages?.[0]?.id || "";

  if (!response.ok) {
    return {
      configured: true,
      success: false,
      status: "failed",
      templateName,
      messageType,
      payload,
      providerMessageId,
      response: responseJson,
      errorMessage:
        responseJson?.error?.message ||
        responseJson?.message ||
        `WhatsApp API returned ${response.status}`,
    };
  }

  return {
    configured: true,
    success: true,
    status: "sent",
    templateName,
    messageType,
    payload,
    providerMessageId,
    response: responseJson,
    errorMessage: "",
  };
}
