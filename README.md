# Meta Backend

Supabase Edge Functions (TypeScript) and PostgreSQL backend for the Meta integrations in this repository.

## Implementation order

1. Meta Commerce API
2. Meta Catalog API
3. Instagram API
4. WhatsApp Business API
5. Meta Conversions API

## Source of truth

Use the official Meta for Developers documentation and the Supabase documentation. Do not infer unsupported endpoints, permissions, payload fields, or webhook subscriptions.

## Current state

The repository was empty when implementation began. See [PROGRESS.md](./PROGRESS.md) for the persisted execution record.

## Credentials

Sensitive Meta credentials belong in Supabase Secrets. Never commit access tokens, app secrets, verify tokens, or service-role keys.
