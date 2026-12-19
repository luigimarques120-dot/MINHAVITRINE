# MinhaVitrine — MVP SaaS de perfumaria

Next.js App Router + Supabase. Vitrine independente por loja, biblioteca compartilhada, variantes somente por volume, preço sugerido, preço próprio ou sob consulta, estoque opcional e pedidos WhatsApp.

## Instalação
1. Crie um **novo projeto Supabase** (não utilize o banco do FUTSITE). Execute `supabase/schema.sql` no SQL Editor.
2. Authentication > Users: crie seu usuário admin e o usuário de cada lojista, com e-mail e senha. No SQL Editor, execute `insert into public.admins(user_id) select id from auth.users where email='SEU_EMAIL';`.
3. Copie `.env.example` para `.env.local`, informe SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY. Nunca exponha a service role. Node.js 20+; `npm install`, `npm run dev`. Para Vercel, configure as mesmas variáveis no projeto.
4. Entre em `/admin` e abra Gerenciar lojas. Crie a loja usando o UUID do usuário lojista encontrado em Authentication > Users. O lojista entra em `/painel`; a loja fica em `/<slug>`. `/demo` exibe a estrutura sem produtos e sem pedidos reais.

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

## WhatsApp
Modo padrão: grava pedido e apresenta botão com mensagem pronta para o WhatsApp da loja. Modo API: configure o número central autorizado, token, phone number ID, versão Graph suportada e dois templates pt_BR aprovados (utilidade). A loja deve consentir com notificações e o cliente precisa aceitar no checkout. Templates: `novo_pedido` (4 campos: código, cliente, itens, total), `pedido_recebido` (4 campos: cliente, código, nome da loja, total). O envio ao cliente é um resumo reduzido; o envio ao lojista inclui itens. Se falhar a notificação à loja, o botão convencional permanece disponível. Cobranças e políticas Meta se aplicam. Retorno de API aceito não equivale a entrega confirmada; não há webhook nem reenvio automático. Antes de uso público implemente rate limiting, proteção antiabuso e revisão de consentimento; não exponha um token de produção em MVP não revisado.

## Assistente de IA
Configure OPENAI_API_KEY e OPENAI_MODEL (modelo compatível com JSON em Chat Completions). Apenas admin, loja selecionada. Comandos para cores, anúncios, URLs de logo/banners, categorias e adicionar marcas por preço. A IA gera prévia; só aplica após confirmação, com validação de campos e registro de auditoria. Não gera imagens, não roda SQL arbitrário, não controla estoque por IA nesta versão. Custos de API separados.

## Limitações e próximos passos
MVP inicial, não auditado para produção. Sem cobrança automática de assinatura, upload direto de arquivos (imagens por URL HTTPS), pagamentos, painel de marketing, webhook de entrega, reserva de estoque ou teste de integração com credenciais reais. O SQL ativa RLS sem políticas públicas; backend autenticado usa service role, valida a loja do usuário. Configure backups, testes de segurança, rate limit e monitoramento antes de comercializar. Não há dados reais no banco até executar importação autorizada.
