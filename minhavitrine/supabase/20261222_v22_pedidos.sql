-- V22: execute antes do deploy. Não altera pedidos, preços, planos ou vencimentos.
begin;
create or replace function public.mv_update_order(p_store uuid,p_order uuid,p_status text,p_ready boolean) returns jsonb language plpgsql security invoker set search_path=public as $$
declare o public.orders%rowtype; claim boolean:=false; s public.stores%rowtype;
begin
 select * into s from public.stores where id=p_store;
 if not found or not s.active or (s.expires_at is not null and s.expires_at<=now()) then raise exception 'Plano indisponível'; end if;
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
commit;
