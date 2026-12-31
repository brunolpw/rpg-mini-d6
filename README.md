# Mini-d6 RPG (v4.0)

Um sistema de RPG de mesa minimalista (*rules-light*), tático e ágil, criado por **Bruno La Porta Welausen**. O projeto foi concebido para priorizar a narrativa, o combate tático fluido e a agilidade de preparação, utilizando **exclusivamente dados comuns de seis faces (d6)**.

---

## 🎯 Visão Geral & Filosofia

O **Mini-d6** foi desenvolvido para resolver a sobrecarga de regras e tabelas dos RPGs tradicionais sem abrir mão da emoção das escolhas táticas.

* **Apenas d6:** Adeus dados poliédricos difíceis de encontrar. Tudo se resolve com dados comuns de 6 faces (rolagens de 1d6, 3d6, 4d6 e a convenção de *d3/d-curto*).
* **Curva de Probabilidade Consistente:** O motor central utiliza **3d6 + Atributo**, gerando uma curva em sino que premia a especialização e reduz a aleatoriedade extrema do d20.
* **Criação Rápida de Ficha:** Personagens prontos em menos de 5 minutos com distribuição simétrica de vantagens e desvantagens.
* **Pronto para Mesas Clássicas, One-Shots ou Modo Solo:** Inclui regras dedicadas de descanso e eventos aleatórios para jogo solo sem mestre.

---

## ⚙️ Mecânicas Principais

### 1. Três Atributos Universais
* **Corpo:** Força muscular, vigor, atletismo, capacidade de absorção de dano físico e PV básico.
* **Mente:** Agilidade motora, velocidade, destreza manual, iniciativa, esquiva e percepção reflexiva.
* **Espírito:** Inteligência, poder místico, fé, força de vontade, Defesa Mágica e reserva de Pontos de Poder (PP).

### 2. Defesa vs. Redução de Dano
O sistema separa de maneira elegante o ato de evitar o golpe da absorção do impacto:
* **Defesa Física:** $10 + \text{atributo de defesa} + \text{externos}$ (armadura, escudo, itens e poderes, sem teto externo). Ladino, Ranger e Bardo usam Mente; as demais classes usam Corpo; armadura de Corpo desativa a base Mente.
* **Defesa Mágica:** $10 + \text{Espírito} + \text{externos}$ (armadura, escudo, itens e poderes, sem teto externo).
* **Armaduras:** Concedem **Defesa** (+1 a +5 conforme raridade/preço; Física nas de Corpo/Mente e Mágica nas de Espírito) e, nas de Corpo e em algumas peças, **Resistência** modesta (redução fixa de dano). Os escudos seguem a mesma régua (+1 a +5 por item) e mantêm seus efeitos.
* **Resistência natural (v4.0):** Resistência Física natural = $\lfloor \text{Corpo} \div 4 \rfloor$ e Resistência Mágica natural = $\lfloor \text{Espírito} \div 4 \rfloor$, arredondando para baixo. Ela soma como categoria separada a armaduras, itens e ao maior bônus de poder/traço.
* **Dano mínimo:** todo ataque que acerta causa ao menos **1 de dano** após qualquer redução; imunidades ignoram esse mínimo.
* **Criação (v3.9):** todo personagem recebe **+5 PV e +5 PP fixos** além dos dados e bônus da classe; criaturas têm **+1 de Resistência**.
* **PV/PP Extra e rerrolagens (v4.0):** PV/PP extras não têm duração, acumulam de fontes diferentes e são consumidos antes do PV/PP base. Rerrolagens sempre ficam com o melhor resultado.
* **Dano elemental natural (v4.0):** queimaduras, venenos contínuos e dano ambiental elemental ignoram Resistência Mágica e o `Res` das criaturas; o dano direto de ataques e poderes continua mágico normal.
* **Classes e raça (v4.0):** Druida ganhou *Bênção da Terra*, *Raízes Guardiãs*, *Toque Primordial* e novas *Bagas de Vida*; Ladino, Ranger e Bardo usam Mente na Defesa Física (demais classes usam Corpo) e Esquiva é uma Reação contra ataques físicos visíveis; o Draconato virou +0 atributo com poder natural de sopro (Ação Menor, 3 PP fixos) escalável por NP.

### 3. Críticos Visuais e Triplos Caóticos
* **Sucesso Crítico (dois dados 6):** Acerto automático, independentemente da Defesa, que causa **+1d6 de dano** adicional (somado antes das reduções; ~7,41%).
* **Crítico Caótico `[6, 6, 6]`:** Ápice heroico — maximiza e dobra todos os dados de dano (incluindo o +1d6 do crítico; o bônus fixo é somado uma vez), ignora reduções e provoca efeitos devastadores (destrói coberturas, empurra inimigos ou quebra arma/escudo).
* **Falha Crítica (dois dados 1):** Falha automática com complicação imediata (~7,41%).
* **Desastre Caótico `[1, 1, 1]`:** Revés catastrófico (arma quebra ou voa longe, refluxo mágico causando dano no conjurador).
* **Proezas Menores (`[2,2,2]`, `[3,3,3]`, `[4,4,4]`, `[5,5,5]`):** Sucesso automático no teste acompanhado de um momento épico menor (recuperar 1 PP, mover 2m sem Golpe de Oportunidade ou +1 Defesa até o próximo turno).

---

## 🧙‍♂️ Raças e Classes

### 7 Raças Clássicas
* **Humano:** Versátil, recebe **+1 em um atributo à sua escolha** e **1 Vantagem por combate/cena**.
* **Anão:** **+1 Corpo** e Vantagem em testes de Corpo contra empurrão, derrubada e agarrão.
* **Elfo:** Sem bônus de atributo; começa com **+1 poder ativo de Nível 1** extra da classe.
* **Meio-Orc:** **+1 Corpo**; 1×/combate, ao cair a 0 PV, permanece consciente com 1 PV.
* **Pequenino:** **+1 Mente**; 1×/combate, rerrola um teste falho e fica com o melhor dos dois resultados.
* **Gnomo:** **+1 Espírito**; 1×/combate recupera 1d6 PP (1d6+1 nos níveis 6–9; 1d6+2 nos níveis 10–15).
* **Draconato:** Sem bônus de atributo; possui o poder natural **Sopro Elemental** (Ação Menor, 3 PP fixos, escalável por NP) e não tem resistência elemental.

### 9 Classes Balanceadas
Cada classe conta com atributo principal, regras de PV/PP e árvores de poderes nos Níveis 1, 2 e 3:

| Classe | Foco Principal | Estilo / Atributo Principal |
| :--- | :--- | :--- |
| **Bárbaro** | Dano físico massivo, Fúria e absorção corporal | Físico (Corpo a Corpo) • Corpo |
| **Guerreiro** | Mestre em táticas de armas, manobras e liderança | Físico (Baluarte Defensivo) • Corpo |
| **Paladino** | Campeão sagrado combinando armas pesadas e auras divinas | Físico / Mágico (Bastião Sagrado) • Corpo |
| **Mago** | Manipulador de magias arcanas destrutivas e utilitárias | Mágico (Manipulador Arcano) • Espírito (Defesa Física usa Corpo) |
| **Druida** | Guardião elemental, controle ambiental e metamorfose animal | Mágico / Suporte (Guardião da Terra) • Espírito (Defesa Física usa Corpo) |
| **Clérigo** | Suporte resistente focado em curas, bênçãos e punição | Mágico / Físico (Voz Divina) • Espírito (Defesa Física usa Corpo) |
| **Ladino** | Ataques furtivos, infiltração, truques sujos e esquiva ágil | Físico / Distância (Astúcia & Furtividade) • Mente (Defesa Física usa Mente) |
| **Ranger** | Atirador de elite, sobrevivência selvagem e mestre das feras | Distância / Físico (Atirador dos Ermos) • Mente (Defesa Física usa Mente) |
| **Bardo** | Canções inspiradoras, trapaça social e suporte místico | Suporte / Mágico (Diplomata & Artista) • Mente (Defesa Física usa Mente) |

---

## 📂 Estrutura do Repositório

* **[`mini-d6.md`](./docs/mini-d6.md):** Manual completo de regras, criação de personagem, bestiário (níveis 1 a 10+), itens mundanos e lendários (*Dysenai*) e ficha oficial editável.
* **[`CHANGELOG.md`](./CHANGELOG.md):** Alterações de cada versão. Toda mudança de regra, balanceamento ou conteúdo precisa de uma entrada nele antes do fechamento da versão.

---

## 🚀 Como Começar a Jogar

1. Baixe ou leia o arquivo [`mini-d6.md`](./docs/mini-d6.md).
2. Separe de 3 a 4 dados de seis faces convencionais ($d6$).
3. Distribua os atributos do seu personagem seguindo a tabela da sua classe (+2 pontos em vantagens e -2 pontos em desvantagens).
4. Copie o modelo da ficha no final do livro e comece sua jornada!

---

## 🛠️ Desenvolvimento e Deploy

O app roda em [Cloudflare Pages](https://mini-d6.pages.dev), com Pages Functions em `/api/*` e banco D1.

```sh
npm install
npm run dev        # Vite em localhost:5173
npm run build      # type-check do app e das Functions + build do PWA
npm run pages:dev  # build + Pages Functions locais em wrangler dev
npm test           # testes unitários (dados, fichas, salas, criações)
```

### Contas e sincronização

- Conta = e-mail + senha (mínimo 8 caracteres). Sessão em cookie `HttpOnly` por 30 dias.
- A verificação por e-mail está **desligada** nesta versão (`EMAIL_MAILER=off`).
- As fichas ficam sempre no `localStorage`; com login, sobem para o D1 em segundo plano (debounce de 2,5 s) e são puxadas em outros navegadores.
- Conflito de versão preserva a ficha local como cópia `"(conflito)"`.

### Dados e privacidade

- A conta guarda e-mail, senha (hash PBKDF2 com 100k iterações), nome de exibição e o estado de verificação (desligado nesta versão).
- Fichas, criações, salas, mensagens de mesa e rolagens ficam no D1 da Cloudflare, vinculados à conta.
- Criações públicas exibem apenas a assinatura `@nome` derivada da parte local do e-mail; o endereço completo nunca é exposto.
- O navegador mantém cópias locais para uso offline. O link de compartilhamento (`#share=...`) exporta e importa fichas e monstros.
- Salas sem atividade há 30 dias são arquivadas e ficam somente leitura para os membros.
- Não há analytics de terceiros nem envio de e-mail nesta versão.

Deploy: todo push em `main` dispara um build de produção no Pages (integração GitHub).
O workflow antigo do GitHub Pages (`.github/workflows/deploy.yml`) segue ativo durante a migração.

### Tempo real (Fase 5)

O WebSocket usa um Worker separado, `mini-d6-realtime`, porque o Pages não pode definir Durable Objects. O D1 continua sendo a fonte de verdade; o Durable Object só faz o fanout dos eventos da sala.

Desenvolvimento local:

```sh
# terminal 1
npm run dev:realtime

# terminal 2
npm run pages:dev -- --do ROOM_CHANNEL=RoomChannel@mini-d6-realtime
```

Ativação em produção:

1. Crie um API Token na Cloudflare: **My Profile → API Tokens → Create Token**. Use o template **Edit Cloudflare Workers** (ou um token customizado com `Account → Workers Scripts: Edit` e `Account → Account Settings: Read`).
2. No GitHub, abra **Settings → Secrets and variables → Actions** e cadastre:
   - `CLOUDFLARE_API_TOKEN`: o token criado; mantenha em segredo e cadastre apenas nos Secrets do GitHub.
   - `CLOUDFLARE_ACCOUNT_ID`: o ID da sua própria conta Cloudflare (copie em **Workers & Pages → Visão geral** no dashboard ou rode `npx wrangler whoami`).
3. Rode o workflow **Deploy Realtime Worker** (push em `realtime/**` ou `workflow_dispatch`).
4. No projeto Pages, adicione o binding **Durable Object** `ROOM_CHANNEL` apontando para `mini-d6-realtime` / `RoomChannel` (Settings → Bindings), ou descomente o bloco em `wrangler.jsonc` e faça um novo deploy.
5. Abra uma sala: o selo deve mostrar **ao vivo**. Sem o binding, o app continua funcionando com polling.

O código de fallback está no `useRoom`: WebSocket quando disponível, polling de 4 s quando não.

### Servidor MCP (remoto)

O projeto expõe um servidor **MCP (Model Context Protocol)** público e somente leitura em:

```text
https://mini-d6.pages.dev/api/mcp
```

A implementação fica em `functions/api/mcp.ts` (Pages Function com MCP Streamable HTTP sem estado) e em `functions/_lib/mcp/`. Ele é publicado junto com o deploy normal do Pages — não há Worker separado.

**Para conectar no OpenCode**, o servidor `mini-d6` já está configurado em `opencode.json`:

```json
"mini-d6": {
  "type": "remote",
  "url": "https://mini-d6.pages.dev/api/mcp"
}
```

Outros clientes MCP compatíveis com Streamable HTTP podem usar a mesma URL. Para testar localmente com as Functions:

```sh
npm run pages:dev
# endpoint local: http://localhost:8788/api/mcp
```

O que está disponível:

- **Recursos:** manual completo e por seção (`mini-d6://manual/{secao}`), notas de design, glossário, raças, classes (com poderes), itens oficiais e bestiário (completo e por nível).
- **Consulta:** `buscar_regras`, `obter_secao`, `listar_secoes`, `consultar_glossario`, `obter_raca`, `obter_classe`, `obter_poder`, `buscar_item`, `listar_monstros` e `buscar_monstro`.
- **Cálculos:** `rolar`, `calcular_dano`, `calcular_encontro`, `progressao_nivel` e `rolar_loot`.
- **Criação validada:** `montar_item`/`validar_item`, `gerar_monstro`/`validar_monstro` e `gerar_npc`/`validar_personagem`. NPCs são personagens oficiais de nível 1 (raça, classe, poderes e equipamento do manual), sem regras caseiras.
- **Prompts:** `explicar_regras`, `tirar_duvida`, `criar_item`, `criar_monstro`, `criar_npc`, `criar_ficha` e `montar_encontro`.

O servidor não acessa contas, fichas ou salas: apenas consulta o conteúdo oficial e devolve rascunhos validados em JSON/texto. O limite de corpo é 128 KB e há rate limit por IP via D1 (tabela `auth_attempts`) quando o binding `DB` está disponível.

Os dados do manual e das notas de design são embutidos no build em `functions/_lib/mcp/generated-data.ts`. O `npm run build` regenera esse arquivo automaticamente; para regenerar manualmente use:

```sh
npm run mcp:data
```

Migrations do banco:

```sh
npm run db:migrate:local   # D1 local
npm run db:migrate         # D1 remoto (mini-d6)
```

---

## 📜 Licença e Créditos

Desenvolvido por **Bruno La Porta Welausen**.  
Contribuições, sugestões de balanceamento e aventuras solos são bem-vindas!
