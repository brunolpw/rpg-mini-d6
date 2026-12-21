# Relatório de Playtest — Proposta v3.9

> **Data:** 19/12/2026
> **Escopo:** avaliar o impacto das mudanças propostas para a v3.9 (dano sem atributo, +3 PV/PP, resistência natural e +1 de Resistência dos monstros) antes de aplicar qualquer alteração ao manual ou ao app.
> **Base:** `docs/mini-d6.md` v3.8, `src/data/gameData.ts` v3.8.
> **Status:** nenhuma regra oficial foi alterada. Foram criados apenas a suíte de simulação e este relatório em `qa/`.
> **Artefatos:**
> - Harness: `tests/playtest/v39-balance.test.ts`
> - Resultados brutos: `qa/playtest-v3.9/resultados.json`

---

## 1. Veredito executivo

| Ponto proposto | Veredito | Recomendação |
| :--- | :--- | :--- |
| **Dano só com os valores descritos (sem atributo)** | **Não viável como regra geral** | **Não aplicar.** Reduz o dano de armas em 67–89% no nível 1 e 75–90% no nível 6, derruba o desempenho contra monstros e cria dominância extrema do Mago no PvP por causa das exceções que ainda somam atributo. |
| **+3 PV e +3 PP na criação** | **Adequado** | Manter. Aumenta a margem de sobrevivência no nível 1 sem distorcer o PvP; o +3 de PP é neutro o suficiente para manter. |
| **Resistência natural `atributo ÷ 3`** | **Funciona com o dano atual, mas é conservador ajustar para `÷ 4`** | Usar **`Corpo ÷ 4`** e **`Espírito ÷ 4`** (arredondado para baixo). Entrega 1–2 no nível 1 e 1–3 no nível 6, preserva o objetivo de resistência natural e reduz o impacto em formas e no PvP. |
| **+1 de Resistência dos monstros** | **Aceitável no pacote equilibrado** | Manter o `Res` único com +1 somente se o dano com atributo for preservado e a natural for `÷ 4`. Com dano sem atributo, o +1 só agrava o problema. |
| **Formas somando resistência natural pelo atributo da forma** | **Atenção** | Com `÷ 3`, a Forma Robusta (Corpo 15) salta de RF 2 para RF 7. Com `÷ 4`, cai para RF 5 (3 natural + 2 da forma), ainda forte, porém menos desproporcional. |

**Conclusão curta:** o pacote funciona bem se **o atributo continuar entrando no dano** (como na v3.8). A mudança de dano sem atributo, isoladamente ou combinada com as demais, quebra o equilíbrio atual: os personagens ficam mais resistentes, mas não conseguem vencer os monstros no ritmo esperado; no PvP, o Mago com *Rajada Mística* (que soma Espírito explicitamente) vence 91,6% no nível 1 e 98,6% no nível 6.

---

## 2. Metodologia

### 2.1 Simulação

- **Tipo:** Monte Carlo com gerador determinístico (`mulberry32`), sementes fixas por confronto para permitir repetição.
- **Rolagens:** 3d6 + atributo; críticos com dois 6, Crítico Caótico com três 6, Falha Crítica com dois 1, Proeza Menor com triplos 2–5; dano com dados, bônus fixo, crítico `+1d6`, mínimo de 1/3 e redução por tipo de dano.
- **PvP:** round-robin entre as 9 classes, 500–800 duelos por par no nível 1 e no nível 6. Iniciativa rolada (`3d6 + Mente`) a cada duelo.
- **PvE 1v1:** cada classe contra monstros reais do bestiário em nível equivalente.
- **PvE em grupo:** grupo de 4 PCs (Guerreiro, Clérigo, Mago e Ladino) contra encontros de Goblins (nível 1) e Ao Ao (nível 6), com foco de fogo dos PCs e alvo aleatório entre os PCs vivos para os monstros.
- **Variantes:** 17 combinações de regras, variando dano (atributo cheio, metade, zero), natural (`÷ 3` ou `÷ 4`) e `Res` de monstro (`+0` ou `+1`).

### 2.2 Builds de referência

- **Nível 1:** builds do `GUIA_PLAYTEST` estendidos às 9 classes; atributos principais entre 10 e 12 no total racial/classe, equipamento de kit inicial.
- **Nível 6:** builds do relatório de balanceamento v3.7 (primário 13, secundário 8, terciário 6; armaduras Cota/Brúnea/Couro; armas e poderes de identidade).
- **PV/PP:** dados médios (`d3 = 2`) + ganhos médios de níveis pares (`+1,5` por nível par, arredondado). O bônus proposto de +3 é aplicado por inteiro em cada pool.
- **Poderes modelados:** ataque principal de cada classe, com bônus fixos relevantes (Fúria, Mestre de Armas, Arma Sagrada, Arquearia, Crítico Aprimorado do Guerreiro). *Rajada Mística* soma Espírito por texto explícito; *Chama Sagrada* usa a regra geral mágica.

### 2.3 Limitações

- Não foram modelados cura, controle, área, posicionamento, cobertura, condições, habilidades especiais dos monstros, itens mágicos além da armadura nem escolhas ótimas de poder.
- O PvP é um **white-room 1v1 sem cura/controle**; serve para detectar distorções causadas pelas regras, não para ranquear classes em mesa real.
- O Ao Ao mantém o ataque básico `3d6 + 3`; a Hidra foi usada com 1 cabeça e sem cura/veneno/crescimento, portanto os resultados contra ela são um piso de dificuldade.
- A variante de 4× Ao Ao é um stress test fora do que o grupo sem cura/controle consegue enfrentar; ela já era 0% de vitória na v3.8 e não deve ser usada isoladamente como diagnóstico.

---

## 3. Resultados

### 3.1 Impacto do dano sem atributo

Dano médio por ação (DPR) contra um monstro de mesmo nível (Goblin no nível 1; Ao Ao no nível 6):

| Classe | Nv 1 v3.8 | Nv 1 v3.9 | Razão | Nv 6 v3.8 | Nv 6 v3.9 | Razão |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bárbaro | 15,26 | 4,96 | 0,33 | 11,39 | 2,27 | 0,20 |
| Guerreiro | 11,43 | 1,50 | 0,13 | 9,06 | 1,62 | 0,18 |
| Paladino | 11,44 | 1,54 | 0,13 | 8,68 | 1,43 | 0,16 |
| Mago | 9,67 | 8,65 | 0,89 | 7,47 | 6,53 | 0,87 |
| Druida | 10,47 | 1,18 | 0,11 | 6,66 | 1,09 | 0,16 |
| Clérigo | 10,51 | 1,58 | 0,15 | 11,86 | 1,22 | 0,10 |
| Ladino | 12,35 | 2,29 | 0,19 | 8,56 | 1,39 | 0,16 |
| Ranger | 11,53 | 1,58 | 0,14 | 9,59 | 1,74 | 0,18 |
| Bardo | 10,47 | 1,17 | 0,11 | 3,55 | 0,88 | 0,25 |

**Leitura:**
- O Mago é o único que quase não perde dano (razão 0,87–0,89), porque *Rajada Mística* diz expressamente “soma Espírito”.
- Todas as classes de arma caem para 11–33% do DPR original no nível 1 e 10–25% no nível 6.
- No nível 6, o Guerreiro com Espada (`1d3 + 1` + Mestre de Armas 2) passa a causar `1d3 + 3` (4–6 antes da resistência) contra criaturas com `Res 9–10`; o dano final fica perto do mínimo de 1/3 e o combate se arrasta.

### 3.2 PvE — encontros em grupo

Grupo de 4 PCs (Guerreiro, Clérigo, Mago, Ladino), 400 duelos por encontro:

| Encontro | v3.8 | v3.9 proposta | v3.9 com atributo + `+3` + natural `÷ 4` + `Res +1` | v3.9 metade do atributo + natural `÷ 4` + `Res +1` |
| :--- | ---: | ---: | ---: | ---: |
| 4 PCs vs 2× Goblin | 100% / 1,2 rod. | 100% / 2,7 rod. | 100% / 1,3 rod. | 100% / 2,0 rod. |
| 4 PCs vs 4× Goblin | 100% / 2,4 rod. | 99% / 5,5 rod. | 100% / 2,3 rod. | 100% / 3,4 rod. |
| 4 PCs vs 2× Ao Ao | 73,5% / 6,1 rod. | 0% / 9,8 rod. | 97,0% / 6,2 rod. | 5,5% / 10,4 rod. |
| 4 PCs vs 4× Ao Ao | 0% / 3,5 rod. | 0% / 4,9 rod. | 0% / 5,1 rod. | 0% / 4,7 rod. |

**Leitura:** a proposta de dano sem atributo transforma o encontro médio de nível 6 (2× Ao Ao) de 73,5% de vitória em **0%**. Mesmo reduzindo o atributo pela metade, o grupo só vence 5,5% — a perda de dano é grande demais para ser compensada pela durabilidade extra.

### 3.3 PvE 1v1 (resumo)

- **Nível 1, contra Goblin:** a v3.8 vence entre 86% (Mago/Clérigo) e ~100% (Bárbaro/Guerreiro) em 1–2 rodadas. Na proposta v3.9, as classes de arma continuam vencendo no nível 1, mas levam 6–10 rodadas (ex.: Guerreiro 95,4% em 9,7 rodadas; Druida cai para 46,6%; Clérigo 33,6%; Bardo 24,9%).
- **Nível 6, contra Hidra de 1 cabeça:** a v3.8 vence com Bárbaro/Guerreiro/Paladino/Clérigo em 91–97% (6,5–9 rodadas). Na proposta v3.9, todos caem para 0–7,3%, com Guerreiro/Paladino gastando ~27 rodadas para vencer apenas 1–2% das vezes.
- **Nível 6, contra Ao Ao:** a v3.8 já é letal em 1v1 (0–8%); a proposta mantém 0%.

### 3.4 PvP — round-robin 9 classes

Média de vitória contra as outras 8 classes (500 duelos por par):

| Classe | Nv 1 v3.8 | Nv 1 v3.9 | Nv 6 v3.8 | Nv 6 v3.9 |
| :--- | ---: | ---: | ---: | ---: |
| Bárbaro | 86,5% | 89,1% | 75,3% | 72,5% |
| Guerreiro | 76,2% | 62,7% | 74,5% | 60,6% |
| Paladino | 79,9% | 67,5% | 76,4% | 61,6% |
| Mago | 38,8% | **91,5%** | 38,7% | **98,5%** |
| Druida | 31,3% | 24,4% | 24,7% | 23,7% |
| Clérigo | 16,3% | 37,4% | 56,5% | 72,1% |
| Ladino | 40,8% | 12,2% | 34,4% | 16,9% |
| Ranger | 42,0% | 40,6% | 63,4% | 39,7% |
| Bardo | 38,2% | 24,7% | 6,1% | 4,6% |

**Leitura:** a proposta de dano sem atributo **piora a disparidade**:
- Nível 1: a diferença entre a melhor e a pior classe sobe de 70,2 para 79,3 pontos percentuais; Mago vai de 38,8% para 91,5%; Ladino cai de 40,8% para 12,2%.
- Nível 6: a diferença sobe de 70,3 para 93,9 pontos; Mago vai de 38,7% para 98,5%; Bardo cai para 4,6%.
- O motivo é direto: *Rajada Mística* continua somando Espírito cheio, enquanto as armas das outras classes perdem o atributo. Se as exceções de atributo são removidas, o Mago cai para 14,1%/30,3%, mas o Clérigo sobe para 93,0% no nível 6 — ou seja, o problema é estrutural, não apenas uma exceção.

**Duração média dos duelos:** v3.8 ~1,2–1,5 rodada; proposta ~6,7–8,9 rodadas. A mudança multiplica a duração por ~5–6× e aumenta muito a variância.

### 3.5 Comparação de variantes

| Variante | PvE 1v1: vitória média / rodadas | 4 PCs vs 2× Ao Ao | PvP Nv 1: spread / Mago | PvP Nv 6: spread / Mago |
| :--- | ---: | ---: | ---: | ---: |
| v3.8 atual | 60,9% / 3,2 | 73,5% / 6,1 | 0,693 / 38,4% | 0,692 / 38,4% |
| v3.8 + +3 PV/PP | 63,0% / 3,4 | 87,0% / 5,9 | 0,634 / 28,6% | 0,674 / 35,4% |
| v3.8 + +3 + natural ÷3 (sem +1 Res) | 69,3% / 3,9 | 98,5% / 5,2 | 0,626 / 18,1% | 0,721 / 46,0% |
| v3.8 + +3 + natural ÷4 (sem +1 Res) | 67,9% / 3,7 | 97,0% / 5,5 | 0,605 / 19,7% | 0,756 / 39,9% |
| v3.8 + natural ÷3 + Res +1 (sem +3) | 64,4% / 3,9 | 88,0% / 6,6 | 0,631 / 36,1% | 0,758 / 30,1% |
| v3.8 + natural ÷4 + Res +1 (sem +3) | 63,9% / 3,7 | 85,0% / 6,5 | 0,657 / 39,3% | 0,753 / 29,4% |
| **v3.9 com atributo + +3 + natural ÷3 + Res +1** | **67,3% / 4,1** | **96,5% / 6,3** | **0,646 / 17,8%** | **0,739 / 47,6%** |
| **v3.9 com atributo + +3 + natural ÷4 + Res +1** | **66,4% / 3,9** | **97,0% / 6,2** | **0,594 / 19,8%** | **0,745 / 39,5%** |
| v3.9 sem atributo (proposta completa) | 41,7% / 8,2 | 0% / 9,8 | 0,792 / 91,6% | 0,942 / 98,6% |
| Só dano sem atributo (sem +3, natural ou Res+1) | 33,2% / 5,8 | 0,5% / 6,5 | 0,764 / 80,8% | 0,863 / 92,7% |
| Sem atributo, natural ÷4, sem Res+1, sem exceções | 38,9% / 7,5 | 0% / 9,0 | 0,836 / 14,1% (Clérigo 36,8%) | 0,873 / 30,3% (Clérigo 93,0%) |
| Metade do atributo + +3 + natural ÷4 + Res +1 | 55,3% / 5,5 | 5,0% / 10,4 | 0,656 / 28,4% | 0,864 / 39,9% (Clérigo 89,6%) |

**Leitura das variantes:**
- **+3 PV/PP** isolado melhora a sobrevivência sem aumentar a duração de forma preocupante; é o ajuste mais seguro do pacote.
- **Natural ÷4** e **÷3** com dano por atributo produzem resultados parecidos; `÷4` é ligeiramente mais conservador no PvP e nas formas, e evita que atributos 4–5 no nível 1 recebam 2 pontos de redução.
- **+1 Res dos monstros** aumenta ~0,2–0,4 rodada em encontros e reduz ~1–2 pontos percentuais de vitória; com o pacote de atributo + natural `÷4` é um contrapeso razoável, não um problema.
- **Dano sem atributo** é o único ponto que desloca o jogo de forma estrutural: em todas as variantes testadas em que ele aparece, o desempenho em PvE e o equilíbrio em PvP pioram muito.

### 3.6 Resistência natural em formas — caso da Forma Robusta

Na Forma Selvagem Robusta (nível 6): Corpo 15, `Res 2` próprio da forma, Defesa 16 + metade do nível (3) = 19, 22 PV temporários.

| Regra | RF natural da forma | RF total (natural + `Res 2` da forma) | Dano médio da mordida da Hidra 1 cabeça (`2d3 + 2`) | Dano médio do Ao Ao (`3d6 + 3`) |
| :--- | ---: | ---: | ---: | ---: |
| v3.8 (sem natural) | 0 | 2 | 4,0 | 11,5 |
| Natural `÷ 3` | 5 | **7** | ~1,7 | ~6,6 |
| Natural `÷ 4` | 3 | **5** | ~1,8 | ~8,2 |

A Forma Robusta ganha muita sobrevivência física em qualquer das fórmulas; `÷ 4` reduz o salto de +5 para +3 de redução natural, mantendo o bônus da forma relevante sem deixá-la quase imune a ataques físicos de nível 6 (a Hidra de 1 cabeça tem o dano mínimo de 1/3 quase sempre acionado).

---

## 4. Recomendação final antes de aplicar a v3.9

### Pacote recomendado (equilibrado nos testes)

1. **Dano:** manter o atributo no dano como na v3.8, apenas ajustando a clareza do texto (o que já era o pedido original). Não adotar “dano só com os valores descritos”.
2. **PV/PP:** aplicar **+3 PV e +3 PP** fixos na criação (todas as classes), mantendo a progressão normal.
3. **Resistência natural:** aplicar `Corpo ÷ 4` para RF natural e `Espírito ÷ 4` para RM natural, arredondando para baixo, como categoria separada que soma com armadura, escudo, itens e o maior bônus de poder/traço.
4. **Monstros:** manter `Res` único e somar **+1** em todas as criaturas, faixas do gerador e tiers do app.
5. **Formas e invocações:** usar os atributos ativos da forma (com `÷ 4`, a Forma Robusta fica em RF natural 3 + 2 da forma = 5) e manter a regra de que criaturas sem atributos no bloco usam apenas os valores listados.
6. **Poderes “ignora armadura”:** sem alteração, conforme decidido.

### Se o dano sem atributo for obrigatório

Não recomendo aplicar a v3.9 com essa regra sem uma recalibração ampla e separada, incluindo pelo menos:
- revisão de **todas** as armas e poderes de dano (dados e bônus fixos) para não perderem a escala de nível;
- remoção ou conversão das exceções “soma Espírito/Mente” (*Rajada Mística*, *Funda*, *Bordão Místico*) em bônus fixos equivalentes;
- revisão do dano de monstros (hoje `Atk` já inclui atributo) e/ou de seus PV/Res;
- nova rodada de playtest com essas bases.

Sem isso, a regra de dano sem atributo não entrega o objetivo de “mais durabilidade com combate justo”: ela apenas alonga os combates e concentra o poder no Mago e nas exceções que mantêm atributo no dano.

---

## 5. Arquivos e rastreabilidade

- `tests/playtest/v39-balance.test.ts` — suíte reproduzível (Vitest) com 18 perfis de PC, 4 monstros, PvP round-robin, PvE 1v1, encontros em grupo e 17 variantes de regras.
- `qa/playtest-v3.9/resultados.json` — saída completa das simulações (matrizes PvP, PvE, encontros em grupo e variantes).
- Nenhuma alteração foi feita em `docs/mini-d6.md`, `docs/DESIGN.md`, `src/data/*`, MCP ou testes oficiais de regras.
