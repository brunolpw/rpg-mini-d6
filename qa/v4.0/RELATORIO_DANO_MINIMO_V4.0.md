# Dano mínimo 1 — v4.0.0 (rodada 3)

> **Status:** decisão aplicada em `calculateDamage`, ficha, MCP, manual, README e glossário. O piso de **1/3 do dano original** foi substituído por **dano mínimo 1** após a redução. Versão mantida em **4.0.0**.
> **Decisão e racional:** `docs/DESIGN.md` §1.27.
> **Base de comparação:** `qa/v4.0/resultados-escudos-v400.json` (24 cenários da rodada 2, valores de Defesa/Resistência já aplicados; ataques-base dos monstros anteriores ao ajuste da rodada 4 — ver `RELATORIO_ATAQUES_INIMIGOS_V4.0.md`).
> **Harness histórico congelado:** `tests/playtest/v400-escudos.test.ts`, `v400-armaduras.test.ts` e `v400-qa.test.ts` mantêm localmente a fórmula antiga de 1/3 para reproduzir os baselines.

## 1. Fórmula

- **Antes:** `dano_final = max(max(1, floor(dano_original / 3)), dano_original - reducao)`
- **Depois:** `dano_final = max(1, dano_original - reducao)`

O `+1d6` do crítico continua entrando no dano original; Crítico Caótico continua ignorando reduções; imunidades continuam ignorando o mínimo.

O mínimo 1 só entra quando `redução >= dano` (a redução cobre todo o dano). O piso de 1/3 entrava sempre que a redução deixava menos de um terço, então o mínimo 1 é **mais raro** e, quando entra, causa menos dano.

## 2. Impacto agregado nos 24 cenários

Frequência do mínimo entre acertos (dados de ataque) e DPR médio:

| Métrica | Piso 1/3 | Mínimo 1 | Δ |
| :--- | :---: | :---: | :---: |
| DPR médio (24 cenários) | 3,716 | 3,712 | −0,1% |
| Frequência média do mínimo entre acertos | 4,98% | 4,21% | −0,77 p.p. |
| Frequência média fora dos dois cenários de Nv 1 | ~0,89% | ~0,05% | quase zero |

Os dois cenários de Nv 1 (Couro Trabalhado com e sem Escudo Madeira, Red 3 contra 1d6) ficam iguais nas duas regras: **50,0%** dos acertos no mínimo e **1,50** de dano médio por acerto. Nos níveis 5 e 10 típicos, o mínimo 1 praticamente desaparece.

## 3. Casos representativos

Frequência entre acertos e dano médio por acerto:

| Caso | Piso 1/3 | Mínimo 1 | Dano/acerto |
| :--- | :---: | :---: | :---: |
| Nv 1 — Couro Trabalhado + escudo, Red 3 vs 1d6 | 50,0% | 50,0% | 1,50 → 1,50 |
| Nv 5 — Cota, Red 5 vs 2d6+6 | 0% | 0% | 8,00 → 8,00 |
| Nv 5 — Placas + Escudo de Batalha, Red 7 vs 2d6+6 | 8,3% | 0% | 6,08 → 6,00 |
| Nv 10 — Placas, Red 7 vs 4d6+3 | 1,2% | 0,1% | 10,01 → 10,00 |
| Nv 10 — Capa de Dysenai, Red 8 vs 4d6+3 | 2,7% | 0,4% | 9,04 → 9,00 |

### Builds extremas de Resistência

| Caso | Piso 1/3 | Mínimo 1 | Dano/acerto |
| :--- | :---: | :---: | :---: |
| Nv 5 — Placas + Batalha + Inabalável + natural (Red 10) vs 2d6+6 | 58,3% | 16,7% | 4,25 → 3,28 (−23%) |
| Nv 5 — mesmo tanque (Red 10) vs 2d6+5 | 72,2% | 27,8% | 3,78 → 2,56 (−32%) |
| Nv 10 — Capa de Dysenai + Batalha + Inabalável + natural (Red 13) vs 4d6+3 | 66,4% | 15,9% | 5,74 → 4,35 (−24%) |
| Nv 10 — mesmo tanque (Red 13) vs 3d6+4 | 90,7% | 37,5% | 4,55 → 2,46 (−46%) |

## 4. Leitura

- **Simplificação:** a regra fica mais óbvia e elimina divisão/arredondamento.
- **Jogo típico:** impacto desprezível (DPR médio −0,1%); o mínimo 1 não é corriqueiro em Nv 5–10 e é mais raro que o piso de 1/3.
- **Nv 1:** o mínimo aparece com a mesma frequência de antes (33–50% dos acertos contra 1d3+1/1d6), mas o dano final é idêntico ao piso de 1/3.
- **Builds extremas:** ao trocar 1/3 por 1, o tanque muito empilhado passa a sofrer menos quando o mínimo entra. Se o mínimo 1 ficar comum em playtest, ajustar Resistência (armadura, poderes) ou dano dos monstros; não reintroduzir o cálculo de 1/3.
- **Limite do modelo:** um ataque por rodada, sem crítico, cura ou controle; frequências são condicionais ao acerto e ignoram imunidades.
