# Katalogo Fácil — SaaS de perfumaria

Next.js App Router + Supabase. Vitrine independente por loja, biblioteca compartilhada, variantes somente por volume, preço sugerido, preço próprio ou sob consulta, estoque opcional e pedidos WhatsApp.

## Instalação
1. Crie um **novo projeto Supabase** (não utilize o banco do FUTSITE). Execute `supabase/schema.sql` no SQL Editor (já inclui a migração de pedidos). Se o banco MinhaVitrine já existir, execute apenas `supabase/20261219_pedidos.sql` ou o SQL completo idempotente. Faça backup antes.
2. Configure o ADMIN conforme a seção abaixo. Crie usuários de lojistas em Authentication > Users com e-mail e senha.
3. Copie `.env.example` para `.env.local`, informe SUPABASE_URL, SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY. Nunca exponha a service role. Node.js 20+; `npm install`, `npm run dev`. Para Vercel, configure as mesmas variáveis no projeto. Este ZIP tem o projeto na raiz: se substituir o conteúdo da pasta antiga `minhavitrine/`, mantenha o Root Directory existente; se subir os arquivos na raiz do repositório, ajuste Root Directory para a raiz.
4. Entre em `/admin` e abra Gerenciar lojas. Crie a loja usando o UUID do usuário lojista encontrado em Authentication > Users. O lojista entra em `/painel`; a loja fica em `/<slug>`. `/demo` usa a biblioteca de produtos ativos, com preços ilustrativos e sem pedidos reais.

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

## V4 — Assistente de IA do lojista

Disponível nos dois planos, no menu **Assistente de IA** de `/painel` e `/admin` (a IA administrativa anterior continua separada). Rode `supabase/20261219_merchant_ai.sql` se já possui a V3; em instalação nova rode `supabase/schema.sql` completo e siga o cadastro do administrador.

Configure `OPENAI_API_KEY` e `OPENAI_MODEL` na Vercel (variáveis de servidor, nunca `NEXT_PUBLIC_`). O modelo padrão existente é `gpt-4.1-mini`. Para comandos simples, uma lista de nome e preço por linha, por exemplo `ASAD 189,90`, não usa API. Para outras operações, o GPT interpreta o texto; o servidor identifica os produtos na biblioteca Supabase e valida os valores. Não cria perfumes ausentes da biblioteca e não pesquisa fotos na internet. Informe a versão e volume se houver ambiguidade. Exemplos:

- `ASAD 189,90` e `YARA 189,90` em linhas separadas.
- `Remova o Asad 100 ml` (oculta apenas na sua loja).
- `Altere o preço do Yara 100 ml para 179,90`.
- `Coloque 10 unidades do Asad 100 ml`.
- `Aumente todos os preços em 10%`.
- `Restaure o Asad 100 ml`.
- `Oculte todos os preços`.

A prévia mostra valores anteriores e novos, fotos e volumes. Itens ambíguos ou não encontrados são sinalizados; apenas as alterações exibidas são aplicadas. O aceite utiliza uma RPC transacional, vinculada ao usuário e à loja, sem aplicação dupla e com expiração de 30 minutos. Se o preço/estoque/publicação mudou durante a prévia, gere outra. As remoções são reversíveis por reativação; produtos centrais e pedidos não são apagados. Limite técnico por prévia: 100 comandos, 500 volumes e 6.000 caracteres. Há proteção contra rajadas de uso da API (8 solicitações de IA por minuto por usuário, sem franquia mensal); listas simples não usam a API. Não há alteração dos limites de mensagens de WhatsApp. A API de IA é cobrada por uso pela OpenAI; não use uma chave no navegador.

Testes locais: `npm run test:ai`. Teste também a integração com seu Supabase (duas lojas diferentes) e chave OpenAI reais antes de publicar para clientes. A atualização não modifica o sistema de assinaturas, imagens padrão ou editor de seções da V3.

## V5 — Editor visual, ImageKit e assinaturas manuais

**Atualização a partir da V4:** execute `supabase/20261219_v5.sql` no SQL Editor do mesmo projeto MinhaVitrine. Para banco novo, execute `supabase/schema.sql` (inclui migrações V2, V4 e V5), depois crie o usuário administrativo em Auth e execute `supabase/20261219_admin.sql` com seu e-mail real. Não execute no banco FUTSITE. Faça backup antes de atualizar. Nenhuma tabela de produtos ou lojas é excluída.

- Vercel: mantenha as 11 variáveis anteriores. ImageKit: `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`, `IMAGEKIT_PUBLIC_KEY` (reservada para futura integração cliente). O servidor converte JPG/PNG/WEBP de até 3 MB em WEBP, até 1920 px, e envia para ImageKit. O limite temporário de 30 uploads/10 min por usuário é independente dos pedidos. Pastas são criadas pelo upload. A chave privada nunca vai ao cliente. Arquivos enviados e não publicados permanecem no ImageKit; faça limpeza manual caso necessário.
- WhatsApp Business está desativado por padrão (`WHATSAPP_API_ENABLED` ausente ou `false`). No futuro, habilite `true` somente após aprovar o modelo e configurar as credenciais Meta. Enquanto isso, ambos os planos têm opção de encaminhar o resumo pelo WhatsApp convencional. No Profissional, PDF, acompanhamento e histórico continuam disponíveis. Não há franquia mensal de pedidos.
- Admin: `Gerenciar lojas` permite definir vencimento, renovar por 30 dias ou bloquear. Data vazia significa sem vencimento automático, preservando lojas antigas até que você atribua uma data. Uma renovação estende a partir do vencimento futuro ou da data atual e reativa a loja. Não há gateway, Pix automático nem cobrança automática. A disponibilidade é validada no servidor.
- Admin: `Cadastrar perfumes` permite fotos via ImageKit, classificação em uma ou mais categorias e vários volumes. Importação de lista por ponto e vírgula até 100 linhas, uma chamada por linha; não é transacional como lote e não faz deduplicação automática. Para repetir a mesma fragrância com volumes diferentes, use o cadastro individual. A biblioteca começa com os produtos que já estiverem no banco; não inclui base de centenas de fragrâncias.
- Lojista: `Personalização` abre editor visual com prévia mobile/desktop, seis temas, logo, contato, anúncios, banners, categorias, destaques, ordem e visibilidade das seções. As mudanças são rascunho em memória até publicar; sair da página pode descartá-las. Restaurar layout mantém logo, contatos e produtos. O editor não altera a biblioteca central. Produtos próprios exclusivos do lojista ainda não estão disponíveis.
- Seis categorias e banner com ilustrações genéricas próprias em WEBP estão dentro de `public/categories`. Não são as fotografias de marcas usadas como referências na conversa. Substitua pelas imagens com autorização de uso. As imagens padrão locais são compartilhadas entre lojas; o lojista pode substituir individualmente. A gestão global das imagens padrão pelo admin ainda não está implementada.
- As chaves legadas do Supabase continuam na V5. A migração para publishable/secret modernas é uma etapa posterior.
- Testes locais: `npm test`. Build: `npm install && npm run build`. Teste com suas credenciais reais antes de publicar. Vercel Hobby é destinado a uso pessoal/não comercial; revise o plano antes de lançar o SaaS pago.

## Correção V5.1 — diagnóstico do login
Sem alteração SQL. Configure as variáveis existentes, publique o main e teste. Em Vercel > Logs, procure MV_LOGIN imediatamente após a tentativa. Códigos: ALIAS (usuário), CONFIG_ADMIN_EMAIL (variável ausente), CREDENCIAIS (e-mail/senha rejeitados), EMAIL_NAO_CONFIRMADO, CONFIG_URL/CONFIG_ANON/CONFIG_SUPABASE (variáveis), CONEXAO_SUPABASE (rede), AUTH_401/403 (revisar chaves), SESSAO_... (validação da sessão), BANCO_... (acesso REST), SEM_PERMISSAO (tabela admins). Nenhum desses logs registra senhas, chaves ou tokens.

### Importação de pastas locais (V5.2)
ADMIN > Cadastrar perfumes > Importar pastas locais. Selecione PRODUTOS gerada pelo baixador separado. Cada pasta deve conter produto.json e capa.webp, até quatro fotos. Confira e confirme lotes de até 100. O painel utiliza as credenciais ImageKit já configuradas no servidor e o RPC existente do Supabase. Não requer migração. Duplicatas com nome e marca exatamente iguais são ignoradas; diferenças de grafia precisam de revisão. Não use duas importações simultâneas. Uploads da biblioteca pelo administrador master não estão sujeitos ao limite de 30 por 10 minutos aplicado a lojas. Use apenas imagens autorizadas. Não há alteração de preços ou estoque dos lojistas. Se uma imagem for enviada e o cadastro falhar, ela poderá permanecer no ImageKit; retomar na mesma tela reutiliza os uploads concluídos. Testes unitários não substituem teste de deploy e credenciais reais.

## V6 — Vitrine premium compartilhada

Atualização visual de `/demo`, `/[slug]` e do editor visual (mesmo componente Storefront). Nenhum SQL novo é necessário. Mantenha as variáveis de ambiente atuais; não altere o banco nem as tabelas. Lojas existentes mantêm identidade visual, banners personalizados, ordem/visibilidade das seções, contatos, produtos, preços e estoque. As seções de marcas e destaques passam a ser habilitadas por padrão em novas lojas; nas existentes, o lojista pode habilitá-las no editor. A seção de produtos agora apresenta vitrines das categorias visíveis, com "Ver tudo" e paginação de 24 itens nas buscas. Destaques respeitam a seleção do lojista, sem inventar ranking de vendas. As imagens padrão de categorias e do banner usam fotos da biblioteca quando disponíveis; imagens enviadas pelo lojista são preservadas. Na ausência de fotos continuam disponíveis as ilustrações originais. A demonstração consulta somente produtos ativos e suas variantes da biblioteca global (até 2.500 produtos), sem preços, estoques ou pedidos reais. O cadastro de produtos e variantes continua inalterado; o agrupamento na vitrine depende dos IDs do produto importado. Para testar: `npm install`, `npm test`, `npm run build`, `npm run dev`. Não publique em produção antes de conferir /demo, uma loja real e o painel visual no celular e desktop.

## V7 — Biblioteca visual compartilhada

1. Execute `supabase/20261220_visual_library.sql` no SQL Editor do Supabase existente. É uma migração aditiva: não apaga nem substitui as tabelas de clientes, produtos ou pedidos.
2. Atualize o repositório com este MAIN. Mantenha as variáveis de ambiente, inclusive `IMAGEKIT_PRIVATE_KEY` e `IMAGEKIT_URL_ENDPOINT`. Valide o deploy na Vercel.
3. No `/admin`, abra **Identidade visual padrão**. Cadastre banners, imagens das categorias, marcas, logo, favicon, imagem de compartilhamento e placeholder. Marque as artes que devem ser o padrão. As demais ficam disponíveis na biblioteca dos lojistas. O cadastro inicial é vazio: envie as artes autorizadas que deseja disponibilizar.
4. No `/painel`, abra **Personalização > Banners**. O lojista pode usar o carrossel padrão, selecionar artes da biblioteca, enviar banners próprios ou combinar as duas fontes. São até seis banners principais por loja. O formato desktop é obrigatório; a versão mobile é opcional. Publique após conferir a prévia. Os banners existentes permanecem salvo quando o cliente muda sua seleção. A escolha de uma arte guarda a URL: arquivá-la na biblioteca não remove a imagem de clientes que já a selecionaram. Não exclua manualmente essas imagens do ImageKit.
5. Banners secundários, categorias e imagens de identidade podem ser editados individualmente. As seções da página, inclusive a promocional, podem ser ligadas e desligadas em Personalização. As imagens padrão não substituem imagens já escolhidas pelos lojistas.

Tamanhos sugeridos: hero desktop 1920×800, mobile 1080×1350; categoria 1080×1080; promocional 1080×540; marca 600×300; logo 1080×400; favicon 512×512; compartilhamento 1200×630; placeholder 1080×1080. Upload JPG/PNG/WEBP até 3 MB; conversão automática WEBP qualidade 90. A biblioteca usa o ImageKit existente e as imagens próprias são armazenadas por loja.

Validação local: testes `npm test` (34 testes); análise sintática dos arquivos JS/JSX. Não houve build Next.js completo, upload real ao ImageKit nem migração/deploy em produção neste ambiente.

## V21 — Página comercial Katalogo Fácil
- Landing em `/` com mockup responsivo, produtos reais quando a biblioteca está disponível, demonstração incorporada sob demanda, benefícios, comparação, planos mensais e FAQ.
- Execute `supabase/20261220_katalogofacil_landing.sql` uma vez para habilitar a edição em Admin > Biblioteca visual > Página comercial. Sem a migração, a landing usa os valores padrão; a edição fica indisponível.
- Informe o WhatsApp comercial para ativar os botões de contratação e atendimento. Sem número, os CTAs abrem a demonstração. Preços padrão: R$ 19,90 e R$ 29,90/mês, conforme os planos existentes. Alterar os preços na landing não modifica as assinaturas, cobranças ou rótulos históricos do painel.
- Cadastre somente lojas e depoimentos reais/autorizados; as seções permanecem ocultas até serem preenchidas. Imagens de mockup e painel podem ser enviadas pelo ImageKit ou por URL HTTPS. Sem imagens próprias, a página exibe prévias ilustrativas identificadas como tal.
- Vitrines dos clientes e `/demo` mantêm o layout e os filtros da V20; a nova página incorpora `/demo` sem duplicar a implementação da loja.


## V21.12 — Temas com dois fundos

KATALOGOFACIL V21.12 — TEMAS COM DOIS FUNDOS
Base: V21.11. Atualização incremental. Extraia na raiz do repositório, mantendo a pasta minhavitrine como Root Directory da Vercel. Substitua apenas os arquivos correspondentes. Não exige novo SQL; usa as configurações JSON existentes.

- Branco como fundo principal de todas as vitrines; cor secundária clara nas seções de destaque e coleções alternadas. Cards e cabeçalho sólido brancos.
- Sete temas: Branco, Black Luxury, Bege Premium, Rose, Azul Royal, Verde Luxury e Roxo Premium.
- Painel do lojista > Editor visual > Identidade: escolha o tema, cor de destaque e fundo secundário. A demo tem as mesmas opções em Biblioteca visual > Loja de demonstração > Identidade visual da demo.
- Cores escuras de fundos antigos são convertidas em tonalidades claras na exibição; a cor de destaque, logos, produtos, banners e demais dados existentes permanecem. Ao publicar, o novo esquema é salvo no JSON de configurações. A demo preserva seu fundo secundário previamente escolhido, suavizado se necessário. Não redefine banners nem a página de vendas.
- Resoluções V21.11 e efeito do cabeçalho preservados.
- 127 testes Node aprovados. CSS de duas cores verificado em Chromium com HTML representativo em 1280 e 390 px. Compilação Next.js e integração real em produção não realizadas.

### V21.24 — Categorias com imagens sobrepostas
A vitrine compartilhada utiliza tabs Feminino, Masculino e Unissex com categorias que têm produtos cadastrados. O círculo é CSS (`--accent`), independente da imagem. Cadastre WEBP/PNG transparente 1:1, recomendado 600 × 600, em Biblioteca visual → Imagem de categoria, marcando a arte como padrão para demo e lojas que não escolheram arte própria. O editor visual do lojista mantém personalizações. As imagens padrão antigas (opacas) são substituídas por ícone neutro até receberem arte; arquivos personalizados opacos devem ser trocados manualmente. Nenhuma migração de banco.

### V21.25 — Categorias em faixa única
Remove somente as tabs da seção Compre por categorias. Todas as categorias visíveis com produtos aparecem uma vez, na ordem configurada; os nomes padrão de perfumes indicam o gênero. Body Splash e Victoria's Secret permanecem categorias únicas, sem filtro de gênero. Preserva imagens, tema, tabs de marcas e das demais vitrines. 172 testes Node aprovados; CSS conferido no Chromium com HTML representativo em 320, 390, 768 e 1280 px. Build Next.js e deploy não executados.
