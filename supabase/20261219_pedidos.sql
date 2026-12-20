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
