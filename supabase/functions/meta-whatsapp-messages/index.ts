import { jsonResponse } from "../_shared/meta.ts";

type WhatsAppMessage = {
  messaging_product: "whatsapp";
  to: string;
  type: string;
  [key: string]: unknown;
};

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);

  const token = Deno.env.get("META_ACCESS_TOKEN");
  const phoneNumberId = Deno.env.get("META_WHATSAPP_PHONE_NUMBER_ID");
  const version = Deno.env.get("META_GRAPH_VERSION") ?? "v27.0";
  if (!token || !phoneNumberId) return jsonResponse({ error: "whatsapp_configuration_missing" }, 500);

  let message: WhatsAppMessage;
  try {
    message = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }
  if (
    !message || typeof message !== "object" ||
    message.messaging_product !== "whatsapp" ||
    typeof message.to !== "string" || !message.to.trim() ||
    typeof message.type !== "string" || !message.type.trim()
  ) {
    return jsonResponse({
      error: "invalid_message",
      required: ["messaging_product=whatsapp", "to", "type"],
    }, 400);
  }

  const response = await fetch(
    `https://graph.facebook.com/${version}/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(message),
    },
  );
  const payload = await response.json().catch(() => ({}));
  return jsonResponse(payload, response.status);
});
