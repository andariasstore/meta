# Implementation Progress

Last updated: 2026-12-08 (execution 2)

## Repository baseline

- Target: `andariasstore/meta`
- Branch: `main`
- Existing repository files: `README.md`, `PROGRESS.md`
- No Supabase project linkage/configuration or credentials have been supplied in this repository.
- No runtime code, migrations, or Edge Functions are present in the recorded baseline.

## Module status

| Order | Module | Status | Notes |
|---|---|---|---|
| 1 | Meta Commerce API | Blocked on documented endpoint contract | Official onboarding identifies onsite Commerce Account permissions, but the references inspected do not establish the concrete Commerce Account object/edge operations and request/response contracts needed to implement safely. |
| 2 | Meta Catalog API | Not started | Official Product Catalog and Product Item API contracts identified; proceed after Commerce API contract is resolved. |
| 3 | Instagram API | Not started | |
| 4 | WhatsApp Business API | Not started | |
| 5 | Meta Conversions API | Not started | |

## Official documentation verified this execution

- MBE Commerce onboarding: https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started/commerce-onboarding/
- Graph API reference (current surfaced version v27.0): https://developers.facebook.com/docs/graph-api/reference
- Business system-user permissions and token setup: https://developers.facebook.com/docs/business-management-apis/system-users/install-apps-and-generate-tokens/
- Business Commerce Merchant Settings: https://developers.facebook.com/docs/graph-api/reference/business/commerce_merchant_settings/
- Page Commerce Orders: https://developers.facebook.com/docs/graph-api/reference/page/commerce_orders/
- Product Catalog: https://developers.facebook.com/docs/marketing-api/reference/product-catalog/
- Product Item: https://developers.facebook.com/docs/marketing-api/reference/product-item/
- Business Owned Product Catalogs: https://developers.facebook.com/docs/graph-api/reference/business/owned_product_catalogs/
- Catalog Webhooks: https://developers.facebook.com/docs/graph-api/webhooks/reference/catalog/

## Commerce API findings and implementation boundary

- MBE onboarding lists `commerce_manage_accounts` or read-only `commerce_account_read_settings` for onsite Commerce Account management.
- It lists `commerce_account_manage_orders` or read-only `commerce_account_read_orders` for listing, viewing, or updating orders through a Commerce Account.
- These permissions are not universal; they are tied to the described onsite commerce flow and App Review.
- `commerce_account_read_reports` is for finance reporting and is outside the requested core scope unless the documented core flow explicitly requires it.
- The Business Commerce Merchant Settings node currently states that read/create/update/delete are unavailable on that endpoint.
- The Page Commerce Orders edge currently states that read/create/update/delete are unavailable. It must not be used as a substitute for Commerce Account order operations.
- System-user token documentation lists `commerce_account_manage_orders` and `commerce_account_read_orders`, but a supported permission list alone does not define an endpoint contract.
- Therefore no Commerce runtime code, schema, callback, or webhook was added: doing so without the actual Commerce Account endpoint definitions would require guessing.

## Catalog API contracts identified for the next module

- List business-owned catalogs: `GET /{business_id}/owned_product_catalogs`.
- Create a catalog: `POST /{business_id}/product_catalogs` with documented `name`.
- Product Catalog supports node read/update and delete; deletion is a destructive operation and should only be exposed if it is part of the required core use case.
- Product item creation is documented on `POST /{product_catalog_id}/products`; its field contract is defined by the Product Item reference.
- Catalog permissions include `catalog_management`; actual access also depends on the applicable Marketing API access level and catalog terms.
- The FBE catalog guide describes push inventory via Batch API or one-time feed upload for its specific integration. FBE identifies this catalog integration as optional generally, so it is not assumed to be mandatory for every Meta backend flow.
- Do not implement optional FBE feed upload, vehicle inventory, ads association, or catalog deletion unless required by the chosen core use case.

## Next execution

1. Continue resolving Commerce Account object/edge references from official Meta documentation; do not substitute Page Commerce Orders.
2. If Meta's current public documentation still does not expose a supported Commerce Account contract, preserve the blocker explicitly rather than invent endpoints.
3. Once the Commerce scope is resolved or formally determined unavailable, proceed to Catalog API using the documented Product Catalog and Product Item contracts.

## Work performed this execution

- Re-read `README.md` and `PROGRESS.md` from branch `main`.
- Reviewed current official Meta Commerce onboarding, system-user permission, Business Commerce Merchant Settings, Page Commerce Orders, Product Catalog, Product Item, Business Owned Product Catalogs, and Catalog webhook references.
- Updated this progress record with the verified endpoint findings and the precise Commerce implementation blocker.
- No tests, audits, or additional validation commands were run.
