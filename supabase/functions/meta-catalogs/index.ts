import { graphRequest, isResponse, jsonResponse } from "../_shared/meta.ts";
Deno.serve(async (request: Request) => {
  try {
    if (request.method === "GET") {
      const businessId = new URL(request.url).searchParams.get("business_id");
      if (!businessId) return jsonResponse({ error: "business_id_required" }, 400);
      const result = await graphRequest(`${encodeURIComponent(businessId)}/owned_product_catalogs`, "GET", { fields: "id,name,vertical,product_count,feed_count" });
      return isResponse(result) ? result : jsonResponse(result);
    }
    if (request.method === "POST") {
      const input = await request.json();
      if (typeof input.business_id !== "string" || !input.business_id.trim() || typeof input.name !== "string" || !input.name.trim())
        return jsonResponse({ error: "business_id_and_name_required" }, 400);
      const result = await graphRequest(`${encodeURIComponent(input.business_id)}/product_catalogs`, "POST", { name: input.name.trim() });
      return isResponse(result) ? result : jsonResponse(result, 201);
    }
    return jsonResponse({ error: "method_not_allowed" }, 405);
  } catch (error) { return jsonResponse({ error: error instanceof Error ? error.message : "internal_error" }, 500); }
});
