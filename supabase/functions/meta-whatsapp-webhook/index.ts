import { createClient } from "npm:@supabase/supabase-js@2";
import { jsonResponse } from "../_shared/meta.ts";

const encoder = new TextEncoder();

async function verifySignature(raw: string, signature: string | null, secret: string): Promise<boolean> {
  if (!signature?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(raw)));
  const expected = "sha256=" + Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (expected.length !== signature.length) return false;
  let mismatch = 0;
  for (let index = 0; index < expected.length; index++) {
    mismatch |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  }
  return mismatch === 0;
}

Deno.serve(async (request: Request) => {
  const url = new URL(request.url);
  if (request.method === "GET") {
    const verifyToken = Deno.env.get("META_WEBHOOK_VERIFY_TOKEN");
    const valid = url.searchParams.get("hub.mode") === "subscribe" &&
      Boolean(verifyToken) &&
      url.searchParams.get("hub.verify_token") === verifyToken &&
      url.searchParams.has("hub.challenge");
    return valid
      ? new Response(url.searchParams.get("hub.challenge"), { headers: { "content-type": "text/plain" } })
      : jsonResponse({ error: "webhook_verification_failed" }, 403);
  }

  if (request.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);

  const appSecret = Deno.env.get("META_APP_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!appSecret || !supabaseUrl || !serviceKey) {
    return jsonResponse({ error: "webhook_configuration_missing" }, 500);
  }

  const raw = await request.text();
  if (!await verifySignature(raw, request.headers.get("x-hub-signature-256"), appSecret)) {
    return jsonResponse({ error: "invalid_signature" }, 401);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { error } = await db.from("meta_whatsapp_webhook_events").insert({
    object_type: typeof payload === "object" && payload !== null && "object" in payload
      ? String((payload as { object: unknown }).object)
      : null,
    event_payload: payload,
  });

  if (error) return jsonResponse({ error: "webhook_persistence_failed" }, 500);
  return jsonResponse({ received: true });
});
