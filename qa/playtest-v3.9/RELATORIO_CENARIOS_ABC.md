# Relatório de Playtest — Mini-d6 v3.9: Cenários A, B e C

> **Data:** 20/12/2026
> **Escopo:** avaliar três cenários alternativos sobre as regras vigentes da v3.9 — **A** (resistência natural `÷ 2`), **B** (resistência natural sem divisão: RF = Corpo, RM = Espírito) e **C** (dano físico e mágico sem atributo do personagem) — em **PvE e PvP**, nos **níveis 1, 5 e 10**.
> **Base:** `docs/mini-d6.md` v3.9, `src/shared/rules.ts`, `src/data/gameData.ts` e `src/data/monsterData.ts`.
> **Status:** análise concluída; **nenhuma regra oficial, código do app, manual ou MCP foi alterado**. A versão do projeto permanece **3.9.0**.
> **Artefatos:**
> - Harness: `tests/playtest/v39-cenarios-abc.test.ts`
> - Resultados brutos: `qa/playtest-v3.9/resultados-cenarios-abc.json`
> - Este relatório: `qa/playtest-v3.9/RELATORIO_CENARIOS_ABC.md`

---

## 1. Veredito executivo

| Cenário | O que muda em relação à v3.9 | PvE | PvP | Veredito | Recomendação |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **v3.9 (referência)** | Dano soma atributo; natural `floor(atributo ÷ 4)`; `+5 PV/PP`; `Res` oficial | Nv 1: 99,5%; Nv 5: 35,2%; Nv 10: 0% em 1v1 contra chefes | `spread` 0,530 / 0,552 / 0,580 (níveis 1/5/10) | Baseline | Manter como regra padrão |
| **A** — natural `÷ 2` | Só o divisor da resistência natural muda de 4 para 2 | Nv 5 sobe para 48,7%; grupo 4× Gigante 65,5% → 86,0%; Nv 10 continua 0% em 1v1; 1× Dragão 97% → 100% | `spread` piora em todos os níveis: 0,562 / 0,583 / 0,658; Clérigo chega a 83,1% no Nv 10 | **Funciona, mas desequilibra** | **Não usar como padrão.** Só como variante opcional de mesa “heroica”, com atenção ao Clérigo/Radiante e às formas |
| **B** — natural = atributo | RF natural = Corpo; RM natural = Espírito (sem divisão) | Nv 5 dispara para 77,3%; grupo 4× Gigante 65,5% → 98,0%; 2× Dragão 1% → 16%; Nv 10 1v1 continua 0% | `spread` explode: 0,640 / 0,704 / 0,756; Clérigo vira outlier com 50,4% / 90,3% / 93,9% | **Não viável** | **Rejeitar** |
| **C** — dano sem atributo | Dano físico e mágico do personagem ignora o atributo | DPR cai para 12–35% do original; Nv 5 cai para 0,6%; grupo 2× Gigante 100% → 4%; 1× Dragão 97% → 0% | `spread` 0,843 / 0,761 / 0,869; rodadas 7,0 / 8,4 / 10,6; Bárbaro 98,2% no Nv 1 e Clérigo 90,8% / 96,6% nos Nv 5/10 | **Não viável** | **Rejeitar** — confirma o diagnóstico do playtest anterior |

**Conclusão curta:** os três cenários foram testados como mudanças isoladas sobre a v3.9. **B e C quebram a estrutura do jogo** — B cria uma “dupla contagem” do atributo (ofensa e defesa) que torna a RM quase intransponível e concentra poder no Clérigo; C colapsa o dano dos personagens contra a `Res` oficial e deixa o combate dependente de dados/bônus fixos e de dano Radiante/Psíquico. **A é o único jogável**, mas não melhora o equilíbrio de PvP e transforma o encontro de nível 5 em algo bem mais confortável; serve como variante, não como regra padrão.

---

## 2. Metodologia

### 2.1 Simulação

- **Tipo:** Monte Carlo com gerador determinístico (`mulberry32`) e sementes fixas por confronto, seguindo o mesmo motor dos playtests anteriores (`tests/playtest/v39-balance.test.ts`).
- **Rolagens:** `3d6 + atributo` contra Defesa Física/Mágica; Sucesso Crítico com dois 6, Crítico Caótico com três 6, Falha Crítica com dois 1, Proeza Menor com triplos 2–5; Guerreiro com *Crítico Aprimorado* crita com dois dados de face 5 ou 6 (25,93%).
- **Dano:** dados + bônus fixo + atributo (quando a regra permite); crítico soma `+1d6`; Crítico Caótico maximiza e dobra os dados e soma o bônus fixo uma vez; redução por tipo de dano; **mínimo de 1/3 do dano original (mínimo 1)**.
- **Redução de dano:** Físico usa Resistência Física; Elemental/Místico usam Resistência Mágica; Psíquico/Radiante usam metade da Resistência Mágica arredondada para baixo.
- **Iniciativa:** rolada (`3d6 + Mente`) em cada duelo PvP e em cada batalha de grupo.
- **PvP:** round-robin entre as 9 classes, 300 duelos por par em cada nível e cenário. É um **white-room 1v1 sem cura/controle**.
- **PvE 1v1:** cada classe contra os monstros reais do bestiário no mesmo nível (dois monstros por nível; no Nv 10 também dois “Supremos de Referência” do Gerador de Monstros Express), 400 duelos por confronto. Ladino entra com *Ataque Furtivo* ativo (`+1d3`) em PvE, como nos relatórios anteriores; em PvP não há aliado adjacente.
- **PvE em grupo:** grupo de 4 PCs (Guerreiro, Clérigo, Mago e Ladino) contra 1, 2 e 4 monstros do nível, 200 batalhas por encontro; PCs focam o primeiro monstro vivo e os monstros escolhem alvo aleatório entre os PCs vivos.
- **DPR e dano recebido:** 4.000 amostras de ataque por classe/confronto, com as mesmas sementes entre cenários para comparação pareada (A e B mantêm o DPR da v3.9 por definição; C é comparado contra a mesma sequência de rolagens).
- **Volumes:** 4 cenários × 3 níveis × 36 pares PvP; 4 × 9 classes × 8 monstros PvE; 4 × 9 encontros de grupo; todos os testes rodam em poucos segundos.
- **Sem sorteios de atributos:** os perfis usam os pacotes de referência do `GUIA_PLAYTEST` e dos relatórios anteriores (primário 10 → 12 → 14; secundário/terciário 6 → 7 → 8, com variações por classe).

### 2.2 Definição dos cenários

| Cenário | Resistência Física natural | Resistência Mágica natural | Dano de arma/poder | PV/PP de criação | `Res` das criaturas |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **v3.9** | `floor(Corpo ÷ 4)` | `floor(Espírito ÷ 4)` | soma atributo uma vez | +5 / +5 | oficial do bestiário (já com +1) |
| **A** | `floor(Corpo ÷ 2)` | `floor(Espírito ÷ 2)` | soma atributo uma vez | +5 / +5 | oficial |
| **B** | `Corpo` (sem divisão) | `Espírito` (sem divisão) | soma atributo uma vez | +5 / +5 | oficial |
| **C** | `floor(Corpo ÷ 4)` | `floor(Espírito ÷ 4)` | **não soma atributo** (físico e mágico) | +5 / +5 | oficial |

**Premissas de interpretação:**
- **B** foi aplicado à resistência natural dos personagens. Os blocos de monstros continuam usando o valor único de `Res` impresso no bestiário (a ficha de criatura não tem fórmula de resistência por atributo). Se a regra também fosse estendida aos atributos das criaturas, o efeito seria ainda mais extremo que o medido aqui.
- **C** foi aplicado ao dano causado **pelos personagens**. O `Atk` dos monstros já inclui o atributo no bloco oficial (“não some de novo”), portanto o dano das criaturas permanece como está.
- Em todos os cenários, a resistência natural soma como categoria separada com armadura, escudo, itens e o maior bônus de poder/traço (mesma regra de acúmulo da v3.9).

### 2.3 Perfis de personagem

PV/PP calculados pelas regras v3.9: atributo + dados médios da classe (`d3 = 2`) + bônus da classe + ganho médio de níveis pares (`1,5` por nível par, arredondado) + `+5` de criação. Armaduras e reduções base seguem o mesmo padrão dos relatórios anteriores (kit inicial no Nv 1; Brúnea/Cota/Couro no Nv 5; Placas/Cota/Brúnea no Nv 10), com os poderes/traços que já estavam embutidos nos perfis: *Inabalável* (Bárbaro), *Pele de Árvore* (Druida) e *Escudo Arcano* (Mago). Não foram somados *Baluarte de Combate*, *Escudeiro*, *Aura de Fé* nem outras passivas defensivas fora dos perfis-base — isso subestima levemente tanques em todos os cenários de forma igual.

| Classe | Nv 1 C/M/E | Nv 5 C/M/E | Nv 10 C/M/E |
| :--- | :---: | :---: | :---: |
| Bárbaro | 10/6/4 | 12/7/5 | 14/8/6 |
| Guerreiro | 10/6/4 | 12/7/5 | 14/8/6 |
| Paladino | 10/4/8 | 12/5/9 | 14/6/10 |
| Mago | 4/6/10 | 5/7/12 | 6/8/14 |
| Druida | 6/4/10 | 7/5/12 | 8/6/14 |
| Clérigo | 6/4/10 | 7/5/12 | 8/6/14 |
| Ladino | 6/10/4 | 7/12/5 | 8/14/6 |
| Ranger | 6/10/4 | 7/12/5 | 8/14/6 |
| Bardo | 6/10/6 | 7/12/7 | 8/14/8 |

Ataques principais modelados (um ataque por classe, com bônus fixos e PP relevantes):

| Classe | Ataque modelado | Observações |
| :--- | :--- | :--- |
| Bárbaro | Martelo de Guerra `2d3 + 4` + Corpo | `+2` da arma + `+2` da Fúria |
| Guerreiro | Espada Curta `1d3 + (2/3/4)` + Corpo | `+1` da arma + Mestre de Armas 1/2/3; crítico 5–6 no Nv 5/10 |
| Paladino | Maça `1d3 + (2/3/4)` + Corpo, `+1/+2/+3` de ataque | Arma Sagrada 1/2/3; dano modelado como físico |
| Mago | Rajada Mística `1d3/2d3/3d3` + Espírito (1 PP) | Fallback Adaga |
| Druida | Foice Druídica `1d3 + 1` + Espírito | Sem Forma Selvagem no loop de combate |
| Clérigo | Chama Sagrada `1d3/2d3/3d3` + Espírito (2 PP), Radiante | Fallback Maça |
| Ladino | Rapieira `1d3 + 1` + Mente | `+1d3` de Ataque Furtivo em PvE |
| Ranger | Arco `1d3+1` / `1d3+2` / `2d3+2` + Mente | Arquearia 1/2/3 |
| Bardo | Rapieira `1d3 + 1` + Mente | Sem *Lâmina Dançante*/*Zombaria* |

### 2.4 Monstros usados

Blocos oficiais v3.9 (a `Res` já inclui o `+1` da versão). Especiais de criatura (cura, veneno, área, controle, investidas etc.) não foram modelados; apenas o ataque básico.

| Nível | Monstro | PV | Def Fís / Mág | Res | Atk (tipo) |
| :---: | :--- | ---: | :---: | ---: | :--- |
| 1 | Rato Gigante | 12 | 9 / 10 | 2 | `1d3 + 1` (físico) |
| 1 | Goblin | 14 | 10 / 11 | 3 | `1d6` (físico) |
| 5 | Gigante da Colina | 45 | 17 / 18 | 7 | `2d6 + 4` (físico) |
| 5 | Anhangá | 38 | 17 / 19 | 7 | `2d6 + 3` (Elemental/Fogo — ataque mágico) |
| 10 | Dragão Ancestral | 140 | 23 / 23 | 13 | `4d6 + 4` (físico) |
| 10 | Tau | 140 | 23 / 24 | 13 | `4d6 + 4` (Necrótico — ataque mágico) |
| 10 | Supremo de Referência (físico) | 115 | 22 / 23 | 12 | `3d6 + 6` (físico, gerador) |
| 10 | Supremo de Referência (mágico) | 115 | 22 / 23 | 12 | `3d6 + 6` (Elemental, gerador) |

### 2.5 Limitações

- Não foram modelados cura, controle, área, posicionamento, cobertura, condições, habilidades especiais dos monstros, itens mágicos além da armadura, escolhas ótimas de poder nem consumo de recursos de poção/descanso.
- O PvP é um duelo **white-room 1v1 sem cura/controle**; serve para detectar distorções causadas pelas regras, não para ranquear classes em mesa real.
- O nível 10 já é letal na v3.9: um único PC contra um chefe de nível 10 vence 0% em 1v1 em todos os cenários; a leitura do Nv 10 depende de sobrevivência (rodadas/ações para cair) e dos encontros em grupo.
- As diferenças pequenas (< ~1 ponto percentual ou < 0,1 rodada) estão dentro do ruído de amostragem das 300–400 repetições.

---

## 3. Resistências, durabilidade e casos de borda

### 3.1 Escala da resistência natural por atributo

| Atributo | v3.9 `floor(÷4)` | A `floor(÷2)` | B sem divisão |
| :---: | :---: | :---: | :---: |
| 4 | 1 | 2 | 4 |
| 5 | 1 | 2 | 5 |
| 6 | 1 | 3 | 6 |
| 7 | 1 | 3 | 7 |
| 8 | 2 | 4 | 8 |
| 10 | 2 | 5 | 10 |
| 12 | 3 | 6 | 12 |
| 13 | 3 | 6 | 13 |
| 14 | 3 | 7 | 14 |
| 15 | 3 | 7 | 15 |
| 18 | 4 | 9 | 18 |

### 3.2 Redução total por classe (base + natural)

#### Nível 1

| Classe | RF total v3.9 → A → B | RM total v3.9 → A → B |
| :--- | :---: | :---: |
| Bárbaro | 4 → 7 → 12 | 1 → 2 → 4 |
| Guerreiro | 4 → 7 → 12 | 1 → 2 → 4 |
| Paladino | 3 → 6 → 11 | 2 → 4 → 8 |
| Mago | 1 → 2 → 4 | 2 → 5 → 10 |
| Druida | 1 → 3 → 6 | 2 → 5 → 10 |
| Clérigo | 2 → 4 → 7 | 2 → 5 → 10 |
| Ladino | 1 → 3 → 6 | 1 → 2 → 4 |
| Ranger | 3 → 5 → 8 | 1 → 2 → 4 |
| Bardo | 2 → 4 → 7 | 1 → 3 → 6 |

#### Nível 5

| Classe | RF total v3.9 → A → B | RM total v3.9 → A → B |
| :--- | :---: | :---: |
| Bárbaro | 9 → 12 → 18 | 1 → 2 → 5 |
| Guerreiro | 9 → 12 → 18 | 1 → 2 → 5 |
| Paladino | 9 → 12 → 18 | 2 → 4 → 9 |
| Mago | 1 → 2 → 5 | 3 → 6 → 12 |
| Druida | 2 → 4 → 8 | 3 → 6 → 12 |
| Clérigo | 7 → 9 → 13 | 3 → 6 → 12 |
| Ladino | 3 → 5 → 9 | 1 → 2 → 5 |
| Ranger | 5 → 7 → 11 | 1 → 2 → 5 |
| Bardo | 3 → 5 → 9 | 1 → 3 → 7 |

#### Nível 10

| Classe | RF total v3.9 → A → B | RM total v3.9 → A → B |
| :--- | :---: | :---: |
| Bárbaro | 14 → 18 → 25 | 1 → 3 → 6 |
| Guerreiro | 11 → 15 → 22 | 1 → 3 → 6 |
| Paladino | 11 → 15 → 22 | 2 → 5 → 10 |
| Mago | 1 → 3 → 6 | 3 → 7 → 14 |
| Druida | 4 → 6 → 10 | 3 → 7 → 14 |
| Clérigo | 10 → 12 → 16 | 3 → 7 → 14 |
| Ladino | 6 → 8 → 12 | 1 → 3 → 6 |
| Ranger | 8 → 10 → 14 | 1 → 3 → 6 |
| Bardo | 6 → 8 → 12 | 2 → 4 → 8 |

### 3.3 Durabilidade média (ações do monstro para derrubar um PC)

Média das 9 classes; ataque físico de referência = Goblin (Nv 1), Gigante da Colina (Nv 5), Dragão Ancestral (Nv 10); ataque mágico = ataque místico de referência `1d6` (Nv 1 — não há criatura oficial de Nv 1 com ataque mágico), Anhangá (Nv 5), Tau (Nv 10).

| Nível | Métrica (média das 9 classes) | v3.9 | A | B | C |
| :---: | :--- | ---: | ---: | ---: | ---: |
| 1 | Ações para cair — físico | 16,1 | 21,1 | 23,3 | 16,1 |
| 1 | Ações para cair — mágico | 9,0 | 13,8 | 17,2 | 9,0 |
| 5 | Ações para cair — físico | 5,6 | 6,4 | 7,6 | 5,6 |
| 5 | Ações para cair — mágico | 3,2 | 4,4 | 6,7 | 3,2 |
| 10 | Ações para cair — físico | 3,0 | 3,6 | 4,2 | 3,0 |
| 10 | Ações para cair — mágico | 1,7 | 2,1 | 3,2 | 1,7 |

**Leitura:**
- **A** aumenta ~14–31% a sobrevida física (maior ganho no Nv 1) e ~24–53% a sobrevida mágica; o ganho é maior no Nv 1 e para classes frágeis (Mago/Druida/Clérigo/Bardo), mas não é suficiente para mudar o PvP de forma saudável.
- **B** praticamente **dobra** a sobrevida contra magia (+88% a +109%) e aumenta 36–45% a física; a RM do Mago/Druida/Clérigo no Nv 10 vai a **14** e a RF do Bárbaro a **25**.
- **C** não altera defesa; a tabela repete a v3.9 por construção.

### 3.4 Casos de borda e interações

- **Forma Selvagem Robusta (Druida):** Corpo 15, `Res 2` próprio da forma. Resistência Física natural: v3.9 `floor(15÷4)=3` → total `3+2=5`; **A** `floor(15÷2)=7` → total **9**; **B** `15` → total **17**. Com `÷2` a forma já beira imunidade a golpes físicos de criaturas de nível 5–6; sem divisão, fica acima do dano de boa parte do bestiário e só o mínimo de 1/3 garante dano.
- **Piso de 1/3:** quanto maior a redução, mais o dano final cola no piso `floor(dano/3)` (mínimo 1). Em **A** e sobretudo **B**, ataques fracos (Goblin no Nv 1, criaturas de Nv 5 contra tanques) passam a causar 1–2 de dano quase sempre; isso achata a diferença entre armas e aumenta a duração/aleatoriedade dos combates, mas não sustenta PvE de alto nível.
- **Radiante/Psíquico:** usam metade da RM. Em **B**, o aumento brutal da RM ainda deixa a metade alta para alvos com Espírito alto, mas contra marciais de Espírito baixo a metade continua pequena — é o principal vetor da dominância do Clérigo em B e C.
- **C e o atributo na defesa:** como a defesa continua usando o atributo (Defesa Física = `10 + Corpo + escudo`, Defesa Mágica = `10 + Espírito`; resistência natural `÷4`) enquanto o dano não usa mais o atributo, personagens com atributos altos ficam relativamente mais difíceis de acertar **e** mais resistentes contra personagens que perderam o atributo no dano. O efeito é uma inversão completa da economia de atributos.
- **C e as exceções:** na v3.9, *Mísseis Mágicos* já não soma atributo e poderes como *Arma Espiritual* usam o dano listado. No cenário C, todas as armas e magias passam a funcionar como essas exceções — ou seja, o atributo deixa de ter valor ofensivo, mas continua sendo a base de ataque, defesa, PV/PP e resistência.

---

## 4. Combate PvE

### 4.1 PvE 1v1 — resumo por nível

| Nível | v3.9 vitória / rodadas | A | B | C |
| :---: | :---: | :---: | :---: | :---: |
| 1 | 99,5% / 1,8 | 99,4% / 1,8 | 99,5% / 1,8 | **74,2% / 7,3** |
| 5 | 35,2% / 3,6 | **48,7% / 4,0** | **77,3% / 4,6** | **0,6% / 5,2** |
| 10 | 0,0% / 3,2 | 0,0% / 3,7 | 0,0% / 4,7 | 0,0% / 3,2 |

> **Nv 10:** o 1v1 contra monstros de nível 10 já é 0% na v3.9 (chefes e até os Supremos de Referência do gerador). A diferença entre cenários aparece nas **rodadas até cair**, nos encontros em grupo e no dano por ação — não na vitória de um PC sozinho. Isso é um problema anterior à v3.9 (defesas saturam e o dano dos monstros cresce), não causado pelos cenários.

#### Nível 1 — vitória por classe

| Classe | v3.9 | A | B | C |
| :--- | ---: | ---: | ---: | ---: |
| Bárbaro | 99,9% | 99,9% | 99,9% | 99,6% |
| Guerreiro | 99,6% | 99,2% | 99,6% | 96,9% |
| Paladino | 100,0% | 99,8% | 99,9% | 97,5% |
| Mago | 98,9% | 98,6% | 99,2% | **50,0%** |
| Druida | 99,2% | 99,3% | 99,6% | **64,7%** |
| Clérigo | 98,9% | 98,8% | 99,2% | **52,1%** |
| Ladino | 99,6% | 100,0% | 99,6% | 76,8% |
| Ranger | 99,9% | 99,6% | 99,2% | 79,4% |
| Bardo | 99,2% | 99,4% | 99,5% | **51,1%** |

No Nv 1, A e B não mudam praticamente nada (a vitória já é 99%+), enquanto C derruba conjuradores e Bardo para ~50% e alonga as lutas de 1,8 para 7,3 rodadas. Contra o Goblin especificamente, a média de vitória em C cai para **58,5%** (era 99,3%); contra o Rato Gigante, 90,0%.

#### Nível 5 — vitória por classe

| Classe | v3.9 | A | B | C |
| :--- | ---: | ---: | ---: | ---: |
| Bárbaro | 69,7% | 74,6% | 93,7% | 3,0% |
| Guerreiro | 55,2% | 59,9% | 87,1% | 1,0% |
| Paladino | 63,8% | 79,3% | 98,4% | 0,9% |
| Mago | 22,6% | 40,5% | 59,2% | 0,3% |
| Druida | 25,2% | 45,0% | 76,3% | 0,2% |
| Clérigo | 55,8% | 83,2% | 93,4% | 0,0% |
| Ladino | 5,3% | 12,9% | 63,6% | 0,0% |
| Ranger | 17,3% | 36,3% | 69,2% | 0,0% |
| Bardo | 2,1% | 6,8% | 55,2% | 0,0% |

Médias por monstro no Nv 5:

| Monstro | v3.9 | A | B | C |
| :--- | ---: | ---: | ---: | ---: |
| Gigante da Colina (físico) | 42,8% / 3,9 rod. | 52,8% / 4,2 | 75,4% / 4,9 | 1,1% / 6,5 |
| Anhangá (mágico/Fogo) | 27,6% / 3,4 rod. | 44,6% / 3,7 | 79,2% / 4,3 | 0,1% / 3,9 |

- **A** dá o maior salto relativo para as classes mágicas/frágeis (Mago 22,6% → 40,5%; Druida 25,2% → 45,0%; Clérigo 55,8% → 83,2%; Ranger 17,3% → 36,3%), porque a RM natural sobe de 3 para 6 no Nv 5.
- **B** torna o Nv 5 quase trivial para todas as classes (mínimo 55,2%, Bardo; Paladino 98,4%) — a defesa contra magia dobra e contra físico sobe ~30–60%, enquanto o dano dos monstros não mudou.
- **C** colapsa: 0,6% de vitória média; só Bárbaro (3,0%) e Guerreiro/Paladino (~1%) ocasionalmente vencem, porque mantêm dados/bônus fixos maiores e mais PV/Res; todos os conjuradores e o Ladino/Ranger/Bardo ficam em ~0%.

### 4.2 PvE em grupo (4 PCs: Guerreiro, Clérigo, Mago, Ladino)

| Nível | Encontro | v3.9 vitória / rod. / sobrev. | A | B | C |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 1 | 1× Goblin | 100% / 1,0 / 4,0 | 100% / 1,0 / 4,0 | 100% / 1,0 / 4,0 | 100% / 2,7 / 4,0 |
| 1 | 2× Goblin | 100% / 1,3 / 4,0 | 100% / 1,2 / 4,0 | 100% / 1,2 / 4,0 | 100% / 5,1 / 3,9 |
| 1 | 4× Goblin | 100% / 2,4 / 4,0 | 100% / 2,4 / 4,0 | 100% / 2,3 / 4,0 | **92,5% / 12,4 / 2,6** |
| 5 | 1× Gigante da Colina | 100% / 1,7 / 4,0 | 100% / 1,8 / 4,0 | 100% / 1,7 / 4,0 | 99,5% / **9,4** / 2,9 |
| 5 | 2× Gigante da Colina | 100% / 3,0 / 3,7 | 100% / 2,9 / 3,8 | 100% / 3,0 / 4,0 | **4,0% / 13,1 / 0,1** |
| 5 | 4× Gigante da Colina | 65,5% / 7,9 / 1,3 | **86,0% / 7,4 / 2,0** | **98,0% / 5,8 / 3,3** | 0% / 6,4 / 0,0 |
| 10 | 1× Dragão Ancestral | 97,0% / 6,2 / 3,1 | 100% / 5,9 / 3,3 | 100% / 5,7 / 3,7 | **0% / 13,8 / 0,0** |
| 10 | 2× Dragão Ancestral | 1,0% / 7,5 / 0,0 | 1,0% / 9,3 / 0,0 | **16,0% / 11,4 / 0,4** | 0% / 7,0 / 0,0 |
| 10 | 4× Dragão Ancestral | 0% / 3,9 / 0,0 | 0% / 4,3 / 0,0 | 0% / 5,0 / 0,0 | 0% / 3,8 / 0,0 |

**Leitura:**
- **A** transforma o 4× Gigante (Nv 5) de “difícil com 65,5% e 1,3 sobrevivente” em **86,0% e 2,0 sobreviventes**. O grupo vence mais e sofre menos — bom para tom heroico, mas achata o encontro. Em Nv 10, o grupo passa a 100% contra 1 dragão, mas continua em 1% contra 2 dragões e 0% contra 4: a curva 1→2→4 continua descontínua.
- **B** torna o 4× Gigante **98%** com 3,3 sobreviventes (quase automático) e sobe 2× Dragão de 1% para **16%**; ainda há um penhasco entre 1 dragão (100%) e 2 dragões (16%). O encontro de Nv 5 deixa de ser desafio.
- **C** inverte o sinal: o 4× Goblin cai para 92,5% e 12,4 rodadas no Nv 1; 2× Gigante vira **4%** (era 100%) e 1× Dragão vira **0%** (era 97%), com o grupo morrendo em ~14 rodadas sem conseguir atravessar 140 PV com dano mínimo de 1/3. É a evidência mais direta de que o dano sem atributo não é jogável com a `Res` da v3.9.

---

## 5. Combate PvP

### 5.1 Médias por classe (round-robin, 300 duelos por par)

#### Nível 1

| Classe | v3.9 | A | B | C |
| :--- | ---: | ---: | ---: | ---: |
| Bárbaro | 79,1% | 85,5% | 85,1% | **98,2%** |
| Guerreiro | 73,4% | 72,8% | 72,5% | 78,7% |
| Paladino | 71,0% | 78,9% | 84,6% | 77,5% |
| Mago | 26,0% | 32,6% | 27,3% | 14,0% |
| Druida | 40,1% | 38,5% | 33,0% | 36,2% |
| Clérigo | 28,5% | 29,4% | 50,4% | 36,3% |
| Ladino | 41,1% | 34,4% | 21,1% | 19,8% |
| Ranger | 52,4% | 43,7% | 46,3% | 58,1% |
| Bardo | 38,5% | 34,3% | 29,8% | 31,3% |

#### Nível 5

| Classe | v3.9 | A | B | C |
| :--- | ---: | ---: | ---: | ---: |
| Bárbaro | 77,0% | 78,5% | 69,7% | 79,9% |
| Guerreiro | 76,6% | 72,0% | 67,2% | 70,0% |
| Paladino | 80,7% | 77,3% | 80,0% | 73,9% |
| Mago | 37,4% | 39,5% | 29,3% | 29,8% |
| Druida | 29,6% | 25,2% | 26,5% | 22,4% |
| Clérigo | 48,5% | 64,0% | **90,3%** | **90,8%** |
| Ladino | 27,1% | 21,1% | 19,9% | 14,8% |
| Ranger | 47,6% | 52,2% | 46,7% | 52,0% |
| Bardo | 25,5% | 20,2% | 20,4% | 16,5% |

#### Nível 10

| Classe | v3.9 | A | B | C |
| :--- | ---: | ---: | ---: | ---: |
| Bárbaro | 75,2% | 64,3% | 61,4% | 65,8% |
| Guerreiro | 62,2% | 64,4% | 65,3% | 61,7% |
| Paladino | 66,3% | 78,0% | 81,0% | 71,7% |
| Mago | 50,9% | 49,8% | 32,6% | 42,6% |
| Druida | 17,2% | 21,8% | 25,3% | 23,3% |
| Clérigo | 70,3% | **83,1%** | **93,9%** | **96,6%** |
| Ladino | 20,3% | 17,4% | 18,3% | 9,8% |
| Ranger | 64,3% | 53,1% | 52,8% | 67,5% |
| Bardo | 23,4% | 18,1% | 19,5% | 11,0% |

### 5.2 Dispersão e duração

| Nível | Métrica | v3.9 | A | B | C |
| :---: | :--- | ---: | ---: | ---: | ---: |
| 1 | `spread` (maior − menor) | 0,530 | 0,562 | 0,640 | 0,843 |
| 1 | Rodadas médias | 1,9 | 2,1 | 2,7 | 7,0 |
| 1 | Empates (limite de 160 turnos) | 0 | 0 | 0 | 0 |
| 5 | `spread` | 0,552 | 0,583 | 0,704 | 0,761 |
| 5 | Rodadas médias | 2,2 | 2,4 | 3,0 | 8,4 |
| 5 | Empates | 0 | 0 | 0 | 0 |
| 10 | `spread` | 0,580 | 0,658 | 0,756 | 0,869 |
| 10 | Rodadas médias | 2,5 | 2,8 | 3,4 | 10,6 |
| 10 | Empates | 0 | 0 | 0 | 0 |

### 5.3 Leitura por cenário

**A — piora suave, com Clérigo em destaque**
- A dispersão sobe em todos os níveis (+0,032 no Nv 1, +0,031 no Nv 5 e +0,078 no Nv 10). O Clérigo passa de 70,3% para **83,1%** no Nv 10 e de 48,5% para 64,0% no Nv 5.
- No Nv 10, o Paladino sobe 66,3% → 78,0% e o Bárbaro cai 75,2% → 64,3%; no Nv 1, Bárbaro/Paladino sobem e Ranger/Ladino caem. O ganho de resistência permite que o Clérigo (mais armadura + RM natural alta + dano Radiante pela metade da RM) sobreviva tempo suficiente para castigar os tanques com *Chama Sagrada*.
- Duração aumenta pouco (1,9 → 2,1; 2,2 → 2,4; 2,5 → 2,8). Não há empates, mas o espaço para contra-ataque quase não muda.

**B — desequilíbrio estrutural**
- Clérigo vira o topo isolado: **50,4%** no Nv 1, **90,3%** no Nv 5 e **93,9%** no Nv 10. No Nv 5 ele vence todos os outros: Guerreiro 96%, Ladino 98%, Bardo 99%, Ranger 91%, Mago 87%, Druida 83%, Paladino 83%, Bárbaro 84% (300 duelos por par). No Nv 10, fica entre 89% e 99% contra todas as classes.
- O motivo é a interação de três fatores: (1) Espírito alto agora dá RM natural igual ao atributo (10–14), praticamente anulando dano mágico de quem tem Espírito menor; (2) o Clérigo mantém armadura física e ainda tem Corpo razoável, então não é tão frágil quanto o Mago; (3) *Chama Sagrada* é Radiante e usa **metade** da RM — como a RM dos alvos disparou, a metade castiga os marciais de Espírito baixo (5–6 → meia RM 2–3) enquanto o Clérigo quase não sofre dano mágico.
- Classes mágicas caem no Nv 5/10 (Mago 37,4% → 29,3% / 50,9% → 32,6%) porque seus alvos agora têm RM enorme; o dano delas não acompanha. Bárbaro cai no Nv 10 (75,2% → 61,4%) porque apanha da magia Radiante e de ataques que perfuram sua RF alta via metade da RM.
- A dispersão cresce 11–18 pontos percentuais e a duração sobe ~30–40%, mas os duelos ainda terminam. Não há empates porque o mínimo de 1/3 garante progresso, mas a experiência é de atrito e de domínio do Clérigo.

**C — dano sem atributo concentra ainda mais o poder**
- No Nv 1, **Bárbaro 98,2%**: sem o atributo, o `2d3 + 4` do Martelo de Guerra + Fúria domina os `1d3 + 1/2` das armas leves e os `1d3` das magias; ele vence 94–99% dos pares (Guerreiro 94%, Paladino 98%, todos os conjuradores ≥99%). O Mago cai para 14,0% e o Ladino 19,8%.
- No Nv 5/10, **Clérigo 90,8% / 96,6%**: Radiante pela metade da RM + dados `2d3/3d3` fixos + alta sobrevivência relativa (armadura e atributos de defesa intactos). No Nv 5 o Clérigo vence 70–99% dos pares; no Nv 10, 90–99%.
- A duração explode: **7,0 / 8,4 / 10,6 rodadas** (vs. 1,9 / 2,2 / 2,5). O `spread` chega a 0,843 / 0,761 / 0,869. Mesmo sem empates no limite de 80 rodadas, os duelos ficam longos e decididos por dados/bônus fixos e pelo piso de 1/3.

---

## 6. Cenário C — queda de dano (DPR)

DPR médio por ação contra o monstro físico de referência do nível (Goblin / Gigante da Colina / Dragão Ancestral), com o mesmo fluxo de dados entre v3.9 e C:

| Classe | Nv 1 v3.9 | Nv 1 C | Razão | Nv 5 v3.9 | Nv 5 C | Razão | Nv 10 v3.9 | Nv 10 C | Razão |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bárbaro | 14,23 | 4,97 | 35% | 12,48 | 2,47 | 20% | 7,02 | 1,92 | 27% |
| Guerreiro | 10,55 | 1,61 | 15% | 10,20 | 1,66 | 16% | 6,29 | 1,66 | 26% |
| Paladino | 10,42 | 1,51 | 14% | 9,66 | 1,43 | 15% | 6,77 | 1,72 | 25% |
| Mago | 8,67 | 1,13 | 13% | 8,50 | 1,16 | 14% | 5,71 | 1,43 | 25% |
| Druida | 9,56 | 1,17 | 12% | 7,83 | 1,11 | 14% | 4,27 | 0,90 | 21% |
| Clérigo | 10,48 | 1,49 | 14% | 12,21 | 1,63 | 13% | 10,86 | 1,55 | 14% |
| Ladino | 11,59 | 2,36 | 20% | 9,55 | 1,41 | 15% | 5,15 | 1,22 | 24% |
| Ranger | 10,66 | 1,60 | 15% | 10,53 | 1,72 | 16% | 9,61 | 2,69 | 28% |
| Bardo | 9,53 | 1,19 | 12% | 7,79 | 1,07 | 14% | 4,27 | 0,90 | 21% |

**Leitura:**
- A e B mantêm o DPR **idêntico** ao da v3.9 (mesma regra de dano; só a defesa muda). O problema deles é de durabilidade/PvP, não de ofensa.
- Em C, o dano cai para **12–35%** do original já no Nv 1 e para **13–28%** nos níveis 5/10. A exceção parcial é o Bárbaro no Nv 1 (35%) porque `2d3 + 4` tem mais dados e bônus fixo; o Ladino no Nv 1 (20%) porque o Ataque Furtivo adiciona `1d3`.
- Contra a `Res` 7–13 dos monstros de Nv 5/10, o dano bruto sem atributo fica abaixo ou perto da redução e cai no piso de 1/3 quase sempre. Exemplo: Guerreiro Nv 10 com Espada Curta + Mestre de Armas 3 causa `1d3 + 4` (5–7 bruto) contra `Res 13` → dano final 1–2; são necessárias dezenas de ações para derrubar 140 PV, enquanto o monstro mantém `4d6 + 4`.
- **Assimetria:** o `Atk` dos monstros já inclui o atributo e não foi reduzido por C. Em C, os PCs perdem o atributo no dano enquanto os monstros mantêm o dano cheio — daí o colapso de PvE e a sensação de “bater com vara de plástico” no PvP.

---

## 7. Recomendações

1. **Manter a v3.9 como está** (dano com atributo, `+5 PV/PP`, resistência natural `÷4`, `Res` oficial). Ela é o único dos quatro pacotes que mantém PvE e PvP coerentes nos três níveis.
2. **Rejeitar B e C.** B não é uma variação de resistência, é uma mudança estrutural na Economia de Atributos — Espírito vira oferta e defesa simultaneamente e o Clérigo se torna quase imbatível (90–94% no PvP de Nv 5/10). C já havia sido reprovado no playtest anterior e continua inviável: 0,6% de vitória média em PvE no Nv 5 e 0% no Nv 10 em grupo.
3. **Se A for desejada como variante de mesa “heroica”**, trate-a como opção explícita e não como padrão; antes, avalie:
   - reduzir a interação de *Chama Sagrada*/Radiante com a metade da RM (ou usar RM cheia) para não transformar o Clérigo em outlier (83,1% no Nv 10 em A);
   - revisar Formas (Forma Robusta chega a RF 9 em A) e criaturas com `Res` fixa;
   - aceitar que encontros de Nv 5 (4× Gigante) ficam bem mais fáceis (86% em A) e que a curva 1→2→4 dragões no Nv 10 continua quebrada (100% / 1% / 0%).
4. **Se o objetivo é mais sobrevivência sem distorcer PvP**, prefira ajustes pontuais (por exemplo, `+PV/+PP` adicionais concentrados em classes frágeis, ou redução de dano específica para o problema que se quer resolver) em vez de um divisor global.
5. **Fora do escopo, mas exposto pelos testes:** o Nv 10 já tem 0% de vitória em PvE 1v1 e apenas 1% em 4 PCs vs 2× Dragão na v3.9; o Bardo/Ladino/Druida seguem no piso do PvP (17–23% no Nv 10) e o Clérigo já é topo no Nv 10 (70,3%). Esses pontos merecem uma análise própria, independente de A/B/C.

---

## 8. Arquivos e rastreabilidade

- `tests/playtest/v39-cenarios-abc.test.ts` — harness Vitest com os quatro cenários (v3.9, A, B, C), níveis 1/5/10, PvP round-robin, PvE 1v1 (8 monstros, incluindo Supremos de Referência no Nv 10), encontros em grupo 1×/2×/4×, DPR e dano recebido. Suíte executada com `npx vitest run tests/playtest/v39-cenarios-abc.test.ts` e com `npm test` (22 arquivos, 197 testes, todos passando).
- `qa/playtest-v3.9/resultados-cenarios-abc.json` — saída bruta completa (perfis, snapshots, DPR, PvP matrizes, PvE linhas e grupo).
- **Nenhuma alteração** foi feita em `docs/mini-d6.md`, `docs/DESIGN.md`, `src/`, `functions/`, MCP ou testes oficiais de regras; a versão do projeto permanece **3.9.0**.
