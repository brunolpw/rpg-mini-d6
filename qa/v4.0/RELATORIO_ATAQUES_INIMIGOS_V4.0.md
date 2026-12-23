# Ajuste gradual do ataque base dos inimigos (Nv 5+) — v4.0.0 (rodada 4)

> **Status:** aplicado somente ao **ataque base (`Atk`)** dos inimigos de Nv 5+. Habilidades especiais não foram alteradas. Versão mantida em **4.0.0**.
> **Decisão:** `docs/DESIGN.md` §1.28.
> **Referências:** `tests/playtest/v400-escudos.test.ts` / `qa/v4.0/resultados-escudos-v400.json` (cenários-base) e `qa/v4.0/RELATORIO_DANO_MINIMO_V4.0.md` (regra de mínimo 1).

## 1. Grupos e ajuste

| Faixa | Grupo do Gerador | Ajuste no Atk base | Exemplos |
| :--- | :--- | :---: | :--- |
| Nv 5 | Nível 5 | **+1** | 2d6 + 6 → 2d6 + 7; 2d6 + 5 → 2d6 + 6; 1d6 + 5 → 1d6 + 6 |
| Nv 6–8 | Elite (6–8) | **+2** | 3d6 + 5 → 3d6 + 7; 3d6 + 6 → 3d6 + 8; 2d3 + 4 (Hidra) → 2d3 + 6; variante da Hidra 1d6 + 2 → 1d6 + 4 |
| Nv 9–10 | Supremos (9–10) | **+3** | 3d6 + 3 → 3d6 + 6; 3d6 + 4 → 3d6 + 7; 4d6 + 3 → 4d6 + 6 |
| Nv 11–15 | Lendários (11–15) | **+4** | 4d6 + 6 (ou especial) → 4d6 + 10 (ou especial) |

Aplicado em todos os blocos do Bestiário Nv 5–10, na tabela do **Gerador de Monstros Express** e em `MONSTER_TIERS` (`src/data/monsterData.ts`). Dano de habilidades especiais (sopro, rajadas, magias e efeitos listados em **Especial**) permaneceu como estava.

## 2. Impacto no modelo (22 cenários de Nv 5+, mínimo 1)

Comparação usando os mesmos cenários da rodada 2, aplicando o delta da faixa de cada nível (Nv 5 = +1; Nv 9–10 = +3 no conjunto testado; Elite 6–8 = +2 e Lendário = +4 não aparecem nesses 22 cenários):

| Recorte | DPR antes | DPR depois | Δ DPR | Rodadas antes | Rodadas depois |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Todos Nv 5+ (22) | 3,99 | 4,88 | **+22,4%** | 17,56 | **14,67** |
| Nv 5 (+1) | 2,88 | 3,24 | +12,2% | 18,78 | 16,55 |
| Nv 9–10 (+3) | 5,10 | 6,53 | +28,1% | 16,33 | 12,78 |
| Físico | 4,38 | 5,41 | +23,5% | 16,94 | 13,94 |
| Mágico | 2,95 | 3,48 | +17,9% | 19,19 | 16,60 |

Frequência do mínimo 1 entre acertos: **0,05% → 0,00%** (praticamente nenhuma; o aumento de dano tira os poucos casos restantes do mínimo).

## 3. Casos representativos

| Cenário | DPR antes | DPR depois | Rodadas antes | Rodadas depois |
| :--- | :---: | :---: | :---: | :---: |
| Nv 5 — Cota sem escudo | 5,00 | 5,63 | 8,0 | 7,1 |
| Nv 5 — Cota + Escudo Torre | 3,00 | 3,38 | 13,3 | 11,9 |
| Nv 5 — Placas + Escudo de Batalha | 0,97 | 1,13 | 41,2 | 35,3 |
| Nv 10 — Placas sem escudo | 9,07 | 11,80 | 6,6 | 5,1 |
| Nv 10 — Placas + Escudo De Mithril | 5,00 | 6,50 | 12,0 | 9,2 |
| Nv 10 — Placas + Proteção de Dysenai | 3,75 | 4,88 | 16,0 | 12,3 |
| Nv 10 — Capa de Dysenai + Proteção de Dysenai | 1,46 | 1,94 | 41,1 | 30,9 |
| Nv 10 — Manto Astral + Tomo Guardião (magia) | 2,11 | 2,59 | 28,5 | 23,1 |

## 4. Leitura

- O ajuste devolve pressão aos combates de Nv 5+ sem mexer em Nv 1–4, e o escalonamento (+1/+2/+3/+4) acompanha o aumento de recursos e defesa dos personagens.
- O maior impacto relativo está no alto nível (+28,1% de DPR em Nv 9–10), como pedido; os combos com Defesa muito alta continuam longos, mas encurtam (Capa de Dysenai + Proteção: 41,1 → 30,9 rodadas; Manto Astral + Tomo: 28,5 → 23,1).
- Média de 22 cenários de Nv 5+: DPR ainda fica um pouco abaixo da rodada 1 (4,88 vs 5,03) e as rodadas um pouco acima (14,67 vs 12,58), mas bem mais próximos que antes (3,99 / 17,56).
- **Limite do modelo:** um ataque por rodada, sem crítico, cura ou controle; habilidades especiais e multiataques não foram alterados nem medidos aqui.
