# Relatório de Playtest — v3.9 Cenário B

> **Data:** 19/12/2026
> **Escopo:** avaliar o cenário B da v3.9 — dano somando atributo, **+5 PV/PP**, resistência natural `atributo ÷ 2` (arredondando para baixo), `atributo ÷ 4` como alternativa e **+1 de Resistência dos monstros** — sem aplicar nenhuma regra oficial.
> **Base:** `docs/mini-d6.md` v3.8, `src/data/gameData.ts` v3.8.
> **Status:** nenhuma regra oficial foi alterada. A versão do projeto continua **3.8.0**.
> **Artefatos:**
> - Harness: `tests/playtest/v39-balance.test.ts` (novo bloco do cenário B)
> - Resultados brutos: `qa/playtest-v3.9/resultados-cenario-b.json`
> - Relatório anterior (cenário com dano sem atributo): `qa/playtest-v3.9/RELATORIO_PLAYTEST_V3.9.md`

---

## 1. Veredito executivo

| Ponto do cenário B | Veredito | Recomendação |
| :--- | :--- | :--- |
| **Dano somando atributo** | **Adequado** | Manter a fórmula da v3.8. O +1 de `Res` dos monstros reduz o DPR efetivo em apenas 6–14%, sem quebrar a escala das classes de arma. |
| **+5 PV e +5 PP** | **Adequado e principal alavanca de resistência** | Manter. Aumenta a sobrevivência sem alongar excessivamente os combates e sem criar outlier de classe no PvP. |
| **Resistência natural `÷ 2`** | **Funciona, mas superdimensiona a defesa em alguns pontos** | Viável se o objetivo for durabilidade bem generosa. No nível 6, o Clérigo vira topo isolado no PvP (77,1%) e a Forma Robusta chega a RF total 9. |
| **Resistência natural `÷ 4` (alternativa)** | **Mais equilibrada para o pacote** | **Recomendada.** Entrega quase o mesmo ganho de equilíbrio no PvP de nível 1 (`spread` 0,552 vs. 0,549 do `÷ 2`) com defesa menos extrema, rodadas menores e menos distorção no nível 6. |
| **+1 de Resistência dos monstros** | **Aceitável como contrapeso** | Manter. No pacote completo com `÷ 4`, reduz a vitória média em PvE de 69,8% para 67,6% e o grupo vs. 2× Ao Ao de 100% para 98,5%, sem gerar novo problema estrutural. |
| **Formas usando atributos ativos** | **Atenção ao `÷ 2`** | Com `÷ 2`, a Forma Robusta (Corpo 15) fica com RF natural 7 + 2 da forma = **RF 9**. Com `÷ 4`, fica **RF 5**, ainda forte e menos próxima de imunidade. |

**Conclusão curta:** o cenário B **atinge o objetivo** de deixar os personagens mais resistentes e aumentar a janela de defesa/contra-ataque sem repetir o colapso do dano sem atributo. O pacote mais equilibrado é **atributo no dano + `+5` PV/PP + resistência natural `÷ 4` + `Res +1` nos monstros**. O `÷ 2` é jogável, mas dá um salto de durabilidade bem maior do que o necessário; no nível 1 o ganho adicional de `spread` sobre o `÷ 4` é praticamente nulo.

---

## 2. Metodologia

- **Simulação:** Monte Carlo determinístico (`mulberry32`) com sementes fixas por confronto.
- **Rolagens:** 3d6 + atributo; críticos com dois 6, Crítico Caótico com três 6, Falha Crítica com dois 1, Proeza Menor com triplos 2–5; dano com dados, bônus fixo, crítico `+1d6`, mínimo de 1/3 e redução por tipo de dano.
- **PvP:** round-robin entre as 9 classes, 500 duelos por par nas matrizes principais e 200 por par nos resumos de variantes. Iniciativa rolada (`3d6 + Mente`) a cada duelo.
- **PvE 1v1:** cada classe contra monstros reais do bestiário em nível equivalente (700 trials por confronto nas matrizes principais).
- **PvE em grupo:** grupo de 4 PCs (Guerreiro, Clérigo, Mago e Ladino) contra Goblins (nível 1) e Ao Ao (nível 6), 400 batalhas por encontro; foco de fogo dos PCs e alvo aleatório entre PCs vivos para os monstros.
- **Resistência natural do cenário B:** `RF natural = floor(Corpo ÷ d)` e `RM natural = floor(Espírito ÷ d)`, com `d = 2` no cenário principal e `d = 4` na alternativa. Soma como categoria separada com armadura/escudo/itens e com o bônus de poder/traço já embutido na redução base. Também foram coletados `d = 3` como ponto intermediário de comparação.
- **Resistência dos monstros:** `Res = Res da ficha + 1`, aplicada igualmente a dano físico e mágico; danos Psíquico e Radiante usam metade da Resistência, conforme a regra vigente.
- **Variantes testadas:** 13 combinações, isolando `+5 PV/PP`, natural `÷ 2`, `÷ 3`, `÷ 4` e `Res +1`.
- **Limitações:** não foram modelados cura, controle, área, posicionamento, condições, habilidades especiais dos monstros, itens mágicos além da armadura nem escolhas ótimas de poder. O PvP é um **white-room 1v1 sem cura/controle**. As formas do Druida foram avaliadas analiticamente (não entram no loop de combate).

---

## 3. Resultados

### 3.1 Ficha dos personagens — PV, PP e reduções

O bônus de **+5 PV e +5 PP** é aplicado por inteiro em todos os perfis. As reduções abaixo já incluem armadura/poder da v3.8 somados à resistência natural.

#### Nível 1

| Classe | PV v3.8 → B | PP v3.8 → B | RF base → `÷2` → `÷4` | RM base → `÷2` → `÷4` | Ações p/ cair vs. Goblin: base → `÷2` → `÷4` |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Bárbaro | 15 → 20 | 7 → 12 | 2 → 7 → 4 | 0 → 2 → 1 | 13,6 → 32,7 → 27,2 |
| Guerreiro | 15 → 20 | 7 → 12 | 2 → 7 → 4 | 0 → 2 → 1 | 17,2 → 40,8 → 34,7 |
| Paladino | 15 → 20 | 11 → 16 | 1 → 6 → 3 | 0 → 4 → 2 | 14,4 → 38,6 → 28,0 |
| Mago | 7 → 12 | 15 → 20 | 0 → 2 → 1 | 0 → 5 → 2 | 4,1 → 10,8 → 8,8 |
| Druida | 9 → 14 | 15 → 20 | 0 → 3 → 1 | 0 → 5 → 2 | 5,3 → 16,5 → 10,7 |
| Clérigo | 9 → 14 | 15 → 20 | 1 → 4 → 2 | 0 → 5 → 2 | 3,6 → 11,4 → 7,3 |
| Ladino | 10 → 15 | 8 → 13 | 0 → 3 → 1 | 0 → 2 → 1 | 3,4 → 10,9 → 6,3 |
| Ranger | 10 → 15 | 8 → 13 | 2 → 5 → 3 | 0 → 2 → 1 | 5,1 → 13,3 → 9,7 |
| Bardo | 10 → 15 | 10 → 15 | 1 → 4 → 2 | 0 → 3 → 1 | 3,9 → 12,7 → 7,7 |

**Leitura nível 1:**
- O dano esperado do Goblin por ação cai **35–53%** com `÷ 2` e **19–32%** com `÷ 4`. Combinado ao +5 PV, o número de ações do monstro para derrubar um PC sobe **2,4–3,2×** com `÷ 2` e **1,9–2,6×** com `÷ 4`.
- As classes mais frágeis (Mago, Clérigo, Ladino, Bardo) saem de 3–4 ações para cair e vão para 11–16 ações com `÷ 2` ou 6–9 com `÷ 4`. É exatamente o efeito de "mais oportunidade para defesa e contra-ataque" no início, sem depender de cura.

#### Nível 6

| Classe | PV v3.8 → B | PP v3.8 → B | RF base → `÷2` → `÷4` | RM base → `÷2` → `÷4` | Ações p/ cair vs. Ao Ao: base → `÷2` → `÷4` |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Bárbaro | 23 → 28 | 14 → 19 | 6 → 12 → 9 | 0 → 3 → 1 | 3,8 → 7,8 → 6,7 |
| Guerreiro | 23 → 28 | 14 → 19 | 6 → 12 → 9 | 0 → 3 → 1 | 4,4 → 9,5 → 7,4 |
| Paladino | 23 → 28 | 16 → 21 | 6 → 12 → 9 | 0 → 4 → 2 | 4,4 → 9,3 → 7,4 |
| Mago | 14 → 19 | 23 → 28 | 0 → 3 → 1 | 0 → 6 → 3 | 1,4 → 2,3 → 2,0 |
| Druida | 15 → 20 | 23 → 28 | 1 → 4 → 2 | 0 → 6 → 3 | 1,6 → 2,7 → 2,2 |
| Clérigo | 16 → 21 | 23 → 28 | 6 → 10 → 8 | 0 → 6 → 3 | 2,1 → 4,5 → 3,6 |
| Ladino | 17 → 22 | 15 → 20 | 2 → 6 → 4 | 0 → 3 → 1 | 1,5 → 3,0 → 2,4 |
| Ranger | 17 → 22 | 15 → 20 | 4 → 8 → 6 | 0 → 3 → 1 | 1,8 → 3,8 → 3,0 |
| Bardo | 15 → 20 | 20 → 25 | 2 → 5 → 3 | 0 → 5 → 2 | 1,4 → 2,4 → 2,0 |

**Leitura nível 6:** o `÷ 2` quase dobra a resistência dos tanques (RF 12) e aumenta as ações para cair em ~2×; o `÷ 4` entrega ~50–70% mais ações para cair. Contra o Ao Ao, o dano por ação cai 19–44% com `÷ 2` e 4–30% com `÷ 4` — os tanques ganham muito mais que os conjuradores, que já tinham pouca armadura.

### 3.2 DPR contra monstros (dano somando atributo + `Res +1`)

O `+1` de Resistência dos monstros reduz o dano efetivo por ação em **6–14%** na maioria das classes; o Clérigo no nível 1 não cai porque a Resistência ímpar do Goblin mantém o mesmo `floor(Res ÷ 2)` para dano radiante.

| Classe | DPR nv 1 v3.8 | DPR nv 1 B | Razão | DPR nv 6 v3.8 | DPR nv 6 B | Razão |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bárbaro | 15,17 | 14,25 | 0,94 | 11,31 | 10,27 | 0,91 |
| Guerreiro | 11,45 | 10,52 | 0,92 | 9,19 | 8,25 | 0,90 |
| Paladino | 11,50 | 10,50 | 0,91 | 8,74 | 7,82 | 0,89 |
| Mago | 9,61 | 8,68 | 0,90 | 7,39 | 6,60 | 0,89 |
| Druida | 10,45 | 9,60 | 0,92 | 6,78 | 5,80 | 0,86 |
| Clérigo | 10,52 | 10,53 | 1,00 | 11,79 | 10,99 | 0,93 |
| Ladino | 12,47 | 11,56 | 0,93 | 8,63 | 7,70 | 0,89 |
| Ranger | 11,43 | 10,49 | 0,92 | 9,57 | 8,78 | 0,92 |
| Bardo | 10,52 | 9,55 | 0,91 | 3,58 | 3,28 | 0,92 |

Os valores com `÷ 4` são praticamente idênticos aos do `÷ 2`, pois a resistência natural do alvo não altera o ataque do PC; a diferença de DPR vem só do `Res +1` do monstro.

### 3.3 PvE 1v1

Médias por nível (18 confrontos por nível, 700 trials cada):

| Nível | v3.8: vitória / rodadas | B `÷ 2`: vitória / rodadas | B `÷ 4`: vitória / rodadas |
| :--- | ---: | ---: | ---: |
| Nível 1 (Rato Gigante e Goblin) | 96,5% / 1,6 | 99,3% / 1,8 | 99,4% / 1,8 |
| Nível 6 (Hidra 1 cabeça e Ao Ao) | 25,1% / 4,7 | 45,9% / 7,3 | 35,7% / 6,4 |

Destaques:
- **Nível 1:** as piores classes contra o Goblin na v3.8 eram Mago (86,4%), Clérigo (86,6%) e Druida (90,6%); com `÷ 2` vão para 98,7%, 98,9% e 99,4%, e com `÷ 4` para 98,3%, 99,1% e 98,4%. As demais já estavam em 95–100%.
- **Nível 6 contra Ao Ao:** o `÷ 2` dá sobrevida real aos marciais — Bárbaro 7,7% → 68,6% (4,4 → 7,1 rodadas), Guerreiro 8,1% → 63,0% (5,3 → 8,5) e Paladino 5,7% → 52,6% (5,2 → 8,8). Com `÷ 4`, os mesmos ficam em 40,1%, 33,9% e 26,4%, ainda uma melhora grande, porém sem transformar o Ao Ao em alvo fácil em 1v1. As classes frágeis continuam abaixo de 1% contra o Ao Ao.
- **Nível 6 contra Hidra (1 cabeça):** tanques seguem vencendo (~95–98%) com 1 rodada a mais. O `÷ 2` eleva bastante Ladino (0,4% → 86,0%) e Ranger (47,9% → 94,1%); com `÷ 4` eles ficam em 53,7% e 92,7%. Mago e Druida melhoram com `÷ 2` (22,6% e 42,0%), mas continuam baixos com `÷ 4` (3,4% e 3,7%) — a Hidra segue sendo um teste duro para conjuradores sem controle/cura no modelo.

### 3.4 Encontros em grupo (4 PCs: Guerreiro, Clérigo, Mago e Ladino)

400 batalhas por encontro:

| Encontro | v3.8: vitória / rodadas / sobreviventes | B `÷ 2` | B `÷ 4` |
| :--- | ---: | ---: | ---: |
| 4 PCs vs. 2× Goblin | 100% / 1,2 / 4,0 | 100% / 1,3 / 4,0 | 100% / 1,2 / 4,0 |
| 4 PCs vs. 4× Goblin | 100% / 2,4 / 3,7 | 100% / 2,3 / 4,0 | 100% / 2,4 / 4,0 |
| 4 PCs vs. 2× Ao Ao | 72,8% / 6,2 / 1,7 | 99,8% / 5,4 / 3,3 | 98,5% / 5,9 / 2,9 |
| 4 PCs vs. 4× Ao Ao | 0% / 3,5 / 0,0 | 0,8% / 7,1 / 0,0 | 0% / 5,5 / 0,0 |

**Leitura:** o encontro médio de nível 6 (2× Ao Ao) deixa de ser uma moeda de três resultados (72,8%) e passa a ser quase automático, com o grupo terminando com 2,9–3,3 sobreviventes em vez de 1,7. Ao mesmo tempo, 4× Ao Ao continua inviável. Isso mostra que o pacote **não cria uma curva suave de dificuldade** entre 2 e 4 monstros: ele empurra o 2× para o lado "muito confortável" e mantém o 4× como TPK. Se a mesa quiser desafio de nível 6, provavelmente vai precisar de encontros intermediários ou de ajuste futuro nos monstros.
- No nível 1, o resultado de vitória já era 100%; o ganho aparece em sobreviventes (4× Goblin: 3,7 → 4,0) e em PvE 1v1. A resistência extra não torna o combate em grupo mais lento porque os Goblins continuam caindo em 1–2 golpes.

### 3.5 PvP — round-robin 9 classes (500 duelos por par)

Média de vitória contra as outras 8 classes:

| Classe | Nv 1 v3.8 | Nv 1 B `÷2` | Nv 1 B `÷4` | Nv 6 v3.8 | Nv 6 B `÷2` | Nv 6 B `÷4` |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Bárbaro | 86,5% | 85,1% | 80,2% | 75,3% | 75,4% | 76,8% |
| Guerreiro | 76,2% | 74,7% | 73,3% | 74,5% | 68,3% | 71,3% |
| Paladino | 79,9% | 77,8% | 69,0% | 76,4% | 72,8% | 72,2% |
| Mago | 38,8% | 31,7% | 25,0% | 38,7% | 52,6% | 53,1% |
| Druida | 31,3% | 37,5% | 39,3% | 24,7% | 27,3% | 32,8% |
| Clérigo | 16,3% | 30,2% | 29,7% | 56,5% | **77,1%** | 58,3% |
| Ladino | 40,8% | 35,4% | 41,8% | 34,4% | 26,8% | 26,3% |
| Ranger | 41,9% | 44,1% | 52,7% | 63,4% | 47,0% | 55,5% |
| Bardo | 38,2% | 33,5% | 39,1% | 6,1% | 2,8% | 3,7% |

| Métrica | Nv 1 v3.8 | Nv 1 B `÷2` | Nv 1 B `÷4` | Nv 6 v3.8 | Nv 6 B `÷2` | Nv 6 B `÷4` |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `spread` (maior − menor) | 0,702 | **0,549** | **0,552** | 0,703 | 0,743 | 0,731 |
| Rodadas médias | 1,2 | 2,1 | 1,8 | 1,5 | 2,5 | 2,3 |
| Empates | 0 | 0 | 0 | 0 | 0 | 0 |

**Leitura:**
- **Nível 1:** os dois divisores melhoram muito a dispersão (de 70,2 p.p. para ~55 p.p.) e quase dobram a duração dos duelos (1,2 → 1,8–2,1 rodadas), criando de fato espaço para defesa e contra-ataque. O `÷ 2` e o `÷ 4` empatam praticamente no `spread`; o `÷ 4` é 0,1 rodada mais rápido.
- **Nível 6:** o `÷ 4` mantém a dispersão mais próxima da v3.8 (0,731 vs. 0,703) e evita o pico do Clérigo. Com `÷ 2`, o Clérigo salta de 56,5% para **77,1%**, virando o topo isolado, porque ganha muita RM natural (6), muita RF somada à Cota (10) e continua usando dano radiante que só enfrenta metade da Resistência Mágica. O Bardo permanece muito fraco nos dois cenários (2,8–3,7%) — um problema anterior que o cenário B não resolve.
- O Mago sobe no nível 6 (38,7% → ~53%) porque a Rajada Mística soma Espírito cheio; não vira outlier como no cenário de dano sem atributo, mas o `÷ 4` o mantém em 53,1% com dispersão menor.

### 3.6 Decomposição das variantes (200 trials por confronto)

| Variante | PvE 1v1: vitória / rodadas | 4 PCs vs. 2× Ao Ao | PvP Nv 1: `spread` / Mago | PvP Nv 6: `spread` / Mago |
| :--- | ---: | ---: | ---: | ---: |
| v3.8 atual | 60,9% / 3,2 | 73,5% / 6,1 | 0,693 / 38,4% | 0,692 / 38,4% |
| + `+5` PV/PP | 64,2% / 3,5 | 92,5% / 5,5 | 0,594 / 19,3% | 0,701 / 48,6% |
| + natural `÷2` | 69,4% / 3,9 | 99,5% / 5,3 | 0,601 / 24,8% | 0,751 / 31,9% |
| + natural `÷4` | 65,6% / 3,5 | 90,5% / 5,9 | 0,659 / 38,6% | 0,741 / 28,7% |
| + `Res +1` monstro | 60,0% / 3,3 | 53,5% / 6,5 | 0,681 / 41,3% | 0,722 / 38,8% |
| natural `÷2` + `Res +1` | 66,8% / 4,1 | 96,5% / 6,1 | 0,605 / 23,4% | 0,764 / 33,6% |
| natural `÷4` + `Res +1` | 63,9% / 3,7 | 85,0% / 6,5 | 0,657 / 39,3% | 0,753 / 29,4% |
| **Cenário B `/2` completo** | **72,5% / 4,5** | **99,5% / 5,5** | **0,536 / 30,9%** | **0,740 / 52,6%** |
| Cenário B `/2` sem `Res +1` | 74,5% / 4,2 | 100% / 4,9 | 0,574 / 32,8% | 0,738 / 52,8% |
| Cenário B `/3` completo | 69,1% / 4,3 | 99,5% / 5,6 | 0,567 / 25,9% | 0,726 / 54,4% |
| Cenário B `/3` sem `Res +1` | 70,9% / 4,0 | 99,0% / 5,0 | 0,584 / 25,2% | 0,716 / 55,0% |
| **Cenário B `/4` completo** | **67,6% / 4,1** | **98,5% / 5,9** | **0,557 / 25,0%** | **0,723 / 52,1%** |
| Cenário B `/4` sem `Res +1` | 69,8% / 3,8 | 100% / 5,0 | 0,546 / 25,2% | 0,716 / 52,7% |

**Leitura das variantes:**
- **`+5` PV/PP isolado** é o componente mais seguro: sobe a vitória média em PvE de 60,9% para 64,2% sem aumentar as rodadas de nível 1, melhora o `spread` de PvP no nível 1 (0,693 → 0,594) e reduz o Mago para 19,3%. No nível 6, o Mago sobe para 48,6% e o spread fica praticamente igual.
- **Resistência natural** é o componente que mais aumenta a sobrevivência; `÷ 2` e `÷ 4` já entregam ganho grande isoladamente. `÷ 3` fica entre os dois, sem vantagem clara sobre `÷ 4`.
- **`Res +1` isolado** parece duro no grupo contra 2× Ao Ao (73,5% → 53,5%) porque a v3.8 está numa região de fronteira: o +1 cruza o limiar do dano mínimo em vários golpes. Dentro do cenário B, com o grupo já bem acima de 98%, o `Res +1` funciona como freio suave (98,5% → cai ~1,5 p.p. no `/4`), sem criar distorção.
- **`÷ 2` vs. `÷ 4`:** o `/2` só supera o `/4` de forma relevante em durabilidade absoluta e no PvP de nível 6 do Mago; no `spread` de nível 1 a diferença é 0,003 (ruído de amostragem). O `/4` tem dispersão melhor no nível 6, evita o pico do Clérigo, rodadas menores e formas menos extremas.

### 3.7 Forma Selvagem Robusta (Druida nível 6) — avaliação analítica

Forma Robusta: Corpo 15, `Res 2` próprio da forma, Defesa 16 + 3 = 19, 22 PV temporários.

| Regra | RF natural (Corpo 15) | RF total (natural + 2 da forma) | Dano médio da Hidra 1 cabeça (`2d3+2`) | Dano médio do Ao Ao (`3d6+3`) |
| :--- | ---: | ---: | ---: | ---: |
| v3.8 (sem natural) | 0 | 2 | 4,00 | 11,50 |
| Natural `÷ 2` | 7 | **9** | ~1,67 | ~5,15 |
| Natural `÷ 4` | 3 | **5** | ~1,78 | ~8,50 |

Com `÷ 2`, a forma fica com RF 9: contra a Hidra de 1 cabeça o dano cai quase sempre para o mínimo de 1/3, e contra o Ao Ao a redução é de 40% do dano bruto. Com `÷ 4`, a RF total 5 ainda é muito relevante (a Hidra também cai para perto do mínimo por causa do piso de 1/3), mas o Ao Ao continua causando dano significativo (~8,5 por golpe). Para uma transformação de nível 6, `÷ 4` preserva o conceito de resistência natural sem beirar imunidade a ataques físicos de monstros menores.

---

## 4. Recomendação para a v3.9

### Pacote recomendado (cenário B com `÷ 4`)

1. **Dano:** manter a fórmula da v3.8, somando atributo normalmente (sem alterar textos de poderes; “Ignora armadura” segue como está).
2. **PV e PP:** aplicar **+5 PV e +5 PP** fixos na criação em todas as classes.
3. **Resistência natural:** aplicar **`Corpo ÷ 4`** para RF natural e **`Espírito ÷ 4`** para RM natural, sempre arredondando para baixo, como categoria separada que soma com armadura, escudo, itens e o maior bônus de poder/traço.
4. **Monstros:** manter `Res` único e somar **+1** em todas as criaturas, faixas do gerador e tiers do app.
5. **Formas e invocações:** usar os atributos ativos da forma. Com `÷ 4`, a Forma Robusta fica em RF natural 3 + 2 da forma = 5. Criaturas sem atributos no bloco continuam usando apenas os valores listados.

### Por que não `÷ 2` como padrão

O `÷ 2` **funciona** e entrega combates mais longos: no nível 1, o `spread` de PvP fica em 0,549 contra 0,552 do `÷ 4` e as ações para derrubar um PC quase triplicam. Porém:
- aumenta pouco o equilíbrio de PvP de nível 1 em relação ao `÷ 4`;
- no nível 6, torna o Clérigo um outlier de 77,1% e deixa os tanques com RF 12 (quase o dobro da v3.8);
- eleva a Forma Robusta a RF total 9, distorcendo formas e encontros;
- não resolve a curva de encontros (2× Ao Ao já vai a 99,8% e 4× Ao Ao continua 0,8%).

Se a mesa quiser um tom **mais heroico e resistente**, `÷ 2` é uma opção válida, mas eu o trataria como uma variante de mesa (ou ajuste futuro de nível de poder) em vez da regra padrão. O `÷ 4` já cumpre o objetivo de dar mais defesa e contra-ataque, especialmente no nível 1, com menos efeitos colaterais.

### Ponto de atenção fora do escopo

O Bardo continua com desempenho muito baixo no PvP de nível 6 (2,8–3,7%) e o encontro de grupo 4 PCs vs. 4× Ao Ao continua inviável em todas as variantes. São desequilíbrios anteriores que o cenário B não corrige e que merecem avaliação separada, se estiverem no radar da v3.9.

---

## 5. Arquivos e rastreabilidade

- `tests/playtest/v39-balance.test.ts` — harness Vitest com o bloco do cenário B, perfis de nível 1 e 6, monstros, PvP round-robin, PvE 1v1, encontros em grupo, variantes e métricas de DPR/dano recebido.
- `qa/playtest-v3.9/resultados-cenario-b.json` — saída completa das simulações do cenário B (matrizes PvP, PvE, encontros em grupo, variantes e tabelas compactas).
- `qa/playtest-v3.9/resultados.json` — saída do cenário anterior, mantida para comparação.
- Nenhuma alteração foi feita em `docs/mini-d6.md`, `docs/DESIGN.md`, `src/data/*`, MCP ou testes oficiais de regras; a versão permanece **3.8.0**.
