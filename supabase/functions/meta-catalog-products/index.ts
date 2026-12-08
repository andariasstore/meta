import { graphRequest, isResponse, jsonResponse } from "../_shared/meta.ts";
const REQUIRED = ["retailer_id", "name", "description", "availability", "condition", "price", "currency", "image_url", "url", "brand", "category"];
Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);
  try {
    const input = await request.json();
    if (typeof input.catalog_id !== "string" || !input.catalog_id.trim() || !input.product || typeof input.product !== "object" || Array.isArray(input.product))
      return jsonResponse({ error: "catalog_id_and_product_required" }, 400);
    const product = input.product as Record<string, unknown>;
    const missing = REQUIRED.filter((key) => product[key] === undefined || product[key] === null || product[key] === "");
    if (missing.length) return jsonResponse({ error: "required_product_fields_missing", fields: missing }, 400);
    const params: Record<string, string> = {};
    for (const [key, value] of Object.entries(product)) {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") params[key] = String(value);
      else if (value !== undefined && value !== null) params[key] = JSON.stringify(value);
    }
    const result = await graphRequest(`${encodeURIComponent(input.catalog_id)}/products`, "POST", params);
    return isResponse(result) ? result : jsonResponse(result, 201);
  } catch (error) { return jsonResponse({ error: error instanceof Error ? error.message : "internal_error" }, 500); }
});
