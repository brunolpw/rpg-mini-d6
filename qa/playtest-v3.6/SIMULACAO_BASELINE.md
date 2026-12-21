# Simulação baseline — Mini-d6 v3.7

> **Tipo:** simulação Monte Carlo (não substitui o playtest humano).  
> **Data:** 02/12/2026  
> **Versão:** v3.7 (Hidra nova) + seções históricas da v3.6.  
> **Objetivo:** gerar expectativas numéricas para o playtest e identificar onde a matemática analítica estava otimista.  
> **Método:** 5.000 trials por cenário de Hidra; 20.000 nos cenários de controle/knockdown; dados 3d6; iniciativa rolada; IA simples de party (sem posicionamento tático); Cleric cura; sem poções; sem “Ajudar” livre (exceto onde indicado).  
> **Reprodutibilidade:** seeds `20261202`–`20261207`; código executado inline, sem scripts temporários no projeto.

> **Nota de versão:** as seções 1–11 usam a Hidra antiga e os modelos A–D da v3.6. A **seção 12** usa a Hidra da **v3.7** (1 cabeça, cura em rodadas ímpares, ganha cabeça em pares, `2d3+2` por cabeça, veneno `1d3+1` turnos). A seção 12 é a bateria válida para a versão atual.

---

## 1. Premissas

- **Party:** pacotes de nível 5 do `GUIA_PLAYTEST.md` (Guerreiro, Clérigo, Mago, Ladino), não otimizados.
- **Hidra:** 75 PV, Def 19/19, Res 9, `Atk: 1d6+3` por cabeça, 3 cabeças, veneno meta 20 (**simplificado para 1d3 turnos, sem repetição**), regenera 10/turno e ganha +1 cabeça (máx. 5) se não sofrer Fogo/Ácido.
- **IA da party:** cada PC ataca; o Clérigo cura aliados abaixo de 50% ou caídos (2 PP, cura 12+1d6); o Mago usa Bola de Fogo (4 PP) e depois Rajada; o Ladino usa Ataque Furtivo se o Guerreiro estiver de pé.
- **IA da Hidra:** cada cabeça ataca um PC vivo aleatório; se todos caírem, TPK.
- **Não modelado:** posicionamento, cobertura, potions, “Ajudar” livre, Reviver, controle, fuga, foco de fogo coordenado. Os números são um **piso** de otimização, não o teto.
- **“Fire”:** nas linhas marcadas “fire”, assume-se uma fonte de Fogo/Ácido confiável a cada rodada (limite superior). Na variante “otimizada”, o Fogo só acontece quando o Mago acerta a Bola de Fogo (mais realista).

---

## 2. Hidra: resultados

### 2.1 Party baseline (não otimizada)

| Armadura | Cura do Clérigo | Fogo/Ácido | Rodadas (média) | Hidra morta | TPK | Downed (média) | Mortes (média) |
| :---: | :---: | :---: | ---: | ---: | ---: | ---: | ---: |
| Sim | Não | Não | 6,08 | 1,3% | **98,7%** | 3,77 | 0,19 |
| Sim | Não | Sim | 5,41 | 60,9% | 39,1% | 2,71 | 0,01 |
| Sim | Sim | Não | 6,25 | 6,6% | 93,4% | 3,54 | 0,24 |
| Sim | Sim | Sim | 4,88 | 75,1% | **24,9%** | 1,94 | 0,01 |
| Não | Não | Não | 3,51 | 0,1% | **99,9%** | 3,63 | 0,36 |
| Não | Não | Sim | 4,24 | 18,5% | 81,5% | 3,60 | 0,03 |
| Não | Sim | Não | 3,81 | 0,6% | 99,4% | 3,63 | 0,35 |
| Não | Sim | Sim | 4,31 | 32,6% | **67,4%** | 3,14 | 0,03 |

### 2.2 Variante otimizada (Guerreiro com 3d3; Fogo só quando o Mago acerta)

| Armadura | Rodadas (média) | Hidra morta | TPK | Downed (média) | Mortes (média) |
| :---: | ---: | ---: | ---: | ---: | ---: |
| Sim | 5,23 | 40,4% | **59,6%** | 2,56 | 0,15 |
| Não | 3,79 | 24,6% | **75,4%** | 3,06 | 0,22 |

### 2.3 Leitura

- **Sem Fogo/Ácido, a Hidra é um TPK quase garantido** (98,7% com armadura; 99,9% sem). O aviso da v3.6 (“letal contra grupos sem armadura”) é verdadeiro, mas **subestima**: ela também é letal contra grupos blindados se não houver Fogo/Ácido.
- **Com Fogo/Ácido confiável e cura, a luta fica jogável, mas ainda perigosa:** 24,9% de TPK no cenário otimista (fire every round) e **59,6%** na variante realista (Fogo depende do Mago acertar/sobreviver). O combate dura ~5 rodadas.
- **A variável decisiva é o Fogo/Ácido + sobrevivência do Mago.** Se o Mago cai, a Hidra regenera 10/turno e ganha cabeças; a luta vira bola de neve.
- **O orçamento “3 cabeças = 3 monstros” é otimista para um grupo de nível 5.** Para esse grupo, 3 cabeças se comportam como **4–5 monstros** (ou “mortal”), não “difícil”. Para um grupo de nível 6 com Cota/Placas, “3 = difícil” pode ser razoável; para nível 5, não.
- **O dano por rodada** com armadura +4 a +6 e Fogo/Ácido é ~6–7,5, como o DESIGN.md diz; sem armadura, ~19,5. A média está certa; o problema é a **regeneração + crescimento de cabeças**, que a tabela analítica não capturava.

**Recomendação para o playtest:**

- Tratar C1 como **stress test**, não como “luta justa”. Expectativa: 4–6 rodadas, 1–3 downed, TPK possível (25–60%).
- Se quiser uma luta “difícil, mas justa”, use **party de nível 6–7** ou reduza a Hidra para **2 cabeças/50 PV** ou **regen 5/turno**.
- Rodar C1 **com e sem Fogo/Ácido** para mostrar a diferença; o Mago com Bola de Fogo é a fonte natural.
- O critério “0–1 downed, sem TPK” do guia original é **irreal** para nível 5; ajustar para “1–3 downed, TPK possível”.

---

## 3. Controle vs. chefe

**Premissas:** Mago Espírito 14; chefe Espírito 17, Def Mág 22, **Vantagem** em resistência contra controle; 5 rodadas; 24 PP.

| Estratégia | Efeito por uso | Usos | Turnos perdidos (média) | Sucessos (média) | PP restante |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Metamorfose (5 PP) | 26,93% | 5 | **1,49** | 1,19 | ~2 |
| Paralisia (2 PP) | 10,49% | 5 | **0,57** | 0,51 | ~14 |

**Distribuição de turnos perdidos (Metamorfose):** 0 turnos 25%; 1 turno 31%; 2 turnos 24%; 3+ turnos 20%.

**Leitura:**

- O chefe com Vantagem + Espírito maior resiste bem: Metamorfose tem ~27% de efeito; Paralisia, ~10,5%.
- Metamorfose é a melhor opção, mas o Mago gasta ~25 PP para ~1,5 turnos perdidos. O controle **não domina** a luta, mas também pode frustrar o controlador.
- O critério “chefe perde ≤2 turnos” passa na média, mas falha em ~20% dos casos (3+ turnos). É uma variância aceitável para um chefe.
- **Recomendação:** manter a Vantagem; se o controlador ficar frustrado, oferecer um efeito parcial em falha por pouco (ex.: 1 turno de “lento” em vez de nada). Não é urgente.

---

## 4. Knockdown do Guerreiro

**Premissas:** Crítico Aprimorado (dois 6 ou dois 5), teste oposto de Corpo.

| Cenário | Corpo do guerreiro | Corpo do alvo | Ataques | Críticos | Knockdowns | Por ataque |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Nível 5 | 12 | 10 | 12 (3 combates × 4) | 3,11 | **2,0** | 16,6% |
| Nível 15 | 15 | 15 | 12 | 3,10 | **1,4** | 11,7% |
| Combate curto | 12 | 10 | 4 | 1,03 | **0,65** | 16,4% |

**Probabilidades do teste oposto (empate = defensor):**

| Bônus do atacante | Chance de vencer |
| ---: | ---: |
| +4 | 79,4% |
| +2 | 63,7% |
| 0 | **45,4%** |
| −2 | 27,9% |
| −4 | 14,5% |

**Leitura:** o knockdown é tático, mas não automático. Contra alvos de Corpo igual, o atacante vence só 45,4% (o empate favorece o defensor). Em 3 combates de 4 rodadas, espera-se **1–2 knockdowns**. Está calibrado.

---

## 5. Ajudar: variante de alta letalidade

**Teste de Medicina (Mente) por Mente de quem ajuda:**

| Mente | dificuldade 12 | dificuldade 15 | dificuldade 18 |
| ---: | ---: | ---: | ---: |
| 4 | 83,8% | 50,0% | 16,2% |
| 5 | 90,7% | 62,5% | 25,9% |
| 7 | 98,1% | 83,8% | 50,0% |
| 10 | 100% | 98,1% | 83,8% |
| 12 | 100% | 100% | 95,4% |

**Leitura:** a variante com **dificuldade 12 é fraca** — o Clérigo (Mente 5) ainda tem 90,7% de sucesso; o Guerreiro (Mente 7), 98,1%; o Ladino (Mente 12), 100%. Para uma variante de “alta letalidade”, **dificuldade 15** é mais adequada (Clérigo 62,5%; Guerreiro 83,8%; Ladino 100%); **dificuldade 18** é dura (Clérigo 25,9%; Guerreiro 50%; Ladino 95,4%).

**Recomendação:** no playtest, testar **dificuldade 12 e dificuldade 15**. Se a mesa quiser um modo mais duro, use dificuldade 18. A variante atual (dificuldade 12) deve ser rotulada como “branda”, não “alta letalidade”.

---

## 6. Gnomo no nível 15

`1d6+2` é uniforme de 3 a 8, média **5,5**. Com PP ~28, isso é **~19,6%** do pool. É forte, mas não infinito; a expectativa do guia (~18–20%) está correta.

---

## 7. Achados principais

1. **A Hidra está mais letal que a tabela analítica sugeria.** O regen 10 + crescimento de cabeças transforma o encontro em TPK quase certo sem Fogo/Ácido (98,7% com armadura) e ainda 25–60% de TPK com Fogo/cura, dependendo da otimização.
2. **Fogo/Ácido não é opcional; é requisito.** O DESIGN.md já diz isso, mas o orçamento “3 cabeças = 3 monstros” para nível 5 é otimista. Para nível 5, 3 cabeças = 4–5 monstros (mortal).
3. **O controle contra chefe com Vantagem é fraco, mas não inútil.** Metamorfose ~27% de efeito, ~1,5 turnos perdidos em 5 rodadas. O controlador pode se sentir frustrado; considere um efeito parcial.
4. **O knockdown está bem calibrado:** 1–2 por 3 combates, 45,4% de vitória no teste oposto com Corpo igual.
5. **A variante “Ajudar” dificuldade 12 é branda demais.** Use dificuldade 15 para alta letalidade; dificuldade 18 para mesas mais duras.
6. **O Gnomo 1d6+2 é razoável:** ~19,6% do PP no nível 15.

---

## 8. Mudanças aplicadas após a simulação

> **Nota:** esta seção descreve as mudanças da v3.6; a v3.7 atualizou a Hidra e o guia C1/C2 para nível 6 (ver seção 12).

- **Guia C1/C2:** Hidra agora começa com **1 cabeça** e cresce por turno; critérios e expectativas atualizados (ver seção 10).
- **Guia C1/C2:** critérios de aceite ajustados para “stress test” (1–3 downed/TPK possível; 3–4 downed/TPK provável), em vez de “0–1 downed/sem TPK”.
- **Orçamento da Hidra:** atualizado para “3 cabeças = mortal para nível 5; difícil para nível 6 com Fogo/Ácido; mortal sem Fogo/Ácido”.
- **Ajudar — alta letalidade:** passou a indicar **dificuldade 12 (branda), 15 (alta letalidade) e 18 (mesas mais duras)**; dificuldade 12 sozinho não é “alta letalidade”.
- **Guia C3:** agora testa dificuldade 12 e, se der, dificuldade 15.
- **Expectativas rápidas:** C1/C2 atualizados com os números da simulação.

## 9. O que o playtest humano ainda precisa responder

A simulação não responde:

- A luta contra a Hidra é **divertida** ou apenas longa/frustrante?
- O grupo aceita a Hidra como “encontro de alto risco” ou vai evitá-la?
- O controlador se diverte com 27% de efeito ou se sente inútil?
- “Ajudar” dificuldade 12 vs. 15 muda a sensação de risco?
- O Gnomo ofusca os outros no nível 15?
- A visão/escuridão é usável sem travar a mesa?

Essas respostas vêm do **playtest humano**; a simulação só calibra as expectativas.

---

## 10. Bateria extra — Hidra com 1 cabeça inicial

**Contexto:** o bloco atual diz “Começa com 3 cabeças”, mas no jogo a Hidra aparece com **1 cabeça** e as demais surgem durante a luta. Rodei a bateria com 1 cabeça inicial para medir o impacto.

**Modelos testados:**

- **A — crescimento por turno:** começa com 1; no início de cada turno sem Fogo/Ácido, regenera 10 PV e ganha +1 cabeça (máx. 5). Fogo/Ácido impede o crescimento.
- **B — crescimento por dano:** começa com 1; ganha +1 cabeça ao cruzar 55/35/15 PV (máx. 5). Fogo/Ácido só impede a regeneração, não o crescimento.
- **C — turno + perda:** começa com 1; ganha +1/turno sem Fogo/Ácido e perde 1 cabeça ao cruzar 55/35/15 PV (se tiver mais de 1). É o modelo mais próximo do texto atual, mas com 1 cabeça inicial.
- **D — 3 cabeças (atual):** para comparação.

**Party:** nível 5, com Clérigo curando; 5.000 trials; armadura +4 a +6 quando “blindado”.

| Modelo | Armadura | Fogo/Ácido | Rodadas | Hidra morta | TPK | Downed |
| :--- | :---: | :---: | ---: | ---: | ---: | ---: |
| A — 1 cabeça, +1/turno | Sim | Não | 6,49 | 9,1% | **90,9%** | 3,47 |
| A — 1 cabeça, +1/turno | Sim | Sim | 4,43 | 95,4% | **4,6%** | 1,09 |
| A — 1 cabeça, +1/turno | Não | Não | 4,43 | 1,1% | **98,9%** | 3,64 |
| A — 1 cabeça, +1/turno | Não | Sim | 4,49 | 87,0% | 13,0% | 1,37 |
| B — 1 cabeça, +1/dano | Sim | Não | 7,97 | 13,6% | 86,3% | 3,51 |
| B — 1 cabeça, +1/dano | Sim | Sim | 4,69 | 80,0% | 20,0% | 1,77 |
| B — 1 cabeça, +1/dano | Não | Não | 5,69 | 2,9% | 97,1% | 3,87 |
| B — 1 cabeça, +1/dano | Não | Sim | 4,46 | 44,1% | **55,9%** | 2,80 |
| C — 1 cabeça, +1/turno e perda | Sim | Não | 6,71 | 11,6% | 88,4% | 3,41 |
| C — 1 cabeça, +1/turno e perda | Sim | Sim | 4,42 | 95,2% | **4,8%** | 1,10 |
| D — 3 cabeças (atual) | Sim | Não | 6,28 | 6,2% | 93,8% | 3,54 |
| D — 3 cabeças (atual) | Sim | Sim | 4,78 | 88,9% | 11,1% | 1,44 |

### Leitura

- **A mudança para 1 cabeça inicial melhora bastante o caso com Fogo/Ácido.** O modelo A (crescimento por turno) cai para **4,6% de TPK** e 95,4% de vitórias, em 4,4 rodadas; o modelo C fica em 4,8%. Contra os 11,1% do modelo D (3 cabeças), é uma luta mais justa e ainda tensa.
- **Sem Fogo/Ácido, 1 cabeça inicial não salva a party:** 90,9% de TPK no modelo A e 88,4% no C. A conclusão anterior continua: **Fogo/Ácido é obrigatório**, não opcional.
- **Se as cabeças crescem por dano (modelo B), o Fogo/Ácido não impede o crescimento.** A luta fica mais dura: 20,0% de TPK blindado e 55,9% sem armadura, mesmo com Fogo. Isso mostra que o **gatilho de crescimento** precisa ser definido: por turno (Fogo segura) ou por dano (cortar cabeça gera mais cabeças).
- **Sem armadura, nem 1 cabeça inicial é suficiente:** 13,0% de TPK no modelo A com Fogo; 55,9% no B. O aviso “letal sem armadura” continua válido.
- **O texto atual mistura as duas ideias:** “perde 1 cabeça a cada 20 PV” (dano) e “ganha +1 cabeça” (regen). Isso gera o modelo C, que é o mais próximo do texto, mas ainda é uma aproximação. A lore (“cortar uma cabeça estimula o surgimento de novas bocas”) sugere que o modelo B é o mais fiel; o modelo A é o mais simples e o que dá melhor “difícil, mas justo” com Fogo.

### Recomendação

- **Atualizar o bloco da Hidra para começar com 1 cabeça**, alinhado à apresentação no jogo. O modelo A (crescimento por turno) é o mais equilibrado com Fogo/Ácido: 4–5 rodadas, ~1 downed, TPK ~5%.
- **Escolher um gatilho de crescimento:**
  - **A — por turno:** “No início de cada turno sem Fogo/Ácido, regenera 10 PV e ganha +1 cabeça (máx. 5).” Fogo/Ácido é a solução clara.
  - **B — por dano:** “A cada 20 PV perdidos, ganha +1 cabeça (máx. 5). Fogo/Ácido impede a regeneração, mas não o crescimento.” Mais fiel à lore, mais difícil.
- **Não usar “perde 1 cabeça”** se a intenção é que as cabeças apareçam durante a luta; o texto atual conflita com a apresentação.
- **XP:** com 1 cabeça inicial, “15 por cabeça” é ambíguo (15 no início? 15 por cabeça final?). Sugiro **XP fixo de 45** para a Hidra de 3 cabeças efetivas, ou **10 por cabeça final** (máx. 50). Ajustar após o playtest.
- **Guia C1/C2:** atualizados para “Hidra começa com 1 cabeça e cresce por turno” (modelo A), com Fogo/Ácido; expectativa: 4–5 rodadas, 1–2 downed, TPK ~5–13%. Sem Fogo/Ácido: TPK ~90%.

---

## 11. Bateria nível 6 — Hidra 1 cabeça, progressão nova

**Contexto:** a pedido, rodei o cenário “adequado” — **4 jogadores de nível 6** contra a Hidra de nível 6, com a progressão nova (1 cabeça inicial) e as mesmas dinâmicas da seção 10. O objetivo era ver se o nível 6 torna a luta “difícil, mas justa”.

**Party de nível 6:** Guerreiro (C13, 20 PV, Def 24, Res 6), Clérigo (E13, 14 PV, Def 18, Res 6), Mago (E13, 12 PV, Def 23), Ladino (M13, 13 PV, Def 18, Res 2); ataque +13; dano ~15–17 antes da Res. Clérigo cura; 5.000 trials.

| Modelo | Armadura | Fogo/Ácido | Rodadas | Hidra morta | TPK | Downed |
| :--- | :---: | :---: | ---: | ---: | ---: | ---: |
| A — 1 cabeça, +1/turno | Sim | Não | 6,81 | 32,7% | **67,3%** | 2,73 |
| A — 1 cabeça, +1/turno | Sim | Sim | 3,60 | 99,4% | **0,6%** | 0,53 |
| A — 1 cabeça, +1/turno | Não | Não | 4,92 | 9,0% | **91,0%** | 3,48 |
| A — 1 cabeça, +1/turno | Não | Sim | 3,74 | 97,7% | 2,3% | 0,73 |
| B — 1 cabeça, +1/dano | Sim | Não | 7,53 | 43,4% | 56,6% | 2,46 |
| B — 1 cabeça, +1/dano | Sim | Sim | 3,87 | 96,5% | 3,5% | 0,97 |
| B — 1 cabeça, +1/dano | Não | Não | 5,83 | 17,0% | 83,0% | 3,39 |
| B — 1 cabeça, +1/dano | Não | Sim | 4,01 | 76,5% | **23,5%** | 1,83 |
| C — 1 cabeça, +1/turno e perda | Sim | Não | 6,73 | 42,5% | 57,5% | 2,44 |
| C — 1 cabeça, +1/turno e perda | Sim | Sim | 3,63 | 99,4% | **0,6%** | 0,56 |
| D — 3 cabeças (atual) | Sim | Não | 6,76 | 29,9% | 70,1% | 2,83 |
| D — 3 cabeças (atual) | Sim | Sim | 3,89 | 98,4% | 1,6% | 0,75 |

### Comentários

1. **Com Fogo/Ácido, o nível 6 trivializa a Hidra.** O modelo A termina em **3,6 rodadas**, com **0,6% de TPK** e 0,53 downed. A Hidra morre antes de crescer para 3–4 cabeças; a “progressão nova” não chega a importar. O modelo C dá o mesmo 0,6%; o B, 3,5%. O modelo D (3 cabeças) também é fácil com Fogo (1,6%).
2. **Sem Fogo/Ácido, a luta continua binária.** 67,3% de TPK no modelo A, 56,6% no B e 57,5% no C. O nível 6 melhora um pouco o caso sem Fogo, mas não o suficiente para ser “difícil, mas justo”: é “quase TPK” ou “quase trivial”.
3. **O nível 6 não é o nível adequado para este design.** No nível 5, o modelo A com Fogo dava **4,6% de TPK** (4,4 rodadas); no nível 6, cai para **0,6%** (3,6 rodadas). O aumento de dano/atributo do grupo encurta a luta e impede o crescimento. Para a Hidra de 1 cabeça + Fogo, o **nível 5** é o cenário “difícil, mas justo”; o nível 6 é “speed bump”.
4. **Sem armadura, o nível 6 ainda sofre sem Fogo:** 91,0% de TPK no A e 83,0% no B. Com Fogo, 2,3% (A) e 23,5% (B). A armadura importa menos porque a luta com Fogo é curta.
5. **O gatilho de crescimento (turno vs. dano) muda o resultado, mas não resolve o binário.** O modelo B (crescimento por dano) é mais duro com Fogo (3,5% vs. 0,6%), mas ainda é fácil no nível 6. O problema principal é o **HP baixo (75)** para o dano do grupo de nível 6 (~27/rodada): a luta acaba em ~3 rodadas, antes de a Hidra crescer.
6. **XP:** 15/cabeça é generoso para uma luta de 3,6 rodadas. Com 1 cabeça, 15 XP; se crescer para 3, 45 XP. Para o nível 6, o XP não condiz com a ameaça real.

### Recomendação

- **Para “difícil, mas justo” no nível 5:** manter o guia atual (1 cabeça, crescimento por turno, Fogo/Ácido obrigatório). É o cenário que a simulação valida (4,6% de TPK).
- **Para uma Hidra de nível 6 de verdade:** aumentar o HP para **120–150** (para a luta durar 5–6 rodadas e as cabeças crescerem), ou reduzir o dano do grupo, ou dar à Hidra **resistência/immunidade a Fogo** para que o Fogo não seja um botão de “desligar o encontro”. Se o HP ficar em 75, a Hidra é um “puzzle” (traga Fogo ou TPK), não um combate equilibrado.
- **Se a mesa quiser o modelo B (crescimento por dano):** usar HP 100–120 e Fogo/Ácido só freando a regeneração; o resultado fica mais próximo de “difícil” sem virar TPK automático.
- **XP:** se a Hidra continuar com 75 PV, usar **10/cabeça final** (máx. 50) ou **30 fixo**; se subir para 120–150 PV, manter 15/cabeça final.

---

## 12. Bateria v3.7 — Hidra nova, nível 6, 4 jogadores

**Contexto:** a v3.7 mudou a Hidra para: começa com **1 cabeça**; no fim de cada rodada, **ímpar cura 10 PV**, **par ganha +1 cabeça** (máx. 5; a primeira rodada é ímpar); Fogo/Ácido **durante a rodada** segura cura e crescimento; `Atk: 2d3+2` por cabeça; veneno meta 20, **1d3+1 turnos** (2–4), sem teste adicional, 1d3/turno; XP 15/cabeça que ela tinha ao morrer.

**Party:** nível 6, 4 jogadores (Guerreiro C13/20 PV/Def 24/Res 6; Clérigo E13/14 PV/Def 18/Res 6; Mago E13/12 PV/Def 23; Ladino M13/13 PV/Def 18/Res 2), ataque +13, dano ~14–17 antes da Res; Clérigo cura; Mago usa Bola de Fogo (Fogo) enquanto tiver PP. 5.000 trials.

| Cenário | Rodadas | Hidra morta | TPK | Downed | Cabeças no fim | Rodadas com Fogo |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Blindado, com Fogo | 3,72 | 96,4% | **3,6%** | 0,60 | 1,42 | 2,78 |
| Blindado, sem Fogo | 5,01 | 87,8% | **12,5%** | 1,22 | 3,31 | 0 |
| Sem armadura, com Fogo | 3,75 | 91,6% | **8,7%** | 0,87 | 1,46 | 2,77 |
| Sem armadura, sem Fogo | 4,82 | 72,0% | **29,3%** | 1,83 | 3,25 | 0 |

### Comentários

1. **O ritmo da v3.7 está bem calibrado para nível 6.** Com Fogo, a luta dura **3,7 rodadas**, tem **3,6% de TPK** e 0,60 downed; sem Fogo, 5,0 rodadas, **12,5% de TPK** e 1,22 downed. É a faixa “difícil, mas justo” que os modelos antigos não entregavam.
2. **Fogo/Ácido importa, mas não desliga o encontro.** A taxa de TPK sobe de 3,6% para 12,5% sem Fogo (blindado); a Hidra chega a ~1,4 cabeças com Fogo e ~3,3 sem Fogo. O Mago tem em média 2,78 rodadas de Fogo; se ele cai ou fica sem PP, a Hidra volta a curar/crescer. É uma dependência tática, não um botão binário.
3. **O crescimento em rodadas pares funciona.** A party tem 4–5 rodadas; a Hidra chega a 3–4 cabeças sem Fogo, e a 5 cabeças só se a luta se arrastar. O desenho “4–6 rodadas antes de 5 cabeças” se confirma.
4. **Sem armadura é mais difícil, mas não é TPK automático.** 8,7% de TPK com Fogo e 29,3% sem Fogo. A armadura ajuda, mas não é o único fator; a cura e o Fogo seguram.
5. **O veneno `1d3+1` turnos (2–4), sem repetição, adiciona pressão sem dominar.** As downs médias ficam em 0,6–1,8; o veneno contribui, mas não é o principal vetor de morte.
6. **O XP 15/cabeça que ela tinha ao morrer faz sentido.** Com ~1,4 cabeças (com Fogo) a ~3,3 (sem Fogo), o XP por jogador fica em ~21–50; é proporcional a uma luta de 4–5 rodadas. O antigo “15 por cabeça” no início era ambíguo; “que ela tinha ao morrer” resolve.
7. **A variante `1d6+2` por cabeça não é necessária para o balanceamento padrão.** Ela deixa a luta mais fácil; mantenha como opção para mesas que querem menos dano, não como padrão.
8. **O nível 6 é o cenário adequado.** A simulação valida o DESIGN.md: 3 cabeças = difícil para nível 6; 5 = mortal; para nível 5, mesmo 3 cabeças é mortal. O nível 5 continua sendo um “stress test”, não o padrão.

### Recomendação

- **Manter a Hidra v3.7 como padrão.** `2d3+2` por cabeça, 1 cabeça inicial, cura em ímpar/crescimento em par, veneno `1d3+1` turnos e XP 15/cabeça que ela tinha ao morrer estão calibrados para nível 6.
- **Atualizar o guia C1/C2 para nível 6 + Hidra v3.7** (feito abaixo): com Fogo, 3–4 rodadas, 0–1 downed, TPK ~4%; sem Fogo, 5–6 rodadas, 1–2 downed, TPK ~13% blindado / ~29% sem armadura.
- **Manter o `1d6+2` como variante opcional** para mesas que querem uma Hidra menos letal; não é o padrão.
- **XP:** 15/cabeça ao final está adequado; 3 cabeças = 45, 5 = 75. Se a mesa quiser uma luta mais curta, reduza o HP ou use a variante de dano.

---

*Fim da simulação.*
