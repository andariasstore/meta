import { createClient } from "npm:@supabase/supabase-js@2";
import { jsonResponse } from "../_shared/meta.ts";
const encoder = new TextEncoder();
async function validSignature(raw: string, signature: string | null, secret: string): Promise<boolean> {
  if (!signature?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(raw)));
  const expected = "sha256=" + Array.from(digest, b => b.toString(16).padStart(2, "0")).join("");
  if (expected.length !== signature.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return mismatch === 0;
}
Deno.serve(async (request: Request) => {
  const url = new URL(request.url);
  if (request.method === "GET") {
    const verifyToken = Deno.env.get("META_WEBHOOK_VERIFY_TOKEN");
    const ok = Boolean(verifyToken) && url.searchParams.get("hub.mode") === "subscribe" &&
      url.searchParams.get("hub.verify_token") === verifyToken && url.searchParams.has("hub.challenge");
    return ok ? new Response(url.searchParams.get("hub.challenge"), { headers: { "content-type": "text/plain" } }) : jsonResponse({ error: "webhook_verification_failed" }, 403);
  }
  if (request.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);
  const secret = Deno.env.get("META_APP_SECRET"), supabaseUrl = Deno.env.get("SUPABASE_URL"), serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret || !supabaseUrl || !serviceKey) return jsonResponse({ error: "webhook_configuration_missing" }, 500);
  const raw = await request.text();
  if (!await validSignature(raw, request.headers.get("x-hub-signature-256"), secret)) return jsonResponse({ error: "invalid_signature" }, 401);
  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return jsonResponse({ error: "invalid_json" }, 400); }
  const db = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { error } = await db.from("meta_instagram_webhook_events").insert({ event_payload: payload });
  if (error) return jsonResponse({ error: "webhook_persistence_failed" }, 500);
  return jsonResponse({ received: true });
});
