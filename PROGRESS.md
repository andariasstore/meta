# Implementation Progress

Last updated: 2026-12-10 (execution 3)

## Repository
- Target: `andariasstore/meta`
- Branch: `main`
- All changes in this run are committed. No Supabase project linkage or project credentials have been supplied; deployment and Meta Dashboard subscriptions remain operator tasks.

## Module status

| Order | Module | Status | Notes |
|---|---|---|---|
| 1 | Meta Commerce API | Blocked | Official Commerce Account order CRUD contract not sufficiently established; no guessed routes added. |
| 2 | Meta Catalog API | Core code committed | Catalog listing/creation, product creation, webhook verification and event persistence. |
| 3 | Instagram API | Initial core code committed | Instagram Login account/media reads and signed webhook receiver with event persistence. |
| 4 | WhatsApp Business API | Core code committed | Cloud API message send endpoint and signed webhook receiver with event persistence. |
| 5 | Meta Conversions API | Core event sender committed | Sends website/app/server event batches to the Pixel/Dataset Events endpoint; no local event table is required for this direct-send core integration. |

## Meta Conversions API

- `POST /functions/v1/meta-conversions-events` sends a Conversions API batch to `POST /{PIXEL_ID}/events` on the versioned Graph API host.
- Request body accepts `pixel_id`, non-empty `data` array of Meta server event objects, and optional `test_event_code`.
- The function uses the manually managed `META_ACCESS_TOKEN` secret and forwards Meta's HTTP status and JSON response.
- JWT verification is enabled; callers must authenticate through Supabase.
- Event parameter requirements depend on the declared `action_source`. For website events Meta documents `client_user_agent`, `action_source`, and `event_source_url`; non-web events require `action_source`. The function passes event objects through without fabricating fields.
- No database table or migration is introduced for this direct-send endpoint.
- Official references:
  - https://developers.facebook.com/docs/marketing-api/conversions-api/
  - https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/v25.0/
  - https://supabase.com/docs/guides/functions/secrets

## Instagram API

- `GET /functions/v1/meta-instagram?ig_user_id={ig_user_id}` reads account fields `id,username,account_type,media_count` using `graph.instagram.com`.
- `GET /functions/v1/meta-instagram?ig_user_id={ig_user_id}&resource=media` reads the account media edge.
- `GET /functions/v1/meta-instagram-webhook` handles subscription challenge verification.
- `POST /functions/v1/meta-instagram-webhook` verifies `X-Hub-Signature-256` against the raw body and persists the original notification payload.
- Migration: `20261209100000_meta_instagram.sql`; table: `meta_instagram_webhook_events`.
- Required secret: `META_INSTAGRAM_ACCESS_TOKEN`. Existing `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`, and Supabase server credentials are also used for webhook verification/persistence.

## Meta Catalog API

- `GET /functions/v1/meta-catalogs?business_id={business_id}` calls `GET /{business_id}/owned_product_catalogs`.
- `POST /functions/v1/meta-catalogs` calls `POST /{business_id}/product_catalogs` with `name`.
- `POST /functions/v1/meta-catalog-products` calls `POST /{product_catalog_id}/products`.
- Catalog webhook verifies subscription challenge and `X-Hub-Signature-256`, then stores notifications.
- Migration: `20261208090000_meta_catalog.sql`; table: `meta_catalog_webhook_events`.

## WhatsApp Business API

- `POST /functions/v1/meta-whatsapp-messages` forwards a WhatsApp Cloud API message object to `POST /{PHONE_NUMBER_ID}/messages`, using bearer-token authentication.
- `GET /functions/v1/meta-whatsapp-webhook` handles subscription challenge verification.
- `POST /functions/v1/meta-whatsapp-webhook` verifies `X-Hub-Signature-256` and persists the original notification payload.
- Migration: `20261209090000_meta_whatsapp.sql`; table: `meta_whatsapp_webhook_events`.
- Required additional secret: `META_WHATSAPP_PHONE_NUMBER_ID`.

## Shared secrets and configuration

- `META_ACCESS_TOKEN`: manually maintained Graph API token for Catalog, WhatsApp, and Conversions API.
- `META_INSTAGRAM_ACCESS_TOKEN`: manually maintained Instagram Login token.
- `META_APP_SECRET`: webhook signature verification.
- `META_WEBHOOK_VERIFY_TOKEN`: operator-defined subscription verification token.
- `META_GRAPH_VERSION`: Graph API version override; shared helper default is `v27.0`.
- `META_WHATSAPP_PHONE_NUMBER_ID`: WhatsApp Cloud API sender phone-number ID.
- Supabase server credentials are supplied by the Edge Functions environment; no credential values are committed.
- Secrets guidance: https://supabase.com/docs/guides/functions/secrets

## Commerce blocker

- Current official references reviewed do not establish a complete Commerce Account order CRUD request/response contract suitable for a safe implementation.
- Permission names alone are insufficient to infer endpoint paths or payloads. Keep blocked until official endpoint documentation supports implementation.

## Work performed this execution

- Resumed from the committed repository progress on `main`.
- Reviewed official Meta Conversions API parameter documentation and Supabase Edge Function secrets guidance.
- Added the authenticated `meta-conversions-events` Edge Function, forwarding event batches to the official Pixel/Dataset `/{pixel_id}/events` endpoint.
- Enabled JWT verification for the new function.
- No tests, audits, builds, or additional validation were run, as explicitly prohibited.
- No Supabase deployment, secret configuration, or Meta Dashboard setup was performed.
