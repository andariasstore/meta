import { jsonResponse } from "../_shared/meta.ts";

const VERSION = Deno.env.get("META_GRAPH_VERSION") ?? "v27.0";

type ConversionsRequest = {
  pixel_id?: string;
  data?: unknown[];
  test_event_code?: string;
};

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, 405);
  }

  let input: ConversionsRequest;
  try {
    input = await request.json();
  } catch {
    return jsonResponse({ error: "invalid_json" }, 400);
  }

  const pixelId = input.pixel_id?.trim();
  if (!pixelId) return jsonResponse({ error: "pixel_id_required" }, 400);
  if (!Array.isArray(input.data) || input.data.length === 0) {
    return jsonResponse({ error: "data_must_be_a_non_empty_array" }, 400);
  }

  const token = Deno.env.get("META_ACCESS_TOKEN");
  if (!token) {
    return jsonResponse({ error: "META_ACCESS_TOKEN secret is not configured" }, 500);
  }

  const endpoint = new URL(
    `https://graph.facebook.com/${VERSION}/${encodeURIComponent(pixelId)}/events`,
  );
  endpoint.searchParams.set("access_token", token);

  const payload: Record<string, unknown> = { data: input.data };
  if (typeof input.test_event_code === "string" && input.test_event_code.length > 0) {
    payload.test_event_code = input.test_event_code;
  }

  const upstream = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await upstream.json().catch(() => ({}));
  return jsonResponse(result, upstream.status);
});
