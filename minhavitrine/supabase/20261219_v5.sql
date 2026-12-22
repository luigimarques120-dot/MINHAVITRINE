-- MinhaVitrine V5: execute após V4. Não exclui lojas nem produtos.
begin;
alter table public.stores add column if not exists expires_at timestamptz;
alter table public.products add column if not exists category_ids text[] not null default '{}';
create table if not exists public.mv_upload_events(user_id uuid not null references auth.users(id) on delete cascade,created_at timestamptz not null default now());
create index if not exists mv_upload_events_user_date on public.mv_upload_events(user_id,created_at);
alter table public.mv_upload_events enable row level security;
revoke all on table public.mv_upload_events from public, anon, authenticated;
grant select, insert, delete on table public.mv_upload_events to service_role;
create or replace function public.mv_upload_allow(p_user uuid) returns boolean language plpgsql security invoker set search_path=public as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,18));
 delete from public.mv_upload_events where user_id=p_user and created_at<now()-interval '10 minutes';
 if (select count(*) from public.mv_upload_events where user_id=p_user)>=30 then return false;end if;
 insert into public.mv_upload_events(user_id) values(p_user);return true;
end $$;
create or replace function public.mv_renew_store(p_store uuid) returns void language plpgsql security invoker set search_path=public as $$
begin update public.stores set expires_at=greatest(coalesce(expires_at,now()),now())+interval '30 days',active=true where id=p_store;end $$;
create or replace function public.mv_create_library_product(p_product jsonb) returns uuid language plpgsql security invoker set search_path=public as $$
declare pid uuid; v jsonb;
begin
 insert into public.products(source_key,name,brand,gender,description,concentration,images,category_ids)
 values('manual:'||gen_random_uuid()::text,p_product->>'name',p_product->>'brand',p_product->>'gender',coalesce(p_product->>'description',''),p_product->>'concentration',array(select jsonb_array_elements_text(p_product->'images')),array(select jsonb_array_elements_text(p_product->'category_ids'))) returning id into pid;
 for v in select * from jsonb_array_elements(p_product->'variants') loop
 insert into public.variants(product_id,volume_ml,suggested_price) values(pid,(v->>'volume_ml')::numeric,(v->>'suggested_price')::numeric);
 end loop;return pid;
end $$;
revoke all on function public.mv_upload_allow(uuid),public.mv_renew_store(uuid),public.mv_create_library_product(jsonb) from public,anon,authenticated;
grant execute on function public.mv_upload_allow(uuid),public.mv_renew_store(uuid),public.mv_create_library_product(jsonb) to service_role;
commit;
