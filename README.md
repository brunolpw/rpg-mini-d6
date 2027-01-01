# Mini-d6 RPG

Um sistema de RPG de mesa minimalista (*rules-light*), tático e ágil,
criado por **Bruno La Porta Welausen**. A ideia é resolver a sobrecarga
de regras e tabelas dos RPGs tradicionais sem abrir mão das escolhas
táticas — usando **exclusivamente dados comuns de seis faces (d6)**.

O Mini-d6 é um jogo de mesa; o app deste repositório é um auxiliar
(ficha, salas, rolagens) e acompanha as regras, nunca o contrário. A
fonte da verdade das regras é o [manual](docs/mini-d6.md).

## O jogo em resumo

- **Só d6.** Nada de dados poliédricos: rolagens de 1d6, 3d6, 4d6 e a
  convenção do d3 (dado curto) resolvem tudo.
- **Motor 3d6 + atributo.** A curva em sino premia a especialização e
  reduz a aleatoriedade extrema do d20.
- **Três atributos.** **Corpo** (força, constituição, resistência),
  **Mente** (agilidade, destreza, carisma) e **Espírito**
  (inteligência, sabedoria, percepção/magia).
- **Defesa ≠ redução.** Defesa é evitar o golpe (10 + atributo +
  externos de armadura, escudo, itens e poderes, sem teto externo);
  Resistência é absorver o impacto, com redução fixa de dano. Todo
  ataque que acerta causa ao menos 1 de dano.
- **Críticos visuais.** Dois dados 6: sucesso crítico, acerto
  automático com +1d6 de dano. Triplo 6 é o ápice heroico (maximiza e
  dobra os dados de dano, ignora reduções); dois dados 1 falham
  automaticamente, triplo 1 é desastre, e os outros triplos são
  proezas menores.
- **Criação rápida.** Personagem pronto em poucos minutos, progressão
  do nível 1 ao 15, e regras de descanso e eventos aleatórios para
  jogo solo sem mestre.

As regras completas — criação, poderes, combate, condições, descansos,
progressão e os anexos de referência (bestiário e itens) — estão no
[manual](docs/mini-d6.md).

## Raças e classes

7 raças, em ordem alfabética como no manual:

- **Anão:** **+1 Corpo** e vantagem contra empurrão, derrubada e agarrão.
- **Draconato:** Sem bônus de atributo; poder natural **Sopro
  Elemental** (Ação Menor, 3 PP fixos, escalável por NP).
- **Elfo:** Sem bônus de atributo; começa com 1 poder ativo de Nível 1
  extra da classe.
- **Gnomo:** **+1 Espírito**; 1×/combate recupera PP.
- **Humano:** **+1 em um atributo à escolha** e 1 vantagem por
  combate/cena.
- **Meio-Orc:** **+1 Corpo**; 1×/combate, ao cair a 0 PV, permanece
  consciente com 1 PV.
- **Pequenino:** **+1 Mente**; 1×/combate, rerrola um teste falho e
  fica com o melhor resultado.

9 classes, também em ordem alfabética. Cada uma tem atributo
principal, fórmulas de PV/PP e poderes em três níveis (NP1–NP3):

| Classe | Foco | Atributo principal |
| :--- | :--- | :--- |
| **Bárbaro** | Dano físico massivo, Fúria e absorção corporal | Corpo |
| **Bardo** | Canções inspiradoras, trapaça social e suporte místico | Mente |
| **Clérigo** | Suporte resistente focado em curas, bênçãos e punição | Espírito |
| **Druida** | Guardião elemental, controle ambiental e metamorfose animal | Espírito |
| **Guerreiro** | Mestre em táticas de armas, manobras e liderança | Corpo |
| **Ladino** | Ataques furtivos, infiltração, truques sujos e esquiva ágil | Mente |
| **Mago** | Manipulador de magias arcanas destrutivas e utilitárias | Espírito |
| **Paladino** | Campeão sagrado combinando armas pesadas e auras divinas | Corpo |
| **Ranger** | Atirador de elite, sobrevivência selvagem e mestre das feras | Mente |

## Como começar a jogar

1. Leia o [manual](docs/mini-d6.md) — ele tem sumário e a criação de
   personagem em ordem de dependência.
2. Separe de 3 a 4 dados de seis faces.
3. Escolha raça e classe, role os atributos e calcule PV/PP seguindo a
   criação do manual.
4. Use o modelo de ficha no final do manual, ou o app em
   [mini-d6.pages.dev](https://mini-d6.pages.dev).

## Estrutura do repositório

- [`docs/mini-d6.md`](docs/mini-d6.md) — manual completo das regras,
  com bestiário e catálogo de itens como anexos de referência.
- [`CHANGELOG.md`](CHANGELOG.md) — alterações de cada versão. Toda
  mudança de regra, balanceamento ou conteúdo precisa de uma entrada
  nele antes do fechamento da versão, dizendo o que mudou e por quê.
- [`docs/DESIGN.md`](docs/DESIGN.md) — decisões de design intencionais
  e histórico detalhado; consulte antes de propor errata.
- [`docs/desenvolvimento.md`](docs/desenvolvimento.md) — operação do
  app: deploy, contas e sincronização, privacidade, tempo real,
  servidor MCP e migrations.
- `src/`, `functions/`, `realtime/` — app auxiliar (ficha, salas,
  rolagens) e suas APIs.
- `tests/` — testes do app e harnesses de playtest/balanceamento.

## Desenvolvimento

O app roda em [Cloudflare Pages](https://mini-d6.pages.dev), com Pages
Functions em `/api/*` e banco D1.

```sh
npm install
npm run dev        # Vite em localhost:5173
npm run build      # type-check do app e das Functions + build do PWA
npm run pages:dev  # build + Pages Functions locais em wrangler dev
npm test           # testes unitários e harnesses de playtest
```

Deploy, contas, tempo real e migrations:
[`docs/desenvolvimento.md`](docs/desenvolvimento.md).

## Servidor MCP

Há um servidor **MCP (Model Context Protocol)** público e somente
leitura para consultar o sistema a partir de um assistente de IA:

```text
https://mini-d6.pages.dev/api/mcp
```

Ele responde dúvidas de regra citando o manual, consulta raças,
classes, poderes, itens e bestiário, e faz cálculos e criações
validadas (encontros, monstros, itens, NPCs). Não acessa contas,
fichas ou salas. Para conectar, aponte um cliente MCP compatível com
Streamable HTTP para a URL acima — no OpenCode, por exemplo:

```json
"mini-d6": {
  "type": "remote",
  "url": "https://mini-d6.pages.dev/api/mcp"
}
```

Detalhes de implementação:
[`docs/desenvolvimento.md`](docs/desenvolvimento.md#servidor-mcp-implementação).

## Licença e créditos

Desenvolvido por **Bruno La Porta Welausen**. O repositório tem duas
licenças, porque são duas coisas diferentes:

- **O jogo** (manual, regras, bestiário e demais conteúdo): licenciado
  sob **CC BY-SA 4.0** — você pode copiar, adaptar e até publicar
  material derivado, desde que credite o autor e compartilhe o seu
  material sob a mesma licença. Detalhes em
  [`LICENSE-CONTEUDO.md`](LICENSE-CONTEUDO.md).
- **O código do aplicativo**: licenciado sob a **GNU AGPL-3.0** — você
  pode copiar, modificar e distribuir, desde que libere o seu código
  sob as mesmas condições; quem rodar uma versão modificada como
  serviço web também precisa oferecer o código aos usuários. Texto
  completo em [`LICENSE`](LICENSE).

O nome **Mini-d6** e a identidade do jogo não estão licenciados:
material derivado é bem-vindo, mas não pode se apresentar como oficial.
Contribuições, sugestões de balanceamento e aventuras solo continuam
bem-vindas.
