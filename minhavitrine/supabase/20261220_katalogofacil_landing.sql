-- V21: configuração comercial isolada das lojas. Não altera assinaturas nem produtos.
create table if not exists public.kf_landing_settings (
  id integer primary key check (id = 1),
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object')
);
alter table public.kf_landing_settings enable row level security;
revoke all on public.kf_landing_settings from public, anon, authenticated;
grant select, insert, update on public.kf_landing_settings to service_role;
insert into public.kf_landing_settings (id) values (1) on conflict (id) do nothing;
