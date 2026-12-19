# MinhaVitrine — MVP SaaS de perfumaria

Next.js App Router + Supabase. Vitrine independente por loja, biblioteca compartilhada, variantes somente por volume, preço sugerido, preço próprio ou sob consulta, estoque opcional e pedidos WhatsApp.

## Instalação
1. Crie um **novo projeto Supabase** (não utilize o banco do FUTSITE). Execute `supabase/schema.sql` no SQL Editor (já inclui a migração de pedidos). Se o banco MinhaVitrine já existir, execute apenas `supabase/20261219_pedidos.sql` ou o SQL completo idempotente. Faça backup antes.
2. Configure o ADMIN conforme a seção abaixo. Crie usuários de lojistas em Authentication > Users com e-mail e senha.
3. Copie `.env.example` para `.env.local`, informe SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY. Nunca exponha a service role. Node.js 20+; `npm install`, `npm run dev`. Para Vercel, configure as mesmas variáveis no projeto. Este ZIP tem o projeto na raiz: se substituir o conteúdo da pasta antiga `minhavitrine/`, mantenha o Root Directory existente; se subir os arquivos na raiz do repositório, ajuste Root Directory para a raiz.
4. Entre em `/admin` e abra Gerenciar lojas. Crie a loja usando o UUID do usuário lojista encontrado em Authentication > Users. O lojista entra em `/painel`; a loja fica em `/<slug>`. `/demo` exibe a estrutura sem produtos e sem pedidos reais.

## Acesso ADMIN por usuário (V3)
1. Em Supabase > Authentication > Users, crie uma conta com um e-mail seu, senha forte e Auto Confirm User. Se já existe uma conta administrativa, reutilize-a. Não publique a senha em SQL, GitHub ou variáveis de ambiente.
2. Execute `supabase/20261219_admin.sql`, substituindo o e-mail indicado pelo e-mail exato da conta. Isso concede apenas a essa conta o papel ADMIN. Não altera os dados das lojas.
3. Configure na Vercel (ou `.env.local`) `ADMIN_LOGIN_EMAIL` com o mesmo e-mail e `ADMIN_LOGIN_USERNAME=MINHAVITRINE`. As duas variáveis são exclusivamente do servidor. Faça novo deploy.
4. Acesse `/admin` com o usuário MINHAVITRINE e a senha cadastrada no Supabase. O e-mail não é solicitado nesse formulário. A autenticação real e os limites de tentativas do Auth continuam a cargo do Supabase; configure também proteção antiabuso no endpoint antes da produção. O login normal dos lojistas em `/painel` continua por e-mail.
5. Para trocar a senha, use as ferramentas de gerenciamento de usuários do Supabase Auth. Use uma senha inédita, especialmente se a senha anterior foi compartilhada. Não é preciso alterar o código.

## Biblioteca e importação
O script `scripts/import_kassio.py` tenta consultar o catálogo público VTEX e links de produtos, **não foi validado ao vivo** neste ambiente. Solicite autorização comercial para imagens e informações, ou export oficial. Não contorna bloqueios. Não acompanha dados de produtos já extraídos, nem garante cobertura total; testa a paginação e os SKUs antes de importar em massa. Usa URLs de imagens autorizadas, não cópias locais. Produz descrições factuais simples em vez de copiar textos promocionais. A variante é o volume informado; concentrações diferentes permanecem produtos separados. Preços são ofertas disponíveis na fonte na data da coleta; nenhum preço de loja é sobrescrito.

```
pip install requests
python scripts/import_kassio.py --authorized --pages 2
```
Revise `data/kassio.json` (volumes, preços, fotos, descrições). Configure SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY como variáveis de ambiente do terminal e execute:
```
python scripts/import_kassio.py --authorized --from-json data/kassio.json --publish
```
Aumente páginas gradualmente; endpoints VTEX podem limitar o alcance, requerer export oficial ou mudança no adaptador. Para importar página específica, `--start-page 5 --pages 1` refere-se aos lotes da API, não necessariamente à mesma paginação visual da loja. A atualização é por source_key e volume. Repetições em catálogos com IDs distintos precisam de revisão manual.

## Loja e estoque
O painel permite selecionar marca ou volumes individualmente, aplicar preço sugerido, próprio ou sem preço, e marcar **Informar quantidade disponível**. Sem marcação, `stock=NULL` (sem controle); zero significa esgotado. O estoque é exibido na vitrine apenas quando informado. O carrinho valida quantidades ao gerar pedidos. Nesta versão pedidos são solicitações e não reservam nem dão baixa automática: lojista ajusta o estoque manualmente, inclusive após confirmação. Não é checkout de pagamento.

## Planos e central de pedidos
- Essencial (R$ 19,90/mês): grava a solicitação e prepara mensagem convencional para o comprador enviar à loja. Não usa Meta API.
- Profissional (R$ 29,90/mês): checkout registra pedido, mostra link de acompanhamento; lojista aceita pelo painel. Não há franquia mensal. O ADMIN define o plano em Gerenciar lojas; lojas existentes iniciam no Essencial por segurança, altere manualmente as que contratam o Profissional. Não existe cobrança automática de assinatura.
- Central Profissional: lista paginada, busca na página, filtro de status, atualização periódica, histórico, PDF privado, contato do comprador. PDF gerado localmente sem IA/API paga. A página pública usa token aleatório de 256 bits e não exibe nome/telefone ou PDF. Quem possui o link consegue consultar itens e status; não compartilhe publicamente. O token não é o código curto do pedido.
- Fluxo: recebido → aceito → aguardando pagamento (opcional) → em preparo → saiu para entrega (opcional) → concluído; cancelamento antes da conclusão. Pedidos anteriores preservados; histórico anterior à migração não foi reconstruído. Pedidos convencionais antigos não disparam mensagens automáticas.

## WhatsApp Business (Meta Cloud API)
1. Use um número central autorizado. No Gerenciador do WhatsApp, crie um modelo de **utilidade** em português do Brasil (`pt_BR`), sugerido `pedido_aceito`. Corpo com exatamente três variáveis, nesta ordem: `Olá, {{1}}! Seu pedido #{{2}} foi aceito pela loja {{3}}. Acompanhe os detalhes e o andamento pelo botão abaixo.` Use exemplos fictícios. Adicione botão de URL dinâmica (índice 0) `Acompanhar pedido` apontando para `https://SEU-DOMINIO/pedido/{{1}}` (variável do botão: token de acompanhamento). Use o mesmo domínio de APP_BASE_URL. Aguarde aprovação da Meta.
2. Configure WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_VERSION (versão suportada), WHATSAPP_TEMPLATE_ACCEPTED (nome exato aprovado), APP_BASE_URL (HTTPS) na Vercel. Não envie token ao navegador. As antigas variáveis WHATSAPP_TEMPLATE_STORE/CUSTOMER não são usadas.
3. Teste em loja Profissional: checkout com consentimento, aceite uma vez no painel e verifique a mensagem e o botão. Sem consentimento, sem configuração ou se a Meta rejeitar, o pedido continua aceito e o link está no painel; o lojista pode enviá-lo manualmente. O comprador também recebe o link na tela de checkout, mesmo sem consentimento.
4. O envio só ocorre no primeiro aceite de um pedido Profissional com consentimento. Uma reserva de envio no banco evita duplicidade por cliques concorrentes. Não existe disparo para o vendedor, PDF via WhatsApp ou mensagem paga em cada atualização. Não há reenvio automático: falhas/estado incerto devem ser verificados manualmente para evitar cobrança e mensagens duplicadas. `aceito_api` significa aceito pela Meta, não entregue (sem webhook nesta versão). Em falha de rede ou encerramento durante envio, o estado pode ficar incerto/processando; confira a Meta e compartilhe o link manualmente.
5. Custos variáveis por mensagem entregue e classificação aprovada. Antes de produção, teste com credenciais reais, configure controle antiabuso/rate limit (sem franquia mensal comercial), monitoramento, política de privacidade e consentimento. A página de acompanhamento é acessível por link secreto; não inclua esse link em analytics públicos.

## Assistente de IA
Configure OPENAI_API_KEY e OPENAI_MODEL (modelo compatível com JSON em Chat Completions). Apenas admin, loja selecionada. Comandos para cores, anúncios, URLs de logo/banners, categorias e adicionar marcas por preço. A IA gera prévia; só aplica após confirmação, com validação de campos e registro de auditoria. Não gera imagens, não roda SQL arbitrário, não controla estoque por IA nesta versão. Custos de API separados.

## Limitações e próximos passos
MVP inicial, não auditado para produção. Sem cobrança automática de assinatura, editor visual de seções e seis imagens padrão definitivas, upload direto de arquivos (imagens por URL HTTPS), pagamentos, painel de marketing, webhook de entrega, reserva de estoque ou teste de integração com credenciais reais. O SQL ativa RLS sem políticas públicas; backend autenticado usa service role, valida a loja do usuário. Configure backups, testes de segurança, rate limit e monitoramento antes de comercializar. Não há dados reais no banco até executar importação autorizada.
