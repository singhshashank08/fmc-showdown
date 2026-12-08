begin;

create table if not exists public.fmc_rooms (
  code text primary key check (code ~ '^[0-9A-F]{12}$'),
  host_hash text not null check (host_hash ~ '^[0-9a-f]{64}$'),
  offer jsonb not null,
  answer jsonb,
  expires_at timestamptz not null
);
create index if not exists fmc_rooms_expires_idx on public.fmc_rooms(expires_at);
alter table public.fmc_rooms enable row level security;
revoke all on table public.fmc_rooms from public, anon, authenticated;
grant select, insert, update, delete on table public.fmc_rooms to service_role;

commit;
