# Desenvolvimento e operação — Mini-d6

Documento interno de operação do app auxiliar: deploy, contas,
sincronização, privacidade, tempo real, servidor MCP e migrations.
Para jogar ou conhecer o sistema, veja o [README](../README.md) e o
[manual](mini-d6.md). As regras são do manual; este arquivo não define
regra nenhuma.

O app roda em [Cloudflare Pages](https://mini-d6.pages.dev), com Pages
Functions em `/api/*` e banco D1.

## Deploy

Todo push em `main` dispara um build de produção no Pages (integração
GitHub). O workflow antigo do GitHub Pages
(`.github/workflows/deploy.yml`) segue ativo durante a migração.

## Contas e sincronização

- Conta = e-mail + senha (mínimo 8 caracteres). Sessão em cookie
  `HttpOnly` por 30 dias.
- A verificação por e-mail está **desligada** nesta versão
  (`EMAIL_MAILER=off`).
- As fichas ficam sempre no `localStorage`; com login, sobem para o D1
  em segundo plano (debounce de 2,5 s) e são puxadas em outros
  navegadores.
- Conflito de versão preserva a ficha local como cópia `"(conflito)"`.

## Dados e privacidade

- A conta guarda e-mail, senha (hash PBKDF2 com 100k iterações), nome
  de exibição e o estado de verificação (desligado nesta versão).
- Fichas, criações, salas, mensagens de mesa e rolagens ficam no D1 da
  Cloudflare, vinculados à conta.
- Criações públicas exibem apenas a assinatura `@nome` derivada da
  parte local do e-mail; o endereço completo nunca é exposto.
- O navegador mantém cópias locais para uso offline. O link de
  compartilhamento (`#share=...`) exporta e importa fichas e monstros.
- Salas sem atividade há 30 dias são arquivadas e ficam somente
  leitura para os membros.
- Não há analytics de terceiros nem envio de e-mail nesta versão.

## Tempo real (Fase 5)

O WebSocket usa um Worker separado, `mini-d6-realtime`, porque o Pages
não pode definir Durable Objects. O D1 continua sendo a fonte de
verdade; o Durable Object só faz o fanout dos eventos da sala.

Desenvolvimento local:

```sh
# terminal 1
npm run dev:realtime

# terminal 2
npm run pages:dev -- --do ROOM_CHANNEL=RoomChannel@mini-d6-realtime
```

Ativação em produção:

1. Crie um API Token na Cloudflare: **My Profile → API Tokens → Create
   Token**. Use o template **Edit Cloudflare Workers** (ou um token
   customizado com `Account → Workers Scripts: Edit` e
   `Account → Account Settings: Read`).
2. No GitHub, abra **Settings → Secrets and variables → Actions** e
   cadastre:
   - `CLOUDFLARE_API_TOKEN`: o token criado; mantenha em segredo e
     cadastre apenas nos Secrets do GitHub.
   - `CLOUDFLARE_ACCOUNT_ID`: o ID da sua própria conta Cloudflare
     (copie em **Workers & Pages → Visão geral** no dashboard ou rode
     `npx wrangler whoami`).
3. Rode o workflow **Deploy Realtime Worker** (push em `realtime/**`
   ou `workflow_dispatch`).
4. No projeto Pages, adicione o binding **Durable Object**
   `ROOM_CHANNEL` apontando para `mini-d6-realtime` / `RoomChannel`
   (Settings → Bindings), ou descomente o bloco em `wrangler.jsonc` e
   faça um novo deploy.
5. Abra uma sala: o selo deve mostrar **ao vivo**. Sem o binding, o
   app continua funcionando com polling.

O código de fallback está no `useRoom`: WebSocket quando disponível,
polling de 4 s quando não.

## Servidor MCP (implementação)

O servidor MCP público e somente leitura fica em
`https://mini-d6.pages.dev/api/mcp` (como conectar: veja o
[README](../README.md)). A implementação fica em
`functions/api/mcp.ts` (Pages Function com MCP Streamable HTTP sem
estado) e em `functions/_lib/mcp/`. Ele é publicado junto com o deploy
normal do Pages — não há Worker separado.

Para testar localmente com as Functions:

```sh
npm run pages:dev
# endpoint local: http://localhost:8788/api/mcp
```

O que está disponível:

- **Recursos:** manual completo e por seção
  (`mini-d6://manual/{secao}`), notas de design, glossário, raças,
  classes (com poderes), itens oficiais e bestiário (completo e por
  nível).
- **Consulta:** `buscar_regras`, `obter_secao`, `listar_secoes`,
  `consultar_glossario`, `obter_raca`, `obter_classe`, `obter_poder`,
  `buscar_item`, `listar_monstros` e `buscar_monstro`.
- **Cálculos:** `rolar`, `calcular_dano`, `calcular_encontro`,
  `progressao_nivel` e `rolar_loot`.
- **Criação validada:** `montar_item`/`validar_item`,
  `gerar_monstro`/`validar_monstro` e
  `gerar_npc`/`validar_personagem`. NPCs são personagens oficiais de
  nível 1 (raça, classe, poderes e equipamento do manual), sem regras
  caseiras.
- **Prompts:** `explicar_regras`, `tirar_duvida`, `criar_item`,
  `criar_monstro`, `criar_npc`, `criar_ficha` e `montar_encontro`.

O servidor não acessa contas, fichas ou salas: apenas consulta o
conteúdo oficial e devolve rascunhos validados em JSON/texto. O limite
de corpo é 128 KB e há rate limit por IP via D1 (tabela
`auth_attempts`) quando o binding `DB` está disponível.

Os dados do manual e das notas de design são embutidos no build em
`functions/_lib/mcp/generated-data.ts`. O `npm run build` regenera
esse arquivo automaticamente; para regenerar manualmente use:

```sh
npm run mcp:data
```

## Migrations do banco

```sh
npm run db:migrate:local   # D1 local
npm run db:migrate         # D1 remoto (mini-d6)
```
