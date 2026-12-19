export const statuses={recebido:'Recebido',confirmado:'Aceito',aguardando_pagamento:'Aguardando pagamento',em_preparo:'Em preparo',saiu_entrega:'Saiu para entrega',entregue:'Concluído',cancelado:'Cancelado'};
export const transitions={recebido:['confirmado','cancelado'],confirmado:['aguardando_pagamento','em_preparo','cancelado'],aguardando_pagamento:['em_preparo','cancelado'],em_preparo:['saiu_entrega','entregue','cancelado'],saiu_entrega:['entregue','cancelado'],entregue:[],cancelado:[]};
export const confirmationLabels={pendente:'Aguardando aceite',processando:'Envio em processamento (não reenviar)',aceito_api:'Aceito pela Meta (entrega não confirmada)',falhou:'API rejeitou o envio',incerto:'Envio incerto — verificar na Meta',sem_consentimento:'Sem autorização do comprador',nao_configurado:'API não configurada'};
export const brl=n=>n==null?'Sob consulta':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const shortId=id=>String(id).slice(0,8).toUpperCase();
export const trackingPath=token=>`/pedido/${token}`;
