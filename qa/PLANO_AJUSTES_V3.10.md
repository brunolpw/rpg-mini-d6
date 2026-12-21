# Plano de Ajustes — Mini-d6 v3.10

> **Base:** relatório `qa/playtest-v3.9/RELATORIO_CENARIOS_ABC.md` e decisão de descartar os cenários B e C.
> **Método:** cada etapa é aplicada, validada com o harness e com `npm test` antes de seguir para a próxima.
> **Estado:** em execução.

## Decisões já tomadas

- **Cenário B (resistência = atributo):** descartado.
- **Cenário C (dano sem atributo):** descartado.
- **Cenário A (`floor(atributo ÷ 2)`):** adotado como regra da v3.10, acompanhado dos ajustes compensatórios abaixo.
- **Monstros:** `Res` continua sendo valor único por criatura; a resistência natural de personagens/formas passa a usar `÷ 2`.

## Ordem das etapas

| # | Etapa | Escopo | Critério de aceite | Status |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Corrigir limitações do harness** | Novo harness `tests/playtest/v310-balance.test.ts` com os recursos omitidos: *Baluarte* e *Escudeiro* do Guerreiro; *Aura de Fé* e *Arma Sagrada* Radiante no NP3 do Paladino; *Lâmina Dançante* e *Zombaria Viciosa* do Bardo; *Forma Selvagem* do Druida; companheiro do Ranger; cura simples fora do escopo white-room documentada. | Harness roda com v3.9 e A, gera JSON de referência e `npm test` passa. | **concluído** — saída em `qa/v3.10/resultados-etapa1.json`; recursos acima modelados; cura/controle/posição seguem como limitação white-room documentada. |
| 2 | **Aplicar o cenário A** | `NATURAL_RESISTANCE_DIVISOR = 2` em `src/shared/rules.ts`; textos do manual, DESIGN, glossário, app, MCP e testes sincronizados; MCP regenerado. | Testes de regras/MCP/app passam; `calculateNaturalResistance` usa `÷ 2`; manual e DESIGN sem referências antigas a `÷ 4`. | **concluído** — `rules.ts` com divisor 2; manual, README, glossário, app, MCP e testes atualizados; `npm run mcp:data`; `npm test` 198 testes verdes. |
| 3 | **Ajustar Chama Sagrada (custo/dados)** | Alterar custo e/ou dados de *Chama Sagrada* no manual e no harness; validar Clérigo em PvP/PvE nos níveis 1/5/10 sob o cenário A. | Clérigo deixa de ser outlier no PvP sob A sem inviabilizar a classe no PvE; testes e MCP atualizados. | **concluído** — custo 2→3 PP; dados NP3 3d3→2d3+1 (NP1 1d3, NP2 2d3). Saída em `qa/v3.10/resultados-etapa3.json`; `npm test` 198 verdes. Observação: no white-room o efeito em PvP é pequeno (Clérigo 60,2% Nv 5 / 69,9% Nv 10) porque o chassi da classe e a duração curta dos duelos pesam mais que o custo em PP; o Paladino (92,6% no Nv 10) surge como outlier com o harness corrigido — candidato a revisão futura fora deste plano. |
| 4 | **Revisar monstros de Nv 9–10 (Atk, PV, Def e Res)** | Revisar os blocos de Lich, Mbói Tu'ĩ, Uakti, Dragão Ancestral, Moñái e Tau, além da faixa Supremo (9–10) do Gerador de Monstros Express; calibrar com o harness em A. | Curva de grupo em Nv 10 deixa de ser 0%/1%/0%; 1v1 e grupos ficam coerentes com os demais níveis; testes/MCP atualizados. | **concluído** — Nv 9: Lich 80 PV/19-21/Res10/3d6+3, Mbói 90/19-21/10/3d6+4, Uakti 85/19-21/10/3d6+3; Nv 10: Dragão 105/20-21/11/4d6+3, Moñái 105/20-22/11/4d6+3, Tau 105/20-21/11/3d6+4; tier Supremo 80–115 PV, Def 19–21, Res 10–11, Atk 3d6+3 a 4d6+3. Em A: grupo 4 PCs vs 2× Dragão 5,5% → 91,5%; 2× Tau 0% → 64,0%; 4× segue 0% no white-room (sem cura/controle/área). Saída em `qa/v3.10/resultados-etapa4.json`; `npm test` 198 verdes. |
| 5 | **Ajustar monstros de nível 5+ (Nv 5–8)** | Revisar bestiário de Nv 5–8 e faixas Nível 5 / Elite (6–8) do gerador para compensar o aumento de resistência do cenário A. | Encontros de Nv 5–8 voltam a ter desafio compatível com A (sem trivializar 4× Gigante); testes/MCP atualizados. | **concluído** — Nv 5: Def +1, Res +1, Atk +2 (ex.: Gigante 2d6+6, Anhangá 2d6+5); Nv 6–8: mesmo passe (Def +1, Res +1, Atk +2; Hidra 2d3+4 por cabeça); tiers: Nível 5 (Def 17–20, Res 8–9, Atk 2d6+6) e Elite (Def 19–22, Res 10–12, Atk 3d6+5). Em A: PvE 1v1 Nv 5 volta de 52,7% para ~33,5%; 4× Gigante 94% → 70,5%; 4× Anhangá 82,5% → 28,5%. Saída em `qa/v3.10/resultados-etapa5.json`; `npm test` 198 verdes. |
| 6 | **Revisar formas animais** | Ajustar Forma Selvagem (Ágil, Predador, Robusta) e Metamorfose para o novo divisor `÷ 2`, evitando RF excessiva sem perder identidade; atualizar manual/harness/testes. | Forma Robusta não fica próxima de imunidade física em Nv 5–6; métricas do Druida ficam coerentes em PvE/PvP; testes/MCP atualizados. | **concluído** — formas mantêm `floor(Corpo da forma ÷ 4)` na Resistência Física natural (em vez de `÷ 2`): Forma Robusta total RF 5 (era 9 sob A); ataque, dano, defesa e testes seguem usando os atributos ativos da forma. Em A: Druida Nv 5 PvP 26,7% → 24,5%; PvE Gigante 13,8% → 11,3%; Nv 10 PvP 35,0% → 33,0%; sem perda de identidade (PV temporários e ataque da forma preservados). Saída em `qa/v3.10/resultados-etapa6.json`; `npm test` 198 verdes. |
| 7 | **Fechamento v3.10** | Atualizar versão (`3.10.0`), cabeçalhos, changelog do DESIGN, glossário e artefatos de QA; rodar `npm test` completo. | `package.json`, manual, DESIGN e MCP sincronizados; suíte completa verde. | **concluído** — versão `3.10.0` em `package.json`/`package-lock.json`, manual, README, MCP, prompts, app e testes; DESIGN com seção 1.20 e changelog v3.10; MCP regenerado; `npm test` 23 arquivos / 198 testes verdes; `npm run build` concluído. Resultado final em `qa/v3.10/resultados-final.json` e relatório em `qa/v3.10/RELATORIO_AJUSTES_V3.10.md`. |

## Observações de escopo

- **Cura/controle/posicionamento:** o harness continuará sendo white-room (sem posicionamento, cobertura e condições). Cura simples e escolhas de ataque serão modeladas quando impactarem diretamente as classes avaliadas; área/controle ficam documentados como limitação residual.
- **Monstros:** a etapa 4 cobre Nv 9–10 e a etapa 5 cobre Nv 5–8, evitando retrabalho na mesma faixa.
- **Formas:** a regra continua usando os atributos ativos do bloco, mas a revisão da etapa 6 decide como a resistência natural das formas entra no novo `÷ 2`.

---

## 6. Pós-v3.10 — Correções do harness (harness v2)

Aplicado após o fechamento da v3.10, sem alterar regras oficiais, para eliminar vieses antes de novos ajustes de classe:

- **H0:** *Arma Sagrada* ativável (Ação Menor, 3 PP, 3 turnos), *Ataque Furtivo* condicional (sem aliado em 1v1; ativo em grupo), *Forma Selvagem* opcional (sem auto-transformar), duração/reputação de buffs, reações 1×/rodada, cura própria restrita a quem o texto permite.
- **H1:** *Golpe Oportuno*, *Agilidade* e *Esquiva Sobrenatural* (Ladino); *Acorde Ressonante*, *Onda Trovejante*, *Palavra Curativa*, *Palavras Cortantes* e *Inspiração Bárdica* (Bardo); cura de Clérigo/Druida/Paladino; *Paralisia* e *Bola de Fogo* (Mago); *Onda de Trovão* (Clérigo); companheiro do Ranger com reações.
- **H2:** Equipe B (Paladino, Bardo, Druida, Mago), aura de Fé aplicada a aliados vivos e reset de reação por rodada.
- **Validação:** `tests/playtest/v310-balance.test.ts` passou (2 testes, incluindo bloco de mecânicas), saída em `qa/v3.10/resultados-harness-v2.json`; `npm test` com 23 arquivos e **199 testes verdes**.
- **Relatório:** `qa/v3.10/RELATORIO_HARNESS_V2.md`.

### Harness v3 — Druida

- Adicionados ao harness: *Chicote de Espinhos* (ataque alternativo 1 PP), *Enredar* (controle com teste de Corpo, *Impedido*, desvantagem/vantagem em 4d6 e dano periódico no NP3), *Convocar Relâmpagos* (tempestade em área, 4 PP + 1 PP por raio, 3 turnos), *Líder da Matilha* (1/2/3 lobos escalados por nível), *Bagas de Vida* (criação/consumo), políticas de *Forma Selvagem* (`never`/`defensive`/`always`) e variante de auto-cura de *Curar Ferimentos*.
- Resultados em `qa/v3.10/resultados-harness-v3-druida.json`; relatório em `qa/v3.10/RELATORIO_HARNESS_DRUIDA.md`.
- Testes: 3 blocos no harness (mecânicas do Druida incluídas); `npm test` com **200 testes verdes**.

### Harness v4 — proposta descartada (RM normal para Radiante/Psíquico + Bardo/Druida)

- Novo cenário de proposta no harness, mantendo `v3.9` e `v3.10` como referências:
  - **Radiante/Psíquico com RM normal** (`specialMagicDiv = 1`), como os demais danos mágicos;
  - **Bardo:** *Zombaria Viciosa* com `1d3+2 / 2d3+2 / 3d3+3`;
  - **Druida:** *Forma Selvagem* somando o Corpo da forma ao dano.
- Resultados em `qa/v3.10/resultados-harness-v4-proposta.json`; relatório em `qa/v3.10/RELATORIO_HARNESS_V4_PROPOSTA.md`.
- Testes: 4 blocos no harness (novo bloco valida RM, Zombaria e forma); `npm test` com **201 testes verdes**.
- Leitura principal: Druida Nv 10 PvP 23,3% → 43,9%, mas Clérigo/Paladino Nv 10 PvE caem para 2,4%/3,1% sob RM cheia; Bardo segue no piso do PvE. **Decisão: descartada; RM ÷2 e Forma sem Corpo mantidas.**

### Harness v5 — controle do Bardo e ajustes ainda na v3.10

- **Decisão aplicada:** somente *Zombaria Viciosa* `1d3+2 / 2d3+2 / 3d3+3`, mantendo a versão **3.10.0** (sem bump). Mantidos: RM pela metade para Radiante/Psíquico, Forma Selvagem sem Corpo, *Curar Ferimentos* sem auto-cura, *Chama Sagrada* e monstros da v3.10.
- **Harness:** modelados *Zombaria Viciosa* com Desvantagem no próximo ataque, *Acorde Ressonante* com teste de Corpo e `-2` de RF, *Distorção Sonora* com Atordoado (1/2/2 turnos, imunidade/intervalo de 1 turno e `1d3` sônico no NP3) e **PvP de equipe 4v4** (500 duelos por nível). Cenário de comparação renomeado para `v310-bardo`.
- **Resultados:** Bardo no PvP sobe de 27,2% → 29,6% (Nv 1), 29,0% → 33,9% (Nv 5) e 45,2% → 48,2% (Nv 10) contra v3.10 no mesmo harness; PvE segue no piso (1,4% Nv 5; 0% Nv 10). Equipe B no PvP: 32,8% → 50,2% (Nv 1), 43,0% → 44,6% (Nv 5), 65,2% → 66,0% (Nv 10).
- **Artefatos:** `qa/v3.10/resultados-harness-v5-bardo.json`; relatório em `qa/v3.10/RELATORIO_HARNESS_V5_BARDO.md`.
- **Validação:** harness com 5 testes; `npm test` com **203 testes verdes**; `npm run build` concluído.
