-- MinhaVitrine V4: assistente do lojista. Execute no Supabase do MinhaVitrine.
begin;
create table if not exists public.merchant_ai_previews (
 id uuid primary key default gen_random_uuid(),
 store_id uuid not null references public.stores(id) on delete cascade,
 actor_id uuid not null references auth.users(id) on delete cascade,
 changes jsonb not null check(jsonb_typeof(changes)='array' and jsonb_array_length(changes) between 1 and 500),
 created_at timestamptz not null default now(), applied_at timestamptz
);
create index if not exists merchant_ai_store_date on public.merchant_ai_previews(store_id,created_at desc);
alter table public.merchant_ai_previews enable row level security;
revoke all on public.merchant_ai_previews from anon,authenticated;
grant select,insert,update,delete on public.merchant_ai_previews to service_role;
-- Short burst protection for paid model requests; no monthly quota.
create table if not exists public.merchant_ai_rate (
 actor_id uuid primary key references auth.users(id) on delete cascade,
 window_start timestamptz not null default now(), hits integer not null default 0
);
alter table public.merchant_ai_rate enable row level security;
revoke all on public.merchant_ai_rate from anon,authenticated;
grant select,insert,update,delete on public.merchant_ai_rate to service_role;
create or replace function public.mv_reserve_ai_request(p_actor uuid) returns boolean
language plpgsql security invoker set search_path=public as $$
declare r public.merchant_ai_rate%rowtype;
begin
 insert into public.merchant_ai_rate(actor_id) values(p_actor) on conflict do nothing;
 select * into r from public.merchant_ai_rate where actor_id=p_actor for update;
 if r.window_start < now()-interval '1 minute' then
  update public.merchant_ai_rate set window_start=now(),hits=1 where actor_id=p_actor;return true;
 end if;
 if r.hits>=8 then return false; end if;
 update public.merchant_ai_rate set hits=hits+1 where actor_id=p_actor;return true;
end $$;
revoke all on function public.mv_reserve_ai_request(uuid) from public,anon,authenticated;
grant execute on function public.mv_reserve_ai_request(uuid) to service_role;
-- Atomic, store-scoped, single-use confirmation. Reject stale previews instead of overwriting edits.
create or replace function public.mv_apply_merchant_ai(p_preview uuid,p_actor uuid,p_store uuid)
returns jsonb language plpgsql security invoker set search_path=public as $$
declare r public.merchant_ai_previews%rowtype; s public.stores%rowtype; l public.listings%rowtype;
 op jsonb; v uuid; before_state jsonb; after_state jsonb; actual jsonb; affected integer; n integer:=0;
begin
 select * into s from public.stores where id=p_store for update;
 if not found or not s.active or (s.owner_id is distinct from p_actor and not exists(select 1 from public.admins where user_id=p_actor)) then
  return jsonb_build_object('error','Loja não autorizada ou desativada.');
 end if;
 select * into r from public.merchant_ai_previews where id=p_preview and actor_id=p_actor and store_id=p_store for update;
 if not found or r.applied_at is not null or r.created_at < now()-interval '30 minutes' then
  return jsonb_build_object('error','Prévia expirada, inválida ou já aplicada. Gere uma nova.');
 end if;
 -- Validate the whole batch before changing anything; exceptions roll back the transaction.
 for op in select value from jsonb_array_elements(r.changes) order by value->>'variant_id' loop
  v := (op->>'variant_id')::uuid;
  if not exists(select 1 from public.variants a join public.products p on p.id=a.product_id where a.id=v and p.active) then
   return jsonb_build_object('error','Um perfume deixou de estar disponível. Gere uma nova prévia.');
  end if;
  select * into l from public.listings where store_id=p_store and variant_id=v for update;
  actual := case when found then jsonb_build_object('price',l.price,'stock',l.stock,'active',l.active) else 'null'::jsonb end;
  if actual is distinct from (op->'before') then
   return jsonb_build_object('error','A vitrine mudou desde a prévia. Gere uma nova para evitar sobrescrever alterações.');
  end if;
 end loop;
 for op in select value from jsonb_array_elements(r.changes) order by value->>'variant_id' loop
  v := (op->>'variant_id')::uuid; before_state:=op->'before'; after_state:=op->'after';
  if before_state='null'::jsonb then
   insert into public.listings(store_id,variant_id,price,stock,active) values(p_store,v,(after_state->>'price')::numeric,(after_state->>'stock')::integer,(after_state->>'active')::boolean)
   on conflict(store_id,variant_id) do nothing;
   get diagnostics affected=row_count;
   if affected<>1 then raise exception 'Produto alterado durante a confirmação. Gere nova prévia.'; end if;
  else
   update public.listings set price=(after_state->>'price')::numeric,stock=(after_state->>'stock')::integer,active=(after_state->>'active')::boolean where store_id=p_store and variant_id=v;
   if not found then raise exception 'Produto alterado durante a confirmação.'; end if;
  end if;
  n:=n+1;
 end loop;
 update public.merchant_ai_previews set applied_at=now() where id=p_preview;
 return jsonb_build_object('count',n,'message',format('%s volume(s) atualizado(s).',n));
end $$;
revoke all on function public.mv_apply_merchant_ai(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.mv_apply_merchant_ai(uuid,uuid,uuid) to service_role;
commit;
