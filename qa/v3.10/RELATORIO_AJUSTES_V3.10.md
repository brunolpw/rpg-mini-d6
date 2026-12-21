# Relatório de Ajustes — Mini-d6 v3.10

> **Data:** 20/12/2026
> **Escopo:** aplicar e testar, etapa por etapa, as tarefas aprovadas a partir do relatório de cenários A/B/C: correção do harness, cenário A, *Chama Sagrada*, monstros Nv 9–10, monstros Nv 5–8 (5+), formas animais e fechamento da versão.
> **Base:** `docs/mini-d6.md` v3.9, `docs/DESIGN.md`, `src/shared/rules.ts`, `src/data/monsterData.ts`.
> **Status:** todas as etapas concluídas; versão atualizada para **3.10.0**. Nenhum cenário B ou C foi aplicado.
> **Plano:** `qa/PLANO_AJUSTES_V3.10.md`
> **Harness:** `tests/playtest/v310-balance.test.ts`
> **Resultados brutos:** `qa/v3.10/resultados-etapa1.json` … `resultados-etapa6.json`, `qa/v3.10/resultados-final.json`.

---

## 1. Resumo das etapas

| Etapa | Aplicado | Teste / evidência | Status |
| :---: | :--- | :--- | :---: |
| 1 | Harness corrigido: *Baluarte*, *Escudeiro*, *Aura de Fé*, *Arma Sagrada* Radiante no NP3, *Lâmina Dançante*, *Zombaria Viciosa*, *Forma Selvagem* e companheiro do Ranger; parceiro mágico (Anhangá/Tau) incluído nos encontros em grupo. | `tests/playtest/v310-balance.test.ts` passou; `resultados-etapa1.json`. | concluído |
| 2 | Cenário A: `NATURAL_RESISTANCE_DIVISOR = 2` (`floor(Corpo ÷ 2)` / `floor(Espírito ÷ 2)`). | `src/shared/rules.ts`, manual, README, glossário, app, MCP e testes sincronizados; `npm test` 198 verdes; `resultados-etapa2.json`. | concluído |
| 3 | *Chama Sagrada*: custo 2 → **3 PP**; dano NP1/NP2/NP3 `1d3` / `2d3` / **`2d3 + 1`** radiante. | Manual + teste de Clérigo/Paladino; `resultados-etapa3.json`. | concluído |
| 4 | Monstros Nv 9–10 e faixa **Supremos (9–10)**: Atk, PV, Def e Res revisados. | Manual (Lich, Mbói Tu'ĩ, Uakti, Dragão Ancestral, Moñái, Tau), `monsterData.ts` e testes; `resultados-etapa4.json`. | concluído |
| 5 | Monstros Nv 5–8: Def +1, Res +1, Atk +2; faixas **Nível 5** e **Elite (6–8)** atualizadas. | Manual (11 criaturas de Nv 5 + 9 de Nv 6–8), `monsterData.ts`, testes; `resultados-etapa5.json`. | concluído |
| 6 | Formas animais: ataque/dano/defesa/testes usam atributos ativos; Resistência Física natural da forma mantém `floor(Corpo da forma ÷ 4)` (Forma Robusta RF 5, não 9). | Manual, harness (config `formNaturalDiv: 4`) e teste de regras; `resultados-etapa6.json`. | concluído |
| 7 | Fechamento: versão `3.10.0`, manual/README/DESIGN/changelog/MCP/app/prompts/testes sincronizados. | `npm test` 23 arquivos / 198 testes; `npm run build` concluído; `resultados-final.json`. | concluído |

---

## 2. Resultado comparativo — v3.9 (referência corrigida) × v3.10 final

O harness da etapa 1 corrigiu a modelagem das classes; por isso os números de referência v3.9 abaixo diferem dos relatórios anteriores (que não modelavam essas passivas/poderes). A comparação válida é sempre contra esse baseline corrigido.

### 2.1 PvP — médias por classe (300 duelos por par)

| Nível | Métrica | v3.9 corrigida | v3.10 final |
| :---: | :--- | ---: | ---: |
| 1 | `spread` (maior − menor) | 0,562 | **0,544** |
| 1 | Rodadas médias | 2,2 | 2,5 |
| 5 | `spread` | 0,571 | **0,572** |
| 5 | Rodadas médias | 2,6 | 2,9 |
| 10 | `spread` | 0,732 | 0,817 |
| 10 | Rodadas médias | 3,1 | 3,3 |

Destaques:
- **Nv 1:** Bárbaro 82,5% (era 77,3%), Guerreiro 80,9% (80,2%), Paladino 75,5% (67,2%); Mago 28,9% (24,0%), Clérigo 28,1% (27,1%); spread melhora.
- **Nv 5:** Guerreiro 78,1% (83,0%), Paladino 74,6% (79,5%), Bárbaro 72,7% (71,4%); Clérigo 60,2% (43,3%); spread praticamente idêntico ao baseline corrigido.
- **Nv 10:** Paladino 92,6% (88,2%) segue outlier — efeito do harness corrigido ao modelar *Arma Sagrada* NP3 Radiante + *Aura de Fé* NP3 + *Baluarte*/*Escudeiro*; Clérigo 69,9% (59,7%); Ladino 10,8% (15,0%). O `spread` piora por causa do Paladino, não do Clérigo.
- **Pendência fora do plano:** revisar o Paladino de Nv 10 (e possivelmente o custo/efeito de *Arma Sagrada* NP3) em uma próxima rodada; o Bardo/Ladino/Druida continuam no piso do PvP.

### 2.2 PvE 1v1 — vitória média por nível

| Nível | v3.9 corrigida | v3.10 final | Observação |
| :---: | ---: | ---: | :--- |
| 1 | 99,5% | 99,5% | Sem mudança relevante |
| 5 | 38,3% | **33,4%** | Monstros Nv 5 compensaram o A |
| 10 | 0,5% | **6,3%** | Blocos Nv 9–10 e Supremos revisados |

No Nv 5, por classe (v3.10): Bárbaro 55,4%, Guerreiro 52,1%, Paladino 72,0%, Mago 22,8%, Druida 30,8%, Clérigo 50,5%, Ladino 1,8%, Ranger 14,1%, Bardo 1,0%.

### 2.3 PvE em grupo (4 PCs: Guerreiro, Clérigo, Mago, Ladino)

| Encontro | v3.9 corrigida (vitória / rod. / sobrev.) | v3.10 final |
| :--- | :---: | :---: |
| 4 PCs vs 4× Gigante da Colina | 83,5% / 9,1 / 1,6 | **70,5% / 10,1 / 1,0** |
| 4 PCs vs 4× Anhangá | 49,0% / 5,6 / 1,2 | **28,5% / 6,2 / 0,7** |
| 4 PCs vs 1× Dragão Ancestral | 98,5% / 6,2 / 3,0 | 100% / 3,2 / 3,8 |
| 4 PCs vs 2× Dragão Ancestral | 2,0% / 9,2 / 0,0 | **91,5% / 8,0 / 2,4** |
| 4 PCs vs 4× Dragão Ancestral | 0% / 4,4 / 0,0 | 0% / 5,7 / 0,0 |
| 4 PCs vs 1× Tau | 46,0% / 7,7 / 1,0 | 100% / 3,3 / 3,9 |
| 4 PCs vs 2× Tau | 0% / 4,7 / 0,0 | **64,0% / 7,7 / 1,5** |
| 4 PCs vs 4× Tau | 0% / 2,7 / 0,0 | 0% / 3,9 / 0,0 |

O 2× Dragão/Tau de Nv 10 deixou de ser TPK automático. O 4× Nv 10 continua 0% no white-room sem cura/controle/área/posicionamento — limitação conhecida do harness e ponto de acompanhamento em mesa.

---

## 3. Arquivos alterados (principais)

- **Regras/app:** `src/shared/rules.ts`, `src/components/sheet/CombatQuickActions.tsx`, `src/components/CharacterSheet.tsx`, `src/data/monsterData.ts`, `src/data/glossary.ts`, `src/App.tsx`, `src/utils/aiPrompts.ts`.
- **MCP:** `functions/_lib/mcp/characters.ts`, `functions/_lib/mcp/calculators.ts` (via regras compartilhadas), `functions/_lib/mcp/server.ts`, `functions/_lib/mcp/queries.ts`, `functions/_lib/mcp/generated-data.ts` (regenerado).
- **Documentação:** `docs/mini-d6.md`, `docs/DESIGN.md`, `README.md`, `package.json`, `package-lock.json`.
- **Testes:** `tests/unit/regras-v310.test.ts` (renomeado de `regras-v39.test.ts`), `tests/unit/clerigo-paladino.test.ts`, `tests/unit/mcp-data.test.ts`, `tests/unit/mcp-server.test.ts`, `tests/unit/aiPrompts.test.ts`, `tests/playtest/v310-balance.test.ts` (novo).
- **QA:** `qa/PLANO_AJUSTES_V3.10.md`, `qa/v3.10/RELATORIO_AJUSTES_V3.10.md`, `qa/v3.10/resultados-etapa*.json`, `qa/v3.10/resultados-final.json`.

## 4. Validação final

- `npm run mcp:data` — dados do MCP sincronizados com manual/DESIGN/versão.
- `npm test` — **23 arquivos, 198 testes passando**.
- `npm run build` — type-check do app e worker + build Vite/PWA concluído.
- `npx vitest run tests/playtest/v310-balance.test.ts` — harness comparativo v3.9 × v3.10 passando.

## 5. Pendências recomendadas para a próxima rodada

1. **Paladino Nv 10 (92,6% no PvP):** revisar *Arma Sagrada* NP3 Radiante / *Aura de Fé* / *Baluarte*/*Escudeiro* ou o perfil de atributos; é o novo outlier revelado pelo harness corrigido.
2. **Bardo, Ladino e Druida:** continuam com desempenho baixo no PvP (36,5%, 10,8% e 33,0% no Nv 10) e no PvE de Nv 5; avaliar ajustes pontuais de classe.
3. **Encontros 4× Nv 10:** ainda 0% no white-room; se a mesa quiser viabilidade sem cura/controle, revisar orçamento de encontros ou adicionar habilidades em área/controle ao harness.
4. **Harness:** modelar cura, controle, área e posicionamento para reduzir a distância em relação à mesa real.
