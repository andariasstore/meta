create table if not exists public.meta_whatsapp_webhook_events (
  id bigint generated always as identity primary key,
  object_type text,
  event_payload jsonb not null,
  received_at timestamptz not null default now()
);

create index if not exists meta_whatsapp_webhook_events_received_idx
  on public.meta_whatsapp_webhook_events (received_at desc);

alter table public.meta_whatsapp_webhook_events enable row level security;
revoke all on public.meta_whatsapp_webhook_events from anon, authenticated;
