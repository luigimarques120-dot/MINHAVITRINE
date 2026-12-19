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


-- Migração MinhaVitrine: execute após schema.sql (somente no banco MinhaVitrine).
begin;
set local search_path = public, extensions; 
alter table public.stores add column if not exists plan text not null default 'essencial' check (plan in ('essencial','profissional'));
alter table public.orders add column if not exists mode text not null default 'essencial' check (mode in ('essencial','profissional'));
alter table public.orders add column if not exists tracking_token text not null default encode(gen_random_bytes(32),'hex');
alter table public.orders add column if not exists updated_at timestamptz not null default now();
alter table public.orders add column if not exists accepted_at timestamptz;
alter table public.orders add column if not exists status_history jsonb not null default '[]'::jsonb;
alter table public.orders add column if not exists confirmation_state text not null default 'pendente' check (confirmation_state in ('pendente','processando','aceito_api','falhou','incerto','sem_consentimento','nao_configurado'));
alter table public.orders add column if not exists confirmation_message_id text;
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check check (status in ('recebido','confirmado','aguardando_pagamento','em_preparo','saiu_entrega','entregue','cancelado'));
create unique index if not exists orders_tracking_token_unique on public.orders(tracking_token);
create index if not exists orders_store_status_date on public.orders(store_id,status,created_at desc);
-- URLs reservadas para a página de acompanhamento.
-- Se já existir loja chamada pedido, renomeie-a antes de publicar a atualização.
create or replace function public.mv_order_history() returns trigger language plpgsql set search_path=public as $$
begin
 if TG_OP='INSERT' then
   new.status_history=jsonb_build_array(jsonb_build_object('status',new.status,'at',new.created_at));
 elsif old.status is distinct from new.status then
   new.status_history=coalesce(old.status_history,'[]'::jsonb)||jsonb_build_array(jsonb_build_object('status',new.status,'at',now()));
 end if;
 new.updated_at=now(); return new;
end $$;
drop trigger if exists mv_order_history on public.orders;
create trigger mv_order_history before insert or update on public.orders for each row execute function public.mv_order_history();
-- Aceite e reserva de envio na mesma transação: não duplica em cliques concorrentes.
create or replace function public.mv_update_order(p_store uuid,p_order uuid,p_status text,p_ready boolean) returns jsonb language plpgsql security invoker set search_path=public as $$
declare o public.orders%rowtype; claim boolean:=false; s public.stores%rowtype;
begin
 select * into s from public.stores where id=p_store;
 if not found or not s.active or s.plan<>'profissional' then raise exception 'Plano indisponível'; end if;
 select * into o from public.orders where id=p_order and store_id=p_store for update;
 if not found then raise exception 'Pedido inexistente'; end if;
 if p_status=o.status then return jsonb_build_object('order',to_jsonb(o),'send',false); end if;
 if not ((o.status='recebido' and p_status in ('confirmado','cancelado')) or (o.status='confirmado' and p_status in ('aguardando_pagamento','em_preparo','cancelado')) or (o.status='aguardando_pagamento' and p_status in ('em_preparo','cancelado')) or (o.status='em_preparo' and p_status in ('saiu_entrega','entregue','cancelado')) or (o.status='saiu_entrega' and p_status in ('entregue','cancelado'))) then raise exception 'Transição inválida'; end if;
 if p_status='confirmado' and o.mode='profissional' and o.confirmation_state='pendente' then
   claim:=o.consent and p_ready;
   o.confirmation_state:=case when not o.consent then 'sem_consentimento' when not p_ready then 'nao_configurado' else 'processando' end;
 end if;
 update public.orders set status=p_status,confirmation_state=o.confirmation_state,accepted_at=case when p_status='confirmado' then coalesce(accepted_at,now()) else accepted_at end where id=o.id returning * into o;
 return jsonb_build_object('order',to_jsonb(o),'send',claim);
end $$;
revoke all on function public.mv_update_order(uuid,uuid,text,boolean) from public,anon,authenticated;
grant execute on function public.mv_update_order(uuid,uuid,text,boolean) to service_role;
-- Sem acesso direto à tabela por clientes; o backend valida proprietário/plano.
alter table public.orders enable row level security;
commit;
