# Teste de recalibração das armaduras — v4.0.0

> **Status:** teste aplicado no catálogo, manual, app/MCP e harness; **escudos inalterados**. O teto externo de +5 continua ativo nesta rodada. As ideias futuras (Pacote Base 5 e possível remoção do limite explícito de +5) estão registradas em `docs/DESIGN.md` §1.25.
> **Baseline histórico:** os pontos desta rodada sobre escudos inalterados e teto +5 foram superados na rodada 2 — ver `qa/v4.0/RELATORIO_ESCUDOS_V4.0.md` e `docs/DESIGN.md` §1.26. O piso de dano de 1/3 citado neste relatório foi substituído pelo mínimo 1 na rodada 3 — ver `qa/v4.0/RELATORIO_DANO_MINIMO_V4.0.md` e §1.27. Os valores de armadura seguem valendo.
> **Resultados brutos:** `qa/v4.0/resultados-armaduras-v400.json`
> **Harness:** `tests/playtest/v400-armaduras.test.ts`

## 1. O que foi testado

- **26 armaduras oficiais** (8 Corpo, 8 Mente, 10 Espírito) receberam Defesa entre **+1 e +5** conforme raridade/preço e Resistência modesta (aprox. metade, faixa 0–5).
- **15 escudos/equipamentos secundários** foram mantidos exatamente como estavam (+1 a +7 de Defesa).
- **Regras mantidas no teste:** teto externo de +5 (armadura entra nele), Resistência natural `floor(atributo ÷ 4)`, piso de dano de 1/3 e fórmulas atuais de Defesa.
- **Modelo:** 16 cenários, um ataque por rodada, sem crítico, cura ou controle. A Defesa Mágica inclui o bônus da armadura quando houver; o teto de +5 é aplicado em ambos os lados (antes/depois).

## 2. Catálogo — antes → depois

| Armadura | PO | Def. Física | Res. Física | Def. Mágica | Res. Mágica |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Couro Simples | 20 | 0 → **1** | 1 → **0** | 0 → 0 | 0 → 0 |
| Couro Trabalhado | 45 | 0 → **1** | 2 → **1** | 0 → 0 | 0 → 0 |
| Pele de Fera | 70 | 0 → **2** | 3 → **1** | 0 → 0 | 0 → 0 |
| Brúnea | 80 | 0 → **2** | 4 → **2** | 0 → 0 | 0 → 0 |
| Cota de Malha | 130 | 0 → **2** | 6 → **3** | 0 → 0 | 0 → 0 |
| Placas | 260 | 0 → **3** | 8 → **4** | 0 → 0 | 0 → 0 |
| Mithril | 455 | 0 → **4** | 6 → **3** | 0 → 0 | 4 → **2** |
| Capa de Dysenai | 1560 | 0 → **5** | 10 → **5** | 0 → 0 | 10 → **5** |
| Colete de Couro Leve | 20 | 1 → **1** | 0 → 0 | 0 → 0 | 0 → 0 |
| Traje de Infiltração | 50 | 1 → **1** | 0 → 0 | 0 → 0 | 0 → 0 |
| Gibão do Acrobata | 90 | 2 → **2** | 0 → 0 | 0 → 0 | 0 → 0 |
| Manto Noturno | 155 | 2 → **3** | 0 → 0 | 0 → 0 | 0 → 0 |
| Manto dos Ventos | 235 | 2 → **3** | 0 → 0 | 0 → 0 | 0 → 0 |
| Camisão de Seda Élfica | 390 | 3 → **3** | 1 → 1 | 0 → 0 | 0 → 0 |
| Traje do Véu | 520 | 3 → **4** | 0 → 0 | 0 → 0 | 0 → 0 |
| Manto de Sombras de Dysenai | 1560 | 5 → **5** | 3 → **1** | 0 → 0 | 0 → 0 |
| Túnica do Acólito | 15 | 0 → 0 | 0 → 0 | 1 → **1** | 0 → 0 |
| Vestes de Linho Consagrado | 40 | 0 → 0 | 0 → 0 | 1 → **1** | 0 → 0 |
| Manto da Floresta | 65 | 0 → 0 | 0 → 0 | 2 → **2** | 0 → 0 |
| Capa de Runas | 105 | 0 → 0 | 0 → 0 | 2 → **2** | 0 → **1** |
| Manto Arcano | 155 | 0 → 0 | 0 → 0 | 0 → **2** | 3 → **1** |
| Manto de Musgo | 155 | 0 → 0 | 1 → 1 | 2 → **3** | 0 → 0 |
| Hábito do Penitente | 195 | 0 → 0 | 2 → **1** | 2 → **3** | 0 → 0 |
| Manto do Estudioso | 195 | 0 → 0 | 0 → 0 | 2 → **3** | 0 → 0 |
| Vestimenta do Arquimago | 520 | 0 → 0 | 0 → 0 | 4 → **4** | 0 → 0 |
| Manto Astral de Dysenai | 1560 | 0 → 0 | 0 → 0 | 6 → **5** | 3 → **1** |

**Ajustes de coerência:** Capa de Runas agora tem `+1 Resistência Mágica` (deixa de empatar com o Manto da Floresta, que custa 65 PO); Capa de Dysenai foi corrigida de 1.300 para **1.560 PO** no catálogo.

**Escudos:** os 15 itens seguem iguais (Madeira +1, Torre +3, Casca +2, Cruzado +2, Batalha +3/+1 Res, Espelhado +2, Vidro +4, Mithril +5, Proteção de Dysenai +7; secundários +1; Tomo Guardião 0). O harness confere esse snapshot.

## 3. Cenários — antes → depois

| Cenário | Defesa | Res. | Acerto | Dano/acerto | DPR | Rodadas | Piso 1/3 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Nv 1 pesado — Couro Trabalhado | 18 → 19 | 4 → 3 | 62,5% → 50,0% | 1,17 → 1,50 | 0,73 → 0,75 | 24,7 → 24,0 | 66,7% → 50,0% |
| Nv 1 pesado — Couro Trabalhado + Escudo Madeira | 19 → 20 | 4 → 3 | 50,0% → 37,5% | 1,17 → 1,50 | 0,58 → 0,56 | 30,9 → 32,0 | 66,7% → 50,0% |
| Nv 5 pesado — Cota de Malha | 20 → 22 | 8 → 5 | 83,8% → 62,5% | 5,25 → 8,00 | 4,40 → 5,00 | 9,1 → 8,0 | 16,7% → 0% |
| Nv 5 pesado — Cota + Escudo Torre | 23 → 25 | 8 → 5 | 50,0% → 25,9% | 5,25 → 8,00 | 2,63 → 2,07 | 15,2 → 19,3 | 16,7% → 0% |
| Nv 5 raro — Placas | 20 → 23 | 10 → 6 | 83,8% → 50,0% | 4,25 → 7,00 | 3,56 → 3,50 | 11,2 → 11,4 | 58,3% → 0% |
| Nv 5 raro — Mithril (físico) | 20 → 24 | 8 → 5 | 83,8% → 37,5% | 5,25 → 8,00 | 4,40 → 3,00 | 9,1 → 13,3 | 16,7% → 0% |
| Nv 5 mágico — Mithril (elemental) | 22 → 22 | 7 → 5 | 50,0% → 50,0% | 5,19 → 7,00 | 2,60 → 3,50 | 15,4 → 11,4 | 16,7% → 0% |
| Nv 10 pesado — Placas | 22 → 25 | 11 → 7 | 99,5% → 90,7% | 6,63 → 10,01 | 6,60 → 9,09 | 9,1 → 6,6 | 33,6% → 1,2% |
| Nv 10 pesado — Placas + Escudo Torre | 25 → 27 | 11 → 7 | 90,7% → 74,1% | 6,63 → 10,01 | 6,02 → 7,42 | 10,0 → 8,1 | 33,6% → 1,2% |
| Nv 10 lendário — Capa de Dysenai | 22 → 27 | 13 → 8 | 99,5% → 74,1% | 5,74 → 9,04 | 5,71 → 6,70 | 10,5 → 9,0 | 66,4% → 2,7% |
| Nv 5 Mente — Manto Noturno | 22 → 23 | 1 → 1 | 62,5% → 50,0% | 12,00 → 12,00 | 7,50 → 6,00 | 5,3 → 6,7 | 0% → 0% |
| Nv 10 Mente — Manto de Sombras | 29 → 29 | 5 → 3 | 50,0% → 50,0% | 12,00 → 14,00 | 6,00 → 7,00 | 10,0 → 8,6 | 0% → 0% |
| Nv 5 Espírito — Manto do Estudioso | 24 → 25 | 3 → 3 | 25,9% → 16,2% | 9,00 → 9,00 | 2,33 → 1,46 | 17,1 → 27,4 | 0% → 0% |
| Nv 5 Espírito — Manto Arcano | 22 → 24 | 6 → 4 | 50,0% → 25,9% | 6,03 → 8,00 | 3,01 → 2,07 | 13,3 → 19,3 | 2,8% → 0% |
| Nv 5 Espírito — Capa de Runas | 24 → 24 | 3 → 4 | 25,9% → 25,9% | 9,00 → 8,00 | 2,33 → 2,07 | 17,1 → 19,3 | 0% → 0% |
| Nv 10 Espírito — Manto Astral | 29 → 29 | 6 → 4 | 50,0% → 50,0% | 11,00 → 13,00 | 5,50 → 6,50 | 10,9 → 9,2 | 0,1% → 0% |

## 4. Resumo agregado

| Recorte | Acerto médio | Dano médio/acerto | DPR médio | Rodadas médias | Piso 1/3 médio |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Todos — antes → depois | 63,6% → **48,2%** | 6,60 → **8,38** | 3,99 → **4,17** | 13,68 → **14,60** | 24,7% → **6,6%** |
| Físico — antes → depois | 74,2% → **54,8%** | 5,94 → **8,10** | 4,38 → **4,64** | 13,19 → **13,36** | 34,1% → **9,6%** |
| Mágico — antes → depois | 40,4% → **33,6%** | 8,04 → **9,00** | 3,15 → **3,12** | 14,76 → **17,32** | 3,9% → **0%** |

## 5. Leitura

- **O piso de 1/3 caiu muito:** físico médio **34,1% → 9,6%** (máximo de 66,7% → 50,0%); mágico **3,9% → 0%**. O piso de 1/3 atual continua como fallback.
- **O DPR médio ficou próximo** (+4,4% geral; físico +6,1%; mágico -1,1%), mas a composição mudou: menos acertos, mais dano por acerto. Rodadas médias subiram 13,7 → 14,6 — em parte pelo peso de cenários de baixo DPR, não por aumento uniforme de sobrevivência.
- **Assimetrias para acompanhar:**
  - **Nv 10 pesado (Placas):** DPR **6,60 → 9,09 (+37,7%)** e rodadas **9,1 → 6,6**. Contra ataque de atributo 18, +3 de Defesa derrubam o acerto só de 99,5% para 90,7%, enquanto a Resistência total cai de 11 para 7. No nível alto, o ataque dos monstros cresce mais que a Defesa da armadura.
  - **Nv 5 pesado:** sem escudo o DPR sobe 4,40 → 5,00 (+13,6%); com Escudo Torre o teto +5 faz o DPR cair 2,63 → 2,07 (-21,3%). O efeito da armadura depende muito de o escudo ocupar o teto.
  - **Mithril:** mais forte contra físico (DPR 4,40 → 3,00, -31,8%), mais fraco contra magia (2,60 → 3,50, +34,6%) porque a Resistência Mágica caiu 4 → 2 e ele não dá Defesa Mágica.
  - **Manto Astral:** DPR mágico 5,50 → 6,50 (+18,2%). O antigo +6 de Defesa Mágica já era limitado a +5 na ficha; com o teto, baixar 6 → 5 não compensa a Resistência Mágica 3 → 1.
  - **Manto de Musgo / Manto do Estudioso:** sobem de +2 para +3 de Defesa Mágica e ficam mais fortes; Manto do Estudioso reduz o DPR mágico de 2,33 → 1,46 (-37,3%).
  - **Capa de Runas:** diferenciação funcionou: mesmo preço, +1 Resistência Mágica; DPR 2,33 → 2,07 (-11,2%).
  - **Manto Arcano:** a troca de 3 de Res Mágica por 2 de Def Mágica + 1 de Res Mágica reduziu o DPR de 3,01 → 2,07 (-31,2%); o bônus de Defesa vale mais no 3d6.
- **Leitura geral:** a proposta cumpre o objetivo de reduzir o piso e dar peso à Defesa das armaduras, mas não é neutra em todos os níveis. Antes de fechar, os principais pontos de ajuste são o **Nv 10 pesado** (Res/Defesa de Placas, ataque dos monstros ou escala de Defesa), o **Manto Astral** (Resistência Mágica 1 é pouco para um item lendário) e o efeito do **teto de +5** em armaduras + escudo.

## 6. Ideias futuras registradas

1. **Pacote Base 5:** reduzir a constante da Defesa de 10 para 5; possivelmente restaurar a Resistência natural `÷2` para compensar; reavaliar o teto de +5. Em atributos iguais, o acerto base passaria de 62,5% para 98,1% (3d6 ≥ 5), tornando armadura quase obrigatória e exigindo recalibração de classes sem armadura, monstros e Defesas externas.
2. **Possível remoção do limite explícito de +5:** avaliar depois, em especial junto com os escudos, deixando os próprios valores de Defesa/Resistência dos itens (e preços/raridade) como freio.
3. **Escudos:** revisar em rodada própria; nesta rodada permanecem como estão.

## 7. Reprodução

```sh
WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-armaduras-v400.json npx vitest run tests/playtest/v400-armaduras.test.ts
npm test
npm run build
```
