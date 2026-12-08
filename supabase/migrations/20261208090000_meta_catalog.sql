create table if not exists public.meta_catalog_webhook_events (
  id bigint generated always as identity primary key,
  catalog_id text,
  field text,
  event_payload jsonb not null,
  received_at timestamptz not null default now()
);
create index if not exists meta_catalog_webhook_events_catalog_received_idx
  on public.meta_catalog_webhook_events (catalog_id, received_at desc);
alter table public.meta_catalog_webhook_events enable row level security;
revoke all on public.meta_catalog_webhook_events from anon, authenticated;
