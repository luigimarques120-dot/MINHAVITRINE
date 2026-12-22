-- KatalogoFacil: reparo idempotente do controle de uploads de lojistas.
-- Nao exclui lojas, produtos, logos ou pedidos. Mantem 30 uploads por 10 minutos.
begin;
create table if not exists public.mv_upload_events (
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create index if not exists mv_upload_events_user_date on public.mv_upload_events(user_id,created_at);
alter table public.mv_upload_events enable row level security;
revoke all on table public.mv_upload_events from public, anon, authenticated;
grant select, insert, delete on table public.mv_upload_events to service_role;
create or replace function public.mv_upload_allow(p_user uuid) returns boolean
language plpgsql security invoker set search_path=public as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,18));
 delete from public.mv_upload_events where user_id=p_user and created_at<now()-interval '10 minutes';
 if (select count(*) from public.mv_upload_events where user_id=p_user)>=30 then return false; end if;
 insert into public.mv_upload_events(user_id) values(p_user);
 return true;
end $$;
revoke all on function public.mv_upload_allow(uuid) from public, anon, authenticated;
grant execute on function public.mv_upload_allow(uuid) to service_role;
notify pgrst, 'reload schema';
commit;
