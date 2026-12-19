-- Execute em um NOVO projeto Supabase. Não altera o projeto FUTSITE.
create extension if not exists pgcrypto;
create table if not exists public.stores (
 id uuid primary key default gen_random_uuid(), slug text unique not null check(slug ~ '^[a-z0-9][a-z0-9-]{1,60}$' and slug not in ('admin','painel','api','demo')), name text not null,
 owner_id uuid references auth.users(id), active boolean not null default true,
 settings jsonb not null default '{"color":"#947348","background":"#ffffff","logo":"","whatsapp":"","announcements":[],"banners":[{"image":"","title":""},{"image":"","title":""},{"image":"","title":""}],"categories":[{"name":"Masculino","image":""},{"name":"Feminino","image":""},{"name":"Unissex","image":""}],"notify_api":false}'::jsonb,
 created_at timestamptz default now()
);
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), source_key text unique not null, source_url text, name text not null, brand text not null, gender text not null default 'Unissex', concentration text, description text not null default '', images text[] not null default '{}', active boolean not null default true, updated_at timestamptz default now()
);
create table if not exists public.variants (
 id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id), volume_ml numeric not null check(volume_ml > 0), source_sku text, suggested_price numeric(12,2) check(suggested_price>=0), price_checked_at timestamptz, images text[] not null default '{}', unique(product_id,volume_ml)
);
create table if not exists public.listings (
 store_id uuid references public.stores(id) on delete cascade, variant_id uuid references public.variants(id), price numeric(12,2) check(price>=0), stock integer check(stock>=0), active boolean not null default true, primary key(store_id,variant_id)
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id), customer text not null, phone text not null, items jsonb not null, total numeric(12,2), status text not null default 'recebido' check(status in ('recebido','confirmado','cancelado','entregue')), consent boolean not null default false, notifications jsonb not null default '{}', created_at timestamptz default now()
);
create table if not exists public.ai_audit (id uuid primary key default gen_random_uuid(), store_id uuid references public.stores(id), admin_id uuid references auth.users(id), plan jsonb not null, created_at timestamptz default now());
create table if not exists public.ai_previews (id uuid primary key default gen_random_uuid(), store_id uuid not null references public.stores(id), admin_id uuid not null references auth.users(id), plan jsonb not null, created_at timestamptz default now(), applied boolean not null default false);
create index if not exists products_brand on public.products(brand);
create index if not exists variants_product on public.variants(product_id);
create index if not exists orders_store_date on public.orders(store_id,created_at desc);
-- Todo acesso ao banco passa pelo backend autenticado. Service role nunca no navegador.
alter table public.stores enable row level security;
alter table public.admins enable row level security;
alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.listings enable row level security;
alter table public.orders enable row level security;
alter table public.ai_audit enable row level security;
alter table public.ai_previews enable row level security;
-- Aplica somente uma prévia válida, em uma transação; mantém preços existentes ao adicionar.
create or replace function public.apply_ai_preview(p_preview uuid,p_admin uuid) returns void language plpgsql security invoker set search_path=public as $$
declare r public.ai_previews%rowtype; op jsonb; v_id uuid; v_price numeric; begin
 if not exists(select 1 from public.admins where user_id=p_admin) then raise exception 'Sem permissão'; end if;
 select * into r from public.ai_previews where id=p_preview and admin_id=p_admin and not applied and created_at>now()-interval '30 minutes' for update;
 if not found then raise exception 'Prévia expirada ou já aplicada'; end if;
 update public.stores set settings=settings || coalesce(r.plan->'settings','{}'::jsonb) where id=r.store_id;
 for op in select * from jsonb_array_elements(coalesce(r.plan->'products','[]'::jsonb)) loop
  v_id := (op->>'variant_id')::uuid; v_price := (op->>'price')::numeric;
  insert into public.listings(store_id,variant_id,price,active) values(r.store_id,v_id,v_price,true)
  on conflict(store_id,variant_id) do update set active=true,price=coalesce(excluded.price,listings.price);
 end loop;
 insert into public.ai_audit(store_id,admin_id,plan) values(r.store_id,p_admin,r.plan);
 update public.ai_previews set applied=true where id=r.id;
end $$;
revoke all on function public.apply_ai_preview(uuid,uuid) from public,anon,authenticated;
grant execute on function public.apply_ai_preview(uuid,uuid) to service_role;
-- Após criar o seu usuário em Authentication > Users, execute:
-- insert into public.admins(user_id) select id from auth.users where email='SEU_EMAIL';
