export const META_GRAPH_VERSION = Deno.env.get("META_GRAPH_VERSION") ?? "v27.0";

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}
export function requireMetaToken(): string {
  const token = Deno.env.get("META_ACCESS_TOKEN");
  if (!token) throw new Error("META_ACCESS_TOKEN secret is not configured");
  return token;
}
export async function graphRequest(path: string, method: "GET" | "POST", params: Record<string, string>): Promise<unknown> {
  const url = new URL(`https://graph.facebook.com/${META_GRAPH_VERSION}/${path.replace(/^\/+/, "")}`);
  const token = requireMetaToken();
  const headers = new Headers();
  let body: URLSearchParams | undefined;
  if (method === "GET") {
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
    url.searchParams.set("access_token", token);
  } else {
    body = new URLSearchParams({ ...params, access_token: token });
    headers.set("content-type", "application/x-www-form-urlencoded");
  }
  const response = await fetch(url, { method, headers, body });
  const payload = await response.json().catch(() => ({}));
  return response.ok ? payload : jsonResponse({ error: "meta_graph_api_error", status: response.status, details: payload }, response.status);
}
export function isResponse(value: unknown): value is Response { return value instanceof Response; }
