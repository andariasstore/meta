import { jsonResponse } from "../_shared/meta.ts";

const VERSION = Deno.env.get("META_GRAPH_VERSION") ?? "v27.0";
Deno.serve(async (request: Request) => {
  if (request.method !== "GET") return jsonResponse({ error: "method_not_allowed" }, 405);
  const token = Deno.env.get("META_INSTAGRAM_ACCESS_TOKEN");
  if (!token) return jsonResponse({ error: "META_INSTAGRAM_ACCESS_TOKEN secret is not configured" }, 500);
  const url = new URL(request.url);
  const userId = url.searchParams.get("ig_user_id");
  if (!userId) return jsonResponse({ error: "ig_user_id_required" }, 400);
  const resource = url.searchParams.get("resource") ?? "account";
  if (resource !== "account" && resource !== "media") return jsonResponse({ error: "unsupported_resource" }, 400);
  const fields = resource === "account" ? "id,username,account_type,media_count" : "id,caption,media_type,media_url,permalink,timestamp";
  const path = resource === "account" ? encodeURIComponent(userId) : `${encodeURIComponent(userId)}/media`;
  const graphUrl = new URL(`https://graph.instagram.com/${VERSION}/${path}`);
  graphUrl.searchParams.set("fields", fields);
  graphUrl.searchParams.set("access_token", token);
  const response = await fetch(graphUrl);
  const payload = await response.json().catch(() => ({}));
  return jsonResponse(payload, response.status);
});
