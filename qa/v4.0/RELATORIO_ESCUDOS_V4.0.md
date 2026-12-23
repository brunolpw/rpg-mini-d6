# Remoção do teto +5 e recalibração dos escudos — v4.0.0 (rodada 2)

> **Status:** decisão aplicada no catálogo, manual, ficha, MCP e documentação. O teto externo de **+5 foi removido**; a régua atual de **+1 a +5 por item** é usada só para calibrar o catálogo, sem corte posterior no total. Versão mantida em **4.0.0**.
> **Nota posterior:** o piso de dano de 1/3 usado como referência neste relatório foi substituído pelo **mínimo 1** na rodada 3 — ver `qa/v4.0/RELATORIO_DANO_MINIMO_V4.0.md` e `docs/DESIGN.md` §1.27. Os ataques-base dos monstros de Nv 5+ usados nos cenários também foram ajustados depois (+1/+2/+3/+4 por faixa na rodada 4) — ver `qa/v4.0/RELATORIO_ATAQUES_INIMIGOS_V4.0.md` e §1.28. Os valores de Defesa, escudos e DPR sem o mínimo/antes do ajuste de ataque permanecem válidos.
> **Resultados brutos:** `qa/v4.0/resultados-escudos-v400.json`
> **Harness:** `tests/playtest/v400-escudos.test.ts`
> **Rodada 1 (baseline histórico):** `qa/v4.0/RELATORIO_ARMADURAS_V4.0.md`

## 1. O que foi testado

- **Teto externo de +5 removido:** bônus de armadura, escudo, itens e poderes somam integralmente na Defesa Física e na Defesa Mágica.
- **15 escudos rebalanceados** na mesma régua de raridade/preço das armaduras, mantendo os efeitos atuais:
  - Comum +1; Incomum +2; Raro +3 (topo/mágico +4); Muito raro +4; Lendário +5.
  - **Tomo Guardião** é item apenas de Defesa Mágica (`defBonus` físico 0) e sobe para **+3 Defesa Mágica** (Raro, 155 PO).
- **Três estados comparados nos mesmos 24 cenários:**
  1. `rodada_1`: teto externo de +5 ativo + escudos antigos (baseline da rodada 1);
  2. `sem_teto_escudos_antigos`: sem teto, ainda com os escudos antigos;
  3. `rodada_2`: sem teto + escudos rebalanceados (situação aplicada).
- **Regras mantidas:** Resistência natural `floor(atributo ÷ 4)` (V1), piso de dano de 1/3, valores das 26 armaduras da rodada 1, efeitos dos escudos e orçamento de equipamento.
- **Modelo:** um ataque por rodada, sem crítico, cura, controle ou bônus externos além de armadura/escudo. **DPR menor = defesa melhor.** As rodadas estimadas são o PV de referência dividido pelo DPR.

## 2. Catálogo — escudos

| Escudo | PO | Raridade | Defesa antes | Defesa depois | Observação |
| :--- | ---: | :--- | :---: | :---: | :--- |
| Escudo Madeira | 15 | Comum | +1 Física | +1 Física | Mantido |
| Broquel Leve | 20 | Comum | +1 Física | +1 Física | Mantido |
| Broquel Entalhado | 20 | Comum | +1 Física | +1 Física | Mantido |
| Adaga de Parada (Main-gauche) | 25 | Comum | +1 Física | +1 Física | Mantido |
| Capa de Duelo | 45 | Comum | +1 Física | +1 Física | Mantido |
| Símbolo Sagrado Fortificado | 60 | Incomum | +1 Física, +1 Mágica | +1 Física, +1 Mágica | Mantido (dividido entre defesas) |
| Escudo Torre | 80 | Incomum | +3 Física | **+2 Física** | Alinhado a Incomum +2 |
| Escudo de Casca | 95 | Incomum | +2 Física | +2 Física | Mantido |
| Escudo do Cruzado | 130 | Incomum | +2 Física | +2 Física | Mantido |
| Tomo Guardião | 155 | Raro | +2 Mágica | **+3 Mágica** | Apenas Defesa Mágica; `defBonus` físico 0; mantém absorção |
| Escudo de Batalha | 195 | Raro | +3 Física, +1 Res Física | +3 Física, +1 Res Física | Mantido |
| Escudo Espelhado | 390 | Raro | +2 Física | **+3 Física** | Alinhado a Raro +3 |
| Escudo De Vidro | 455 | Raro | +4 Física | +4 Física | Mantido (topo de Raro) |
| Escudo De Mithril | 585 | Muito raro | +5 Física | **+4 Física** | Alinhado a Muito raro +4 |
| Proteção de Dysenai | 1.950 | Lendário | +7 Física | **+5 Física** | Alinhado a Lendário +5 |

## 3. Cenários — rodada 1 → sem teto (escudos antigos) → rodada 2

| Cenário | Defesa | Externo | Acerto | DPR | Rodadas | Piso 1/3 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Nv 1 pesado — Couro Trabalhado, sem escudo | 19 → 19 → 19 | 1 → 1 → 1 | 50,0% → 50,0% → 50,0% | 0,75 → 0,75 → 0,75 | 24,0 → 24,0 → 24,0 | 50,0% |
| Nv 1 pesado — Couro Trabalhado + Escudo Madeira | 20 → 20 → 20 | 2 → 2 → 2 | 37,5% → 37,5% → 37,5% | 0,56 → 0,56 → 0,56 | 32,0 → 32,0 → 32,0 | 50,0% |
| Nv 5 pesado — Cota de Malha, sem escudo | 22 → 22 → 22 | 2 → 2 → 2 | 62,5% → 62,5% → 62,5% | 5,00 → 5,00 → 5,00 | 8,0 → 8,0 → 8,0 | 0,0% |
| Nv 5 pesado — Cota de Malha + Escudo Torre | 25 → 25 → 24 | 5 → 5 → 4 | 25,9% → 25,9% → 37,5% | 2,07 → 2,07 → 3,00 | 19,3 → 19,3 → 13,3 | 0,0% |
| Nv 5 raro — Placas, sem escudo | 23 → 23 → 23 | 3 → 3 → 3 | 50,0% → 50,0% → 50,0% | 3,50 → 3,50 → 3,50 | 11,4 → 11,4 → 11,4 | 0,0% |
| Nv 5 raro — Mithril, sem escudo | 24 → 24 → 24 | 4 → 4 → 4 | 37,5% → 37,5% → 37,5% | 3,00 → 3,00 → 3,00 | 13,3 → 13,3 → 13,3 | 0,0% |
| Nv 5 mágico — Mithril contra ataque elemental | 22 → 22 → 22 | 0 → 0 → 0 | 50,0% → 50,0% → 50,0% | 3,50 → 3,50 → 3,50 | 11,4 → 11,4 → 11,4 | 0,0% |
| Nv 10 pesado — Placas, sem escudo | 25 → 25 → 25 | 3 → 3 → 3 | 90,7% → 90,7% → 90,7% | 9,09 → 9,09 → 9,09 | 6,6 → 6,6 → 6,6 | 1,2% |
| Nv 10 pesado — Placas + Escudo Torre | 27 → 28 → 27 | 5 → 6 → 5 | 74,1% → 62,5% → 74,1% | 7,42 → 6,26 → 7,42 | 8,1 → 9,6 → 8,1 | 1,2% |
| Nv 10 lendário — Capa de Dysenai, sem escudo | 27 → 27 → 27 | 5 → 5 → 5 | 74,1% → 74,1% → 74,1% | 6,70 → 6,70 → 6,70 | 9,0 → 9,0 → 9,0 | 2,7% |
| Nv 5 Mente — Manto Noturno | 23 → 23 → 23 | 3 → 3 → 3 | 50,0% → 50,0% → 50,0% | 6,00 → 6,00 → 6,00 | 6,7 → 6,7 → 6,7 | 0,0% |
| Nv 10 Mente — Manto de Sombras de Dysenai | 29 → 29 → 29 | 5 → 5 → 5 | 50,0% → 50,0% → 50,0% | 7,00 → 7,00 → 7,00 | 8,6 → 8,6 → 8,6 | 0,0% |
| Nv 5 Espírito — Manto do Estudioso | 25 → 25 → 25 | 3 → 3 → 3 | 16,2% → 16,2% → 16,2% | 1,46 → 1,46 → 1,46 | 27,4 → 27,4 → 27,4 | 0,0% |
| Nv 5 Espírito — Manto Arcano | 24 → 24 → 24 | 2 → 2 → 2 | 25,9% → 25,9% → 25,9% | 2,07 → 2,07 → 2,07 | 19,3 → 19,3 → 19,3 | 0,0% |
| Nv 5 Espírito — Capa de Runas | 24 → 24 → 24 | 2 → 2 → 2 | 25,9% → 25,9% → 25,9% | 2,07 → 2,07 → 2,07 | 19,3 → 19,3 → 19,3 | 0,0% |
| Nv 10 Espírito — Manto Astral de Dysenai | 29 → 29 → 29 | 5 → 5 → 5 | 50,0% → 50,0% → 50,0% | 6,50 → 6,50 → 6,50 | 9,2 → 9,2 → 9,2 | 0,0% |
| Nv 5 raro — Placas + Escudo de Batalha | 25 → 26 → 26 | 5 → 6 → 6 | 25,9% → 16,2% → 16,2% | 1,58 → 0,99 → 0,99 | 25,4 → 40,6 → 40,6 | 8,3% |
| Nv 5 raro — Placas + Escudo Espelhado | 25 → 25 → 26 | 5 → 5 → 6 | 25,9% → 25,9% → 16,2% | 1,81 → 1,81 → 1,13 | 22,0 → 22,0 → 35,3 | 0,0% |
| Nv 10 raro — Placas + Escudo De Mithril | 27 → 30 → 29 | 5 → 8 → 7 | 74,1% → 37,5% → 50,0% | 7,42 → 3,75 → 5,01 | 8,1 → 16,0 → 12,0 | 1,2% |
| Nv 10 raro — Placas + Escudo De Vidro | 27 → 29 → 29 | 5 → 7 → 7 | 74,1% → 50,0% → 50,0% | 7,42 → 5,01 → 5,01 | 8,1 → 12,0 → 12,0 | 1,2% |
| Nv 10 lendário — Placas + Proteção de Dysenai | 27 → 32 → 30 | 5 → 10 → 8 | 74,1% → 16,2% → 37,5% | 7,42 → 1,62 → 3,75 | 8,1 → 37,0 → 16,0 | 1,2% |
| Nv 10 lendário — Capa de Dysenai + Proteção de Dysenai | 27 → 34 → 32 | 5 → 12 → 10 | 74,1% → 4,6% → 16,2% | 6,70 → 0,42 → 1,46 | 9,0 → 143,4 → 41,0 | 2,7% |
| Nv 10 Mente — Manto de Sombras + Escudo de Batalha | 29 → 32 → 32 | 5 → 8 → 8 | 50,0% → 16,2% → 16,2% | 6,50 → 2,11 → 2,11 | 9,2 → 28,5 → 28,5 | 0,0% |
| Nv 10 Espírito — Manto Astral + Tomo Guardião (só Def. Mágica) | 29 → 31 → 32 | 5 → 7 → 8 | 50,0% → 25,9% → 16,2% | 6,50 → 3,37 → 2,11 | 9,2 → 17,8 → 28,5 | 0,0% |

## 4. Resumo agregado

| Recorte | Estado | Acerto médio | Dano médio/acerto | DPR médio | Rodadas médias | Piso 1/3 médio |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Todos | Rodada 1 | 50,8% | 8,84 | 4,67 | 13,86 | 5,0% |
| Todos | Sem teto + escudos antigos | 39,6% | 8,84 | 3,53 | 23,02 | 5,0% |
| Todos | **Rodada 2 (aplicada)** | **41,7%** | **8,84** | **3,72** | **18,40** | **5,0%** |
| Físico | Rodada 1 | 55,6% | 8,57 | 5,00 | 13,16 | 6,6% |
| Físico | Sem teto + escudos antigos | 42,1% | 8,57 | 3,65 | 24,89 | 6,6% |
| Físico | **Rodada 2 (aplicada)** | **45,3%** | **8,57** | **3,97** | **18,13** | **6,6%** |
| Mágico | Rodada 1 | 36,3% | 9,67 | 3,68 | 15,97 | 0% |
| Mágico | Sem teto + escudos antigos | 32,3% | 9,67 | 3,16 | 17,40 | 0% |
| Mágico | **Rodada 2 (aplicada)** | **30,7%** | **9,67** | **2,95** | **19,18** | **0%** |

## 5. Leitura

- **Remover o teto tem efeito grande:** ainda com os escudos antigos, o DPR médio cai de **4,67 → 3,53 (-24,5%)** e as rodadas médias sobem para **23,0**. O maior salto vem dos combos que antes eram cortados em +5 (Placas + Mithril, Proteção de Dysenai, Manto de Sombras + Batalha, Manto Astral + Tomo).
- **O rebalanceamento dos escudos contém parte do excesso:** o DPR da rodada 2 fica em **3,72 (-20,4% ante a rodada 1)**, mas ainda é mais defensivo que o baseline. No físico, **5,00 → 3,97 (-20,5%)**; no mágico, **3,68 → 2,95 (-19,9%)**.
- **Escudos individuais ficaram coerentes:** Escudo Torre +2 puxa o combo Cota + Torre de volta para externo +4 (DPR 2,07 → 3,00); Escudo Espelhado +3 sobe Placas + Espelhado para externo +6 (DPR 1,81 → 1,13); Escudo de Mithril +4 reduz Placas + Mithril de externo +8 para +7 (DPR 3,75 → 5,01).
- **Tomo Guardião como item só de Defesa Mágica:** o efeito subiu para +3 Defesa Mágica e, como `defBonus` físico é 0, ele não entra na Defesa Física nem é podado pelo teto removido. Em Manto Astral + Tomo, a Defesa Mágica vai a externo **+8** (antes +5 com teto) e o DPR cai de 6,50 → 2,11.
- **Piso 1/3 não muda entre os estados:** ele depende da Resistência, que não foi alterada nesta rodada; a média geral segue em 5,0%.
- **Ponto de atenção:** combos de itens raros/lendários acumulam valores altos sem teto — **Placas + Mithril = +8** (rodada 2: +7), **Capa de Dysenai + Proteção de Dysenai = +12 → +10**, **Manto de Sombras + Batalha = +8**, **Manto Astral + Tomo = +7 → +8 mágico**. O caso extremo de dois lendários de +5 chega a **+10** de Defesa externa e derruba o DPR para 1,46 (rodadas 41 no modelo). Isso é esperado pela decisão de remover o teto, mas mostra onde a régua por item pode precisar de revisão.

## 6. Decisões e ideias futuras

1. **Regra atual:** sem teto externo; itens oficiais calibrados de **+1 a +5 por item**; sem poda posterior.
2. **Régua +7/+10 por item (não aplicada):** avaliar com calma se armaduras/escudos raros e lendários de níveis altos justificam subir a régua por item de +5 para +7 ou +10, junto com a ofensiva dos monstros de Nv 10+ e os combos acima de +5 observados aqui.
3. **Pacote Base 5 (não aplicado):** Defesa base 10 → 5, possivelmente Resistência natural ÷2 e reavaliação dos itens.
4. **Focos e acessórios com Defesa Mágica:** revisar em rodada própria (ex.: Anel Escudo +3, Livro Arcano +2/−1).

## 7. Reprodução

```sh
WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-escudos-v400.json npx vitest run tests/playtest/v400-escudos.test.ts
npm test
npm run build
```
