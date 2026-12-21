# Relatório de QA — Mini-d6 RPG v3.0

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.0*, por Bruno La Porta Welausen  
> **Data:** 29/11/2026  
> **Tipo:** revisão de regras (QA de jogo de mesa)  
> **Escopo:** consistência, contradições, casos de borda, balanceamento matemático, progressão, economia e experiência de mesa.  
> **Método:** leitura integral do documento, modelagem das distribuições de 3d6/4d6 e comparação de números de classes, monstros e itens.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura; nenhuma regra foi alterada sem confirmação.

---

## Como ler este relatório

| Nível | Significado | Ação recomendada |
| :---: | :--- | :--- |
| **P0** | Impede rodar a regra como escrita ou quebra o jogo em mesa | Corrigir antes de qualquer campanha publicada |
| **P1** | Desbalanceamento grave ou ambiguidade que aparece toda sessão | Corrigir na próxima versão |
| **P2** | Atrito de mesa, inconsistência local, clareza | Corrigir quando possível |
| **P3** | Polimento, exemplos, formatação | Backlog |

**Convenções:**  
- `l. X` = linha aproximada no arquivo `docs/mini-d6.md`.  
- “Contradição” = duas regras não podem ser verdadeiras ao mesmo tempo.  
- “Lacuna” = a regra não existe, mas é necessária para resolver uma situação prevista.  
- “Ambiguidade” = existe regra, mas ela admite leituras diferentes com impactos diferentes.  
- “Risco” = a regra funciona, mas produz um resultado indesejado com frequência.

---

## Sumário executivo

1. **O núcleo é bom.** `3d6 + atributo`, três atributos, defesa separada de resistência e classes arquetípicas formam uma base sólida, leve e fácil de explicar. O problema não é o motor; é a camada de exceções.
2. **Críticos e falhas críticas são frequentes demais.** Cada um ocorre em **7,41%** das rolagens de 3d6. Juntos, **16,67%** de todas as rolagens disparam um evento especial. Com vantagem/desvantagem, o total sobe para **~18,2%**.
3. **O Crítico Aprimorado do Guerreiro quebra a base.** No NP1 ele dá **25,93%** de acerto automático; no NP2, **50%**; no NP3, **~50,93%** — ignorando a Defesa. Metade dos ataques de um guerreiro acerta automaticamente, independentemente do alvo.
4. **A economia de ações permite “guardar” uma Ação Principal.** O personagem pode pular o turno, acumular uma Ação Bônus e, no turno seguinte, atacar/usar poder duas vezes. Isso torna *Surto de Ação* (5 PP) e *Agilidade* (4 PP) redundantes e abre combos de duas magias por turno.
5. **Não existe dificuldade para testes de resistência.** O texto diz “o alvo testa Corpo/Espírito”, mas nunca define a CD. Isso bloqueia paralisia, sono, medo, veneno, agarrão e várias condições.
6. **Monstros não têm bônus de ataque e a defesa mágica contradiz os blocos.** `Atk: 1d6+3` é dano, não bônus de ataque. Além disso, o texto diz que a defesa mágica de monstros é `10 + Espírito`, mas o Cultista (Espírito 8) tem Mág 11, não 18; o Dragão (Espírito 18) tem Mág 23, não 28.
7. **Controle pode travar um chefe por 3 a 9 turnos.** *Paralisia* (2 PP) e *Distorção Sonora* (2 PP) não pedem teste; *Metamorfose* (5 PP) não permite repetição. Com o crítico automático em alvo paralisado, um chefe morre em uma rodada.
8. **Redução de dano e bônus de defesa acumulam sem limite.** Um guerreiro/bárbaro com Placas (+8), Inabalável (−3), Fúria (+1) e traço de classe (+1) chega a **13 de redução**: um monstro de nível 5 causa, em média, 11 e passa a causar **1**. A defesa mágica pode chegar a 26+ com itens e buffs.
9. **Descanso curto é ilimitado.** “Após qualquer combate ou cena de risco” recupera 2d3 PV e 2d3 PP. Isso elimina a gestão de recursos que o próprio texto promete.
10. **A economia é invertida.** O personagem começa com 100 PO; um encontro de nível 1 rende 1–6 PO *para o grupo*; uma poção de cura custa 30 PO e cura 1d6; um item lendário custa 1.950 PO. O loot não sustenta os preços.
11. **A criação de personagem é assimétrica.** O Humano não pode somar +1 no mesmo atributo que a classe já bonifica — e, por isso, não alcança 10 no atributo principal, enquanto outras raças alcançam. O Mago começa com 3 poderes; Bárbaro e Guerreiro começam com 1 passivo e nenhum ativo.
12. **A progressão de PV não acompanha o dano.** PV médio sobe ~2,2× do nível 1 ao 15; o dano de monstro sobe ~6×. O jogo vira “rocket tag” a partir do nível 5: monstros matam PCs em 2–3 golpes, PCs precisam de 4–11 golpes para matar monstros.
13. **O texto promete “combate tático e equilibrado”, “curva previsível” e “chefes Dark Souls”, mas a matemática atual entrega outra coisa:** combate curto e swingado, com críticos automáticos e controle dominante. A promessa é boa; a execução precisa de uma passada de balanceamento.
14. **Recomendação:** uma errata de 2–3 páginas cobrindo 11 regras P0 + uma matriz de playtest por nível. O custo é baixo porque a maioria das correções é de texto e números, não de redesign.

---

## O que está bom (e deve ser preservado)

- **O motor 3d6 + atributo é excelente** para o propósito: curva central, leitura rápida, pouca matemática e compatibilidade com apenas d6.
- **Três atributos** (Corpo/Mente/Espírito) são suficientes e permitem mapear quase tudo sem lista extensa de perícias.
- **Separar Defesa (evitar o golpe) de Resistência (mitigar dano)** é uma ideia forte e diferencia o sistema de “AC única” de D&D.
- **As classes são reconhecíveis** e cobrem os arquétipos clássicos; a estrutura de poderes passivos/ativos em 3 níveis é fácil de expandir.
- **O bestiário com folclore brasileiro** é o maior diferencial do produto. As criaturas têm identidade, lore e ganchos de aventura; isso vale mais do que dezenas de monstros genéricos.
- **A tabela de condições e a tabela de danos contínuos** são um bom ponto de partida; só precisam de CD, duração e repetição de teste.
- **A progresão por XP e a tabela de níveis** são simples e legíveis; o problema é a calibragem, não a estrutura.
- **O tom do texto** é convidativo e “plug-and-play”; a forma como apresenta raças, classes e itens é adequada para iniciantes.

---

# 1. Falhas críticas (P0)

## P0-01 — Crítico automático e falha automática em 7,41% cada

**Onde:** Rolagem de dados (l. 88–96), Testes e Resoluções (l. 735–760), Combate (l. 786–788).

**O que está escrito:**  
> “Sucesso Crítico: Ocorre sempre que a rolagem contiver **ao menos dois dados com face 6**… É um acerto automático que ignora a Defesa do alvo.”  
> “Falha Crítica: Ocorre sempre que a rolagem contiver **ao menos dois dados com face 1**… A ação falha automaticamente.”

**Problema:** a regra vale para *qualquer* teste de 3d6, inclusive perícias e resistências. Com 3d6:

- P(≥2 seis) = 16/216 = **7,41%**;
- P(≥2 uns) = 16/216 = **7,41%**;
- P(qualquer evento especial: crítico, falha ou proeza) = **16,67%**.

Isso significa que um especialista com atributo 10 falha uma tarefa Fácil **7,4%** das vezes, e um leigo com atributo 4 passa uma tarefa Heroica **7,4%** das vezes. A curva de sino deixa de ser “previsível e consistente” justamente nos extremos. Além disso, o texto não deixa claro se o crítico de perícia “ignora a dificuldade” ou se é só combate; a seção de Testes sugere que é universal.

**Números:**

| Evento | 3d6 | Vantagem (4d6 altos) | Desvantagem (4d6 baixos) |
| :--- | ---: | ---: | ---: |
| Crítico (≥2 seis) | 7,41% | 13,19% | 1,62% |
| Falha crítica (≥2 uns) | 7,41% | 1,62% | 13,19% |
| Triplo 6 | 0,46% | 1,62% | 0,08% |
| Triplo 1 | 0,46% | 0,08% | 1,62% |
| Proeza (triplo 2–5) | 1,85% | 3,40% | 3,40% |
| Qualquer evento especial | 16,67% | ~18,21% | ~18,21% |

**Impacto:** combate e perícias ficam muito mais aleatórios do que o texto promete. O crítico automático também torna a Defesa menos relevante: 7,4% dos ataques ignoram qualquer defesa, e isso cresce para 13,2% com vantagem.

**Correção sugerida (opção A, recomendada):** confirmar o crítico/falha pelo resultado do teste.

> **Sucesso Crítico:** ocorre quando a rolagem contém ao menos dois dados 6 **e** o total do teste já seria igual ou superior à Defesa/dificuldade. Nesse caso, o ataque ignora a Defesa e causa dano máximo em **um** dado de dano (ou concede uma vantagem tática, à escolha do jogador). Um Triplo 6 é sempre Crítico Caótico: ignora Defesa e Resistência, dobra o dano máximo e gera um efeito narrativo.
>
> **Falha Crítica:** ocorre quando a rolagem contém ao menos dois dados 1 **e** o total do teste já seria inferior à Defesa/dificuldade. A ação falha com uma complicação. Um Triplo 1 é sempre Desastre Caótico.
>
> **Testes sem Defesa (perícias):** use a mesma confirmação: o crítico só vale se o teste já seria sucesso; a falha crítica só vale se o teste já seria falha.

**Opção B (mais simples):** crítico apenas em Triplo 6 e falha apenas em Triplo 1; dois 6/dois 1 concedem apenas +1 dado de dano ou uma complicação menor, sem auto-sucesso/falha.

**Esforço:** baixo (1 parágrafo + 1 exemplo).

---

## P0-02 — Crítico Aprimorado do Guerreiro chega a ~51% de acerto automático

**Onde:** Guerreiro, poder *Crítico Aprimorado* (l. 308–342).

**O que está escrito:**  
> Nível 1: “Crítico com dois 6 OU dois 5”  
> Nível 2: “Crítico com dois 6, dois 5 OU dois 4”  
> Nível 3: “Crítico com dois 6, 5 ou 4; Triplos menores viram Crítico Caótico”

**Números:**

- NP1: P(≥2 dados em {5,6}) = 3·(1/3)²·(2/3) + (1/3)³ = **25,93%**;
- NP2: P(≥2 em {4,5,6}) = 3·(1/2)²·(1/2) + (1/2)³ = **50,00%**;
- NP3: 50% + triplos 2/3 (2/216 = 0,93%) ≈ **50,93%**.

Como o crítico ignora a Defesa, o guerreiro acerta automaticamente **metade dos ataques**, independentemente da defesa do alvo, e causa dano máximo. Isso não é “expandir a margem”; é substituir a defesa por uma moeda.

**Impacto:** quebra a base do jogo, ofusca todas as outras classes e torna chefes com Def alta irrelevantes. Também interage com *Mestre de Armas*, *Veterano* e *Ataque Furtivo* de formas imprevisíveis.

**Correção sugerida:**

> **Crítico Aprimorado (revisado):**  
> Nível 1: crítico com dois 6 ou dois 5, **apenas se o ataque já acertaria**.  
> Nível 2: crítico com dois 6 ou dois 5; se acertar com dois 4, causa +1d6 de dano extra.  
> Nível 3: crítico com dois 6 ou dois 5; dois 4 causam +2d6; triplos 2–5 causam +1d6 e concedem uma proeza menor.  
> A margem de crítico não se acumula com outras fontes; use a melhor.

**Esforço:** baixo (reescrever uma linha da tabela).

---

## P0-03 — Ação Bônus permite “guardar” uma Ação Principal e usá-la depois

**Onde:** Movimentação e Ação (l. 933–970).

**O que está escrito:**  
> “**Ação bônus** acontecem quando o personagem voluntariamente deixa de fazer uma ação principal no seu turno, ficando com uma ação bônus acumulada, não é possível acumular mais do que uma ação bônus. Também podem ser causadas por poderes ou efeitos, elas têm o mesmo peso de uma **Ação Principal**.”  
> “**Ação Bônus:** O mesmo que uma ação principal… Atacar, Usar poder, Fugir, Ajudar.”

**Problema:** o personagem pode, no turno 1, não fazer a ação principal, acumular uma Ação Bônus e, no turno 2, usar a Ação Bônus **e** a Ação Principal. Isso equivale a **duas Ações Principais no mesmo turno**, de graça. É estritamente melhor que:

- *Surto de Ação* (Guerreiro, 5 PP) — 1 Ação Principal extra;
- *Agilidade* (Ladino, 4 PP) — 2 Ações Principais no mesmo turno.

Além disso, a regra diz que a Ação Bônus “tem o mesmo peso de uma Ação Principal”, mas também que “não é possível acumular mais do que uma”. As duas frases juntas permitem o loop acima. Não há limite de reações por rodada, então o personagem também pode fazer vários Golpes de Oportunidade.

**Impacto:** o recurso mais valioso do jogo (ação) deixa de ser limitado. Um conjurador pode pular um turno e, no seguinte, lançar duas magias; um guerreiro pode atacar duas vezes com a mesma arma; um ladino pode atacar, usar *Golpe Oportuno* e ainda ter a ação principal. Isso distorce todo o combate.

**Correção sugerida:**

> **Economia de ações (revisada):**  
> No seu turno, você tem:  
> - **1 Ação Principal** (atacar, usar poder, correr, ajudar, etc.);  
> - **1 Ação Menor** (sacar/guardar item, mirar, interagir, mover-se adicionalmente, etc.);  
> - **Movimento de até 5 m**, que não consome Ação Menor;  
> - **1 Reação por rodada**, que recarrega no início do seu turno.  
> Efeitos que concedem “Ação Bônus” concedem **uma ação adicional no mesmo turno**, uma vez por rodada, e **não se acumulam** com *Surto de Ação* ou *Agilidade*.  
> O Golpe de Oportunidade consome a Reação.

**Também corrigir as contradições de movimento:**

- “Movimentar-se” não deve ser Ação Menor se o movimento de 5 m é gratuito; use Ação Menor para **movimento adicional** (ex.: +2 m) ou para manobras.
- “Saltar” não pode ser Ação Principal **e** Ação Menor ao mesmo tempo. Escolha: saltar é parte do movimento (até metade do Corpo) ou Ação Principal com corrida (até o Corpo total).
- “Correr” deve ser Ação Principal que dobra o movimento, não uma ação separada de movimento.

**Esforço:** médio (reescrever a seção inteira, ~1 página).

---

## P0-04 — Não existe dificuldade para testes de resistência

**Onde:** Poderes (l. 652), Condições (l. 688–703), Combate (l. 774–824).

**O que está escrito:**  
> “O alvo resiste utilizando o atributo indicado pelo poder (Corpo para efeitos físicos/venenos, Mente para ilusões/encantamentos/agilidade, Espírito para controle mental/sono/medo).”  
> “Teste de Corpo a cada turno para resistir…”  
> “Teste de Espírito/Corpo no final de cada turno para encerrar.”

**Problema:** não há CD. O mestre não sabe se o alvo precisa tirar 10, 12, 15 ou 18. Isso afeta praticamente todos os poderes de controle, venenos, medo, agarrão, paralisia, sono, petrificação e várias criaturas. Sem isso, a regra não é executável de forma consistente.

**Correção sugerida (fórmula recomendada):**

> **CD de resistência** = `10 + atributo de conjuração` (Espírito, para a maioria dos poderes).  
> Exemplos: conjurador com Espírito 5 → CD 15; Espírito 10 → CD 20; Espírito 15 → CD 25.  
> O alvo rola `3d6 + atributo indicado`; sucesso se o total for **igual ou maior** que a CD.  
> **Alternativa (teste oposto, mais “swingy”):** o conjurador rola `3d6 + Espírito` e o alvo rola `3d6 + atributo`; em empate, o defensor vence.  
> **Elite/chefe:** +2/+4 na CD **ou** Vantagem no teste do alvo (escolha uma das opções, não as duas). Se quiser que chefes sejam mais resistentes a controle, use o teste oposto ou dê a eles Resistência Lendária (P0-06).

**Por que essa fórmula:** com atributos iguais, o alvo precisa de 10+ no 3d6, ou seja, **62,5%** de sucesso — a mesma chance base de um ataque contra defesa igual. Contra alvos com atributo menor, o controle fica mais confiável; contra atributos maiores, menos confiável. Isso é exatamente o comportamento desejado para controle: forte contra lacaios, arriscado contra chefes. **Nota:** no nível 1, um conjurador com Espírito 10 (CD 20) contra um alvo com Espírito 5 dá apenas 9,3% de resistência; se a mesa achar isso forte demais, use o teste oposto ou reduza a CD em 2.

**Esforço:** baixo (1 caixa + 1 tabela de exemplos).

---

## P0-05 — Monstros não têm bônus de ataque e a defesa mágica contradiz os blocos

**Onde:** Inimigos (l. 1051–1060), Gerador de Monstros (l. 1109–1125), blocos de criaturas (l. 1126–1630).

**Problema 1 — ataque:** os blocos trazem `Atk: 1d6 + 3`, mas isso é **dano**, não bônus de ataque. A tabela do gerador chama a coluna de “Ataque (Dano Sugerido)”. Não há regra dizendo como o monstro rola o ataque: `3d6 + Corpo`? `3d6 + Mente`? `3d6 + nível`? Sem isso, o mestre não consegue rodar o bestiário.

**Problema 2 — defesa mágica:** o texto diz:

> “a defesa física de uma criatura segue a armadura natural/agilidade indicada em **Def**, enquanto ataques de poder contra ela são defendidos pelo atributo **Espírito** (10 + Espírito).”

Mas os blocos contradizem isso:

| Criatura | Espírito | `10 + Espírito` | Mág listado |
| :--- | ---: | ---: | ---: |
| Cultista (N1) | 8 | 18 | 11 |
| Harpia (N2) | 9 | 19 | 13 |
| Carniçal (N3) | 10 | 20 | 15 |
| Aparição (N4) | 11 | 21 | 17 |
| Dragão Ancestral (N10) | 18 | 28 | 23 |

Ou seja: ou a fórmula `10 + Espírito` está errada para monstros, ou os valores de `Mág` estão errados. Hoje, um mestre que siga o texto e um que siga o bloco chegam a resultados diferentes por 5–7 pontos.

**Problema 3 — defesa física:** o texto diz que a defesa física do monstro é o `Def` listado, mas a regra geral de combate diz `10 + Corpo`. Para o Cultista (Corpo 7), isso seria 17, mas o bloco diz 10. A diferença é enorme.

**Correção sugerida (template de monstro):**

> **Bônus de ataque** = atributo principal da criatura (Corpo para corpo a corpo, Mente para distância, Espírito para magia).  
> **Ataque** = `3d6 + bônus de ataque` vs. Defesa do alvo.  
> **Dano** = valor listado em `Atk` (o atributo já está embutido; não some novamente).  
> **Defesa Física** = valor listado em `Def`.  
> **Defesa Mágica** = valor listado em `Mág`; se não houver, use `Def + 1`.  
> **CD de habilidades** = `10 + atributo principal` (geralmente Espírito), ou use a fórmula do P0-04. Chefes com atributos altos são naturalmente resistentes; se quiser que sejam vulneráveis, use o teste oposto.

**Esforço:** baixo (1 caixa de template + revisão dos blocos que não têm `Mág`).

---

## P0-06 — Controle pode travar um chefe por 3 a 9 turnos sem repetição de teste

**Onde:** Poderes (l. 621–658), classes (Mago, Bardo, Clérigo, etc.), condições (l. 688–703).

**Exemplos problemáticos:**

- **Paralisia (Mago, 2 PP):** “Congela o inimigo no lugar por X turnos. X = 1d3 / 2d3 / 3d3.” **Não pede teste.**
- **Distorção Sonora (Bardo, 2 PP):** “Atordoa o alvo por 1 turno / 2 turnos / 2 turnos e 1d3 sônico.” **Não pede teste.**
- **Metamorfose (Mago, 5 PP):** transforma inimigo em animal por 3 turnos; **não há repetição de teste**.
- **Sono (Mago/Bardo, 2 PP):** até 3d3 turnos; o alvo testa Espírito, mas não repete.
- **Padrão Hipnótico (Bardo, 3 PP):** área média, testa Mente ou fica imóvel; sem repetição.

A única proteção é: “Poderes de efeito de controle ou incapacitação… não podem ser aplicados em sequência no mesmo alvo, sendo necessário um espaço de pelo menos 1 turno do adversário.” Isso não impede uma única paralisia de 9 turnos, nem permite que o alvo se livre antes. E, como alvos paralisados/inconscientes sofrem **crítico automático** a 1,5 m, o chefe morre em uma rodada.

**Impacto:** o combate contra chefes vira “quem vence a iniciativa e acerta o controle primeiro”. Não é “Dark Souls”; é “save or die” com dado.

**Correção sugerida:**

> **Controle (regra geral):** todo efeito de controle/incapacitação permite um teste no **fim de cada turno do alvo** para terminar, exceto se o poder disser explicitamente “1 turno”.  
> **Duração máxima em elite/chefe:** efeitos de controle duram no máximo **2 turnos** em criaturas de elite ou chefe.  
> **Resistência lendária:** um chefe pode gastar **1 Reação** para passar automaticamente em um teste de resistência, **1× por combate** (ou 3× para chefes de nível 10+).  
> **Imunidade temporária:** uma criatura que passa no teste fica imune ao mesmo efeito da mesma fonte por **1 turno**.  
> **Paralisia e Distorção Sonora:** adicionar “o alvo testa …” e “no fim de cada turno, repete o teste”.

**Esforço:** médio (revisar 6–8 poderes + 1 regra geral).

---

## P0-07 — Redução de dano e bônus de defesa acumulam sem limite

**Onde:** classes (Bárbaro, Guerreiro, Paladino), armaduras (l. 1660–1700), escudos, focos, condições.

**Exemplo de redução de dano:**

| Fonte | Redução |
| :--- | ---: |
| Placas (armadura) | +8 |
| Bárbaro *Inabalável* NP3 | +3 |
| Bárbaro *Fúria* NP3 | +1 |
| Guerreiro *Baluarte de Combate* (escudo/duas mãos) | +1 |
| **Total** | **13** |

Um monstro de nível 5 causa `2d6 + 4` (média 11). Com 13 de redução, o dano mínimo é **1**. O personagem é praticamente imune a dano físico de mesmo nível. Se somar *Pele Grossa* (+3 Defesa) e escudo (+3), a defesa também fica muito alta.

**Exemplo de defesa mágica:**

Aura de Fé (+3), Anel Escudo (+3), Escudo da Fé (+4), Manto Astral (+6) e a base `10 + Espírito` podem levar a Defesa Mágica a **36–41** (com Espírito 10–15). Contra um conjurador com Espírito 10–15, a rolagem precisaria de 11+ a 31+ no 3d6; nos casos mais altos, é **impossível** sem itens ou buffs equivalentes.

**Correção sugerida:**

> **Acúmulo de bônus:** bônus de mesma fonte/nome não se acumulam; use o maior.  
> **Redução de dano:** use a **maior** redução, não a soma; ou some até um máximo de **metade do dano recebido** (arredondado para baixo).  
> **Defesa:** bônus de itens/poderes somam, mas o total de bônus externos é limitado a **+5** (além da base `10 + atributo`).  
> **Margem de crítico:** não acumula; use a melhor.

**Esforço:** baixo (1 caixa + revisão de 3 poderes).

---

## P0-08 — Descanso curto ilimitado elimina a gestão de recursos

**Onde:** Descansos (l. 972–999).

**O que está escrito:**  
> “Frequência: Pode ser feito após qualquer combate ou cena de risco, desde que o local seja minimamente seguro.  
> Recuperação de Vida (PV): Role 2d3 e some ao seu valor atual.  
> Recuperação de Poder (PP): Role 2d3 e some ao seu valor atual.”

**Problema:** não há limite por dia. A party pode descansar após cada combate e recuperar, em média, **4 PV e 4 PP**. Um conjurador com 12 PP recupera 1/3 da reserva a cada luta; em 3 lutas, recupera 12 PP. A “gestão de recursos” que o texto promete desaparece, e as classes mágicas ganham muito mais valor do que as marciais.

**Correção sugerida:**

> **Descanso curto:** máximo de **2 por dia** (ou 1 por cena de risco). Recupera **1d3 PV e 1d3 PP** (ou 2d3, mas com o limite diário).  
> **Descanso longo:** 1× por dia; recupera todos os PV/PP. Sem comida, recupera **metade do máximo** (não metade do atual).  
> **Interrupção:** se o descanso for interrompido, os benefícios só se aplicam se a interrupção ocorrer depois da metade do tempo.

**Esforço:** baixo.

---

## P0-09 — A economia é invertida

**Onde:** Dinheiro (l. 193–195), Loot (l. 1093–1108), Itens (l. 1630–1780).

**Números:**

| Item | Preço | Observação |
| :--- | ---: | :--- |
| Dinheiro inicial | 100 PO | Por personagem |
| Loot comum nível 1 | 1d6 (3,5) PO | **Total do grupo** |
| Loot comum nível 5 | 5d6 (17,5) PO | Total do grupo |
| Loot de chefe nível 10 | 10 × 4 × 1d6 = 140 PO | Total do grupo; 35 PO por personagem |
| Poção de Cura | 30 PO | Cura 1d6 (3,5 PV) |
| Descanso curto | 0 PO | Cura 2d3 (4 PV), ilimitado |
| Placas | 260 PO | +8 Resistência |
| Item lendário *Dysenai* | 1.950 PO | Arma/armadura de fim de jogo |

**Problemas:**

1. **Poção vs. descanso:** a poção custa 30 PO e cura 3,5 PV; o descanso curto é grátis e cura 4 PV, sem limite. A poção é economicamente irracional.
2. **Loot vs. preço:** um chefe de nível 10 rende 35 PO por personagem; um item lendário custa 1.950 PO. São ~56 chefes por item. O loot não sustenta a tabela de preços.
3. **Início vs. loot:** o personagem começa com 100 PO. O loot de nível 1 rende 1–6 PO **para o grupo** (0,875 PO por pessoa, em um grupo de 4); são ~114 encontros para um indivíduo igualar o valor inicial. A riqueza inicial é muito maior do que a renda inicial.
4. **Drop de item:** “chance de item (Mm)” = 50% por monstro, mas a tabela só define a **categoria** (arma, armadura, etc.), não o item específico nem o nível. Um rato gigante pode, em tese, dropar um foco de 1.950 PO. Falta uma tabela de item por nível de desafio.

**Correção sugerida (uma das opções):**

- **Opção A — Loot escalonado:**  
  `Loot comum = (nível de desafio)² × 1d6 PO` por grupo. Nível 1: 1d6; nível 2: 4d6; nível 3: 9d6; nível 5: 25d6; nível 10: 100d6.  
  `Loot de chefe = (nível de desafio)² × nº de jogadores × 1d6 PO`.  
  Isso faz o loot crescer mais rápido que o nível e aproxima o preço dos itens.
- **Opção B — Itens como recompensa:** itens *Dysenai* não são comprados; são encontrados em masmorras/quests. A tabela de preços serve só para itens comuns.
- **Poções:** reduzir para 10 PO e curar `1d6 + 2` (ou `2d3 + 2`); ou manter 30 PO e curar `2d6 + 2`.
- **Drop de item:** tabela por nível de desafio. Ex.: nível 1–2 só itens comuns (até 50 PO); nível 3–5 até 150 PO; nível 6–8 até 500 PO; nível 9–10 até 1.500 PO; *Dysenai* só como tesouro de chefe.

**Esforço:** médio (1 tabela de loot + 1 tabela de itens por nível).

---

## P0-10 — Humano é a raça mais fraca e as classes começam com 1 a 3 poderes

### P0-10a — Humano

**Onde:** Raças (l. 213–220).

**O que está escrito:**  
> “+1 em um Atributo à sua escolha (não podendo ser o mesmo bônus recebido pela classe).”

**Problema:** a restrição impede o Humano de somar +1 no atributo que a classe já bonifica. Exemplo: um Humano Bárbaro (+2 Corpo) não pode colocar +1 em Corpo; no máximo, chega a 5 + 2 (dado) + 2 (classe) = **9** em Corpo. Um Anão Bárbaro chega a 5 + 2 + 2 + 1 = **10**. O texto diz que o teto 10 é o “ápice do potencial inicial” e cita o Gnomo Mago; o Humano é a única raça cujo bônus racial **não pode reforçar o atributo principal da classe**. Isso contradiz a fantasia de “versatilidade” e torna o Humano a pior escolha para a maioria das classes.

Além disso, “não podendo ser o mesmo bônus recebido pela classe” é ambíguo: significa “não pode escolher um atributo que a classe bonifica” ou “não pode somar no mesmo atributo”? As duas leituras são diferentes.

**Correção sugerida:**

> “+1 em um Atributo à sua escolha, podendo acumular com o bônus de classe, respeitando o teto de 10 na criação. Além disso, 1× por combate (ou cena), rola um teste com Vantagem (4d6).”

Se a intenção for evitar empilhamento, dê ao Humano outro benefício equivalente: por exemplo, **+1 em dois atributos diferentes** (respeitando o teto 10), ou **uma perícia adicional** com Vantagem, ou **1 poder de nível 1 de outra classe** (1×/dia). O que não pode é o Humano ser estritamente pior.

### P0-10b — Poderes iniciais

**Onde:** cabeçalhos das classes (l. 289, 322, 357, 394, 438, 485, 527, 564, 600).

| Classe | Poderes iniciais | Restrição |
| :--- | :---: | :--- |
| Bárbaro | 1 | **Apenas passivo** |
| Guerreiro | 1 | **Apenas passivo** |
| Paladino | 2 | Passivo ou ativo |
| Mago | **3** | Passivo ou ativo |
| Druida | 2 | Passivo ou ativo |
| Clérigo | 2 | Passivo ou ativo |
| Ladino | 1 | Passivo ou ativo |
| Ranger | 1 | Passivo ou ativo |
| Bardo | 2 | Passivo ou ativo |

**Problema:** no nível 1, o Mago tem 3 poderes (pode escolher 3 ativos), enquanto o Bárbaro e o Guerreiro têm 1 **passivo** e nenhum ativo. Isso contradiz a promessa de “profundidade tática” para todas as classes e cria uma hierarquia clara: conjuradores têm opções; marciais só atacam. Um Elfo Mago pode começar com **4** poderes.

**Correção sugerida:**

> “Todas as classes começam com **2 poderes de nível 1**, sendo pelo menos **1 ativo**. O Mago começa com **3**. O Elfo recebe **+1 poder de nível 1** adicional, mas esse poder **não pode ser melhorado por NP** e só pode ser usado **1× por combate** (ou é um truque de utilidade, não um ataque).”

**Esforço:** baixo (ajustar 9 cabeçalhos + 1 linha de raça).

---

## P0-11 — A 0 PV, qualquer dano adicional mata; o mini-jogo de estabilização só funciona se o inimigo ignorar você

**Onde:** PV (l. 136–140), Condições (l. 699).

**O que está escrito:**  
> “Caso o personagem desmaiado (com **0 PV**) sofra qualquer dano adicional por meio de magia, efeito ou golpe, ele morre imediatamente.”  
> “Inconsciente: … Ataques a 1,5m são críticos automáticos.”

**Problema:** em combate corpo a corpo, um inimigo adjacente pode atacar o personagem caído, causar crítico automático e matá-lo imediatamente. A regra de “3 sucessos / 3 falhas em 5 turnos” só importa se nenhum inimigo puder alcançar o corpo — o que é raro. Na prática, cair a 0 PV em melee é morte, não um mini-jogo. Isso também torna a cura de aliados quase inútil: o aliado precisa agir antes de qualquer inimigo adjacente.

**Impacto:** alta letalidade não intencional; jogadores evitam a linha de frente; a classe Clérigo precisa gastar ações curando antes de o alvo cair, não depois.

**Correção sugerida (opção A, recomendada):**

> “Dano adicional em personagem a 0 PV conta como **1 falha automática** no teste de morte (2 falhas se for um acerto crítico). Um inimigo pode executar um personagem caído como **Ação Principal** deliberada; isso causa morte, mas é uma escolha narrativa e o mestre deve deixar claro que o inimigo está fazendo isso.”

**Opção B (mais letal, mas clara):** manter a morte imediata, mas remover o crítico automático em inconsciente e exigir uma Ação Principal para o golpe de misericórdia. Assim, o mini-jogo existe se o inimigo tiver algo melhor a fazer.

**Esforço:** baixo (1 parágrafo).

---

# 2. Contradições, ambiguidades e lacunas (P1/P2)

> Esta seção lista os pontos que não necessariamente quebram o jogo, mas que aparecem em mesa e exigem decisão do mestre. Os IDs `C-xx` servem para referência em uma errata.

## 2.1 Criação, atributos e raças

| ID | Tipo | Onde | O que está escrito | Risco | Resolução sugerida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-01 | Contradição | Humano (l. 219) | “+1 … não podendo ser o mesmo bônus recebido pela classe” | O bônus racial não pode reforçar o atributo principal da classe; Humano Bárbaro fica em 9, Anão Bárbaro em 10 | Remover a restrição ou dar benefício equivalente (ver P0-10a) |
| C-02 | Ambiguidade | Elfo (l. 235) | “+1 Poder de Nível 1 adicional” | “Nível 1” é o nível do personagem ou o tier do poder? O poder extra vale um NP? | Definir: “poder de tier 1, não melhorável por NP, 1×/combate” |
| C-03 | Lacuna | Atributos (l. 183) | “O jogador faz uma rolagem Mm para cada atributo” | A ordem (rolar antes/depois de escolher classe) não é definida; um jogador pode ficar preso a uma ficha ruim | Definir: escolha a classe antes de rolar, ou ofereça array `[8,7,6]`/point-buy |
| C-04 | Ambiguidade | Classes (l. 289 etc.) | “começa com 1 ação passiva” | Poderes são passivos/ativos, não “ações”; “ação passiva” não existe | Trocar por “1 poder passivo” |
| C-05 | Risco | Atributos (l. 183–191) | Base 5 + Mm (+1/+2) + raça + classe, teto 10 | A diferença entre um personagem com atributo 4 e outro com 10 é enorme; rolagem baixa é permanente | Oferecer array/point-buy opcional; declarar que a mesa pode usar “10, 8, 6” |
| C-06 | Contradição | Exp (l. 169) vs. Inimigos (l. 1110) | “desmaiados não ganham XP” vs. “XP integral a cada jogador presente” | Um jogador derrubado no chefe perde 50 XP; incentiva meta-jogo | Dar XP a todos os participantes, inclusive caídos; ou dar XP de sessão |
| C-07 | Ambiguidade | Raças (l. 227) | Anão “+1 em Corpo (aumentando diretamente o PV inicial e a Defesa Física base)” | O +1 Corpo já aumenta PV/Defesa pela fórmula? Ou é +1 adicional em cada? | Dizer: “o +1 já está incluído no cálculo; não some duas vezes” |

## 2.2 Classes e poderes

| ID | Tipo | Onde | O que está escrito | Risco | Resolução sugerida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-08 | Risco | Bárbaro (l. 289) | “1 ação passiva” | Bárbaro sem poder ativo no nível 1 | Ver P0-10b |
| C-09 | Risco | Guerreiro (l. 322) | “1 ação passiva” | Guerreiro sem poder ativo no nível 1 | Ver P0-10b |
| C-10 | Contradição | Bárbaro *Força Bruta* (l. 275–307) | “Pode usar armas de duas mãos com apenas uma mão” | Combinado com escudo, o bárbaro tem dano de duas mãos + Defesa de escudo | Exigir que a outra mão fique livre; ou permitir, mas sem escudo |
| C-11 | Risco | Bárbaro *Ataque Imprudente* | NP3: “0 (sem penalidade na Defesa)” | Vantagem permanente sem drawback; 13,2% de crítico e +1,75 médio | Manter pelo menos −1 de Defesa no NP3, ou exigir 1 PP |
| C-12 | Risco | Bárbaro *Golpe Esmagador* | “Reduz a Defesa Física do alvo permanentemente no combate” | Vários acertos empilham −2/−3/−4; pode zerar a Defesa | Colocar cap: “máximo −4 no total” e “não acumula com si mesmo” |
| C-13 | Risco | Guerreiro *Crítico Aprimorado* | NP1–NP3 | 25,9% → 50% → ~51% de acerto automático | Ver P0-02 |
| C-14 | Risco | Guerreiro *Surto de Ação* vs. Ladino *Agilidade* | 5 PP vs. 4 PP para ação extra | O ladino faz o mesmo mais barato e com mais mobilidade | Igualar custos: 4/3/3 para ambos, ou dar ao guerreiro um benefício extra |
| C-15 | Ambiguidade | Clérigo *Paz* | “Inimigos não podem escolher você como alvo direto enquanto não atacar nem curar/buffar quem já atacou” | Pode curar indefinidamente sem ser alvo; “quem já atacou” é ambíguo | Definir: “a Paz termina se você atacar, causar dano ou curar/buffar alguém que atacou neste combate; dura até o fim do próximo turno” |
| C-16 | Risco | Clérigo *Reviver* vs. Paladino *Reviver* | Clérigo: 5 PP, morto neste combate (até 1 min), metade dos PV no NP3; Paladino: 5 PP, “mesmo turno”, 1 PV | O Clérigo é muito melhor; o Paladino nunca usa o poder | Paladino: “mesmo turno ou até 1 rodada”; Clérigo: “1× por combate” |
| C-17 | Lacuna | Clérigo *Intervenção Divina* | “1× por aventura” | “Aventura” não é definida (sessão? arco? campanha?) | Definir: “1× por sessão” ou “1× por arco, a critério do mestre” |
| C-18 | Contradição | Mago *Paralisia* | “Congela o inimigo no lugar por X turnos” | Não pede teste, mas a regra geral de controle pede resistência | Adicionar “o alvo testa Espírito” e repetição no fim do turno |
| C-19 | Contradição | Bardo *Distorção Sonora* | “Atordoa o alvo por 1 turno” | Não pede teste; atordoar é incapacitar | Adicionar teste de Espírito/Corpo e repetição |
| C-20 | Risco | Mago *Metamorfose* | “Transforma 1 inimigo em animal inofensivo… 3 turnos” | Sem repetição de teste, é save-or-die contra chefe | Permitir teste no fim de cada turno; cap de 2 turnos em chefe |
| C-21 | Lacuna | Mago *Grimório Vivo* | “Aprende 1 magia de outra classe” | Pode aprender *Reviver* (5 PP) no nível 1? Sem restrição de tier | Limitar a “poder de nível ≤ seu NP” e “não pode ser usado em combate no mesmo turno” |
| C-22 | Risco | Mago *Escudo Arcano* | “Defesa Física = 10 + Espírito” | Pode usar escudo? Se sim, mago tem Def 23+ sem armadura | Dizer: “não pode usar escudo; se usar, perde o benefício” |
| C-23 | Risco | Druida *Forma Selvagem* | Formas com PV/Def/Dano fixos (8–22 PV, 1d3–2d3+2) | Não escala com nível; no nível 10+, é inútil | Adicionar +1 ataque/dano/Def por NP acima do 1, ou usar Espírito no ataque |
| C-24 | Ambiguidade | Druida *Pele de Árvore* | “Defesa mínima = 10 + Espírito”; “não acumula com armadura pesada” | “Mínima” é `max(10+Corpo+escudo, 10+Espírito)`? O que é “armadura pesada”? | Definir: “use o maior entre 10+Corpo+escudo e 10+Espírito; não usa armaduras de Corpo” |
| C-25 | Lacuna | Druida *Líder da Matilha* | “Invoca espíritos de lobos que lutam ao seu lado” | Não diz se comandá-los custa ação; 3 lobos = 3 ataques grátis? | “Comandar os lobos custa 1 Ação Menor; eles agem no seu turno” |
| C-26 | Risco | Druida “não usam metal” | Observação de classe | Não há penalidade mecânica; é só flavor | Se for intenção, dizer “não ganham PP de itens metálicos” ou “perdem acesso a poderes com metal” |
| C-27 | Risco | Clérigo “não usam armas de corte” | Observação de classe | Não há penalidade; clérigo pode usar espada | Se for intenção, dizer “não podem usar armas de corte; se usarem, perdem +1 de Defesa Mágica” |
| C-28 | Lacuna | Ranger *Mestre das Feras* | “Animal ataca (1d3) ou concede +1 na Defesa” | Não diz se o ataque é grátis ou custa ação | “O animal age no seu turno; comandar custa 1 Ação Menor” |
| C-29 | Risco | Ranger *Marca do Caçador* | “+1d6 de dano na arma até o alvo morrer” | Não é concentração; acumula com *Caçador de Colossos* e *Arquearia* | Dizer “não acumula com si mesmo; termina se o alvo morrer ou você atacar outro” |
| C-30 | Risco | Ladino *Ataque Furtivo* | “mesmo se errar… ainda causa 1d3 de raspão” | Dano garantido todo turno, sem recurso | Trocar por “se errar, causa 1 de dano” ou “1× por turno, se tiver Vantagem” |
| C-31 | Risco | Ladino *Assassino* | “Crítico se surpreso” | Crítico automático sem rolagem? | Exigir teste de ataque; “se acertar um alvo surpreso, é crítico” |
| C-32 | Risco | Ladino *Golpe de Sorte* | “Converte uma falha em sucesso automático” | Pode anular qualquer falha, inclusive em teste oposto | Limitar a “um teste seu” e “não vale contra criaturas de nível 10+” |
| C-33 | Risco | Bardo *Palavras Cortantes* | “Reação… reduz o dano… 1d3/1d6/1d6+2” | Sem limite de reações, pode reduzir todo ataque | “1× por rodada”; consome a Reação |
| C-34 | Contradição | Bardo *Sugestão* | “O alvo testa Mente” | A regra geral diz Espírito para controle mental | Unificar: “testa Espírito” ou mudar a regra geral para “Mente para encantamentos” |
| C-35 | Risco | Bardo *Inspiração Bárdica* | “Concede 1d6 para teste de aliado” | +3,5 médio em 3d6 é muito forte para 1 Ação Menor | Reduzir para 1d3 no NP1, ou “o aliado rola 4d6 e usa os 3 melhores” |
| C-36 | Lacuna | Vários poderes | “(Concentração)” em *Líder da Matilha*, *Escudo da Fé* | Não existe regra de concentração | Ver C-37 |

## 2.3 Combate, defesa e dano

| ID | Tipo | Onde | O que está escrito | Risco | Resolução sugerida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-37 | Lacuna | Vários | Nenhuma regra de concentração | Não se sabe o que quebra a concentração, se pode concentrar em 2 efeitos, etc. | “Ao sofrer dano, teste Espírito (CD 10 + metade do dano) ou perde a concentração; só 1 efeito por vez” |
| C-38 | Contradição | Combate (l. 796) vs. Inimigos (l. 1059) | PC: `Def = 10 + Corpo + escudo`; monstro: `Def` fixo | O mestre não sabe qual fórmula usar para monstros | Ver P0-05: monstros usam `Def` fixo |
| C-39 | Contradição | Combate (l. 800) vs. blocos | PC: `Def Mág = 10 + Espírito`; monstro: `Mág` listado | Cultista: 18 vs. 11; Dragão: 28 vs. 23 | Ver P0-05 |
| C-40 | Ambiguidade | Confronto (l. 810) | “ataque físico = atributo da arma + arma” | Isso é **dano**, não teste de ataque; o nome confunde | Renomear para “dano físico” e “bônus de ataque” |
| C-41 | Ambiguidade | Vários | “Resistência” = redução de dano (armadura) e também teste de resistência | Dois conceitos com o mesmo nome | Renomear: “Redução de Dano (RD)” para armadura; “Teste de Resistência” para save |
| C-42 | Ambiguidade | Críticos (l. 88–96) | “dano máximo em um dos dados” vs. “dano máximo dobrado” | O crítico maximiza 1 dado ou todos? O dobrado inclui atributo? | Exemplo: “maximize todos os dados de dano da arma, mas não o atributo; no Triplo 6, dobre o total dos dados (não o atributo)” |
| C-43 | Ambiguidade | Confronto (l. 820) | “danos Psíquico e Radiante ignoram armadura física/metade da Res” | Ignoram armadura **e** metade da Res? Ou uma das duas? | “Psíquico/Radiante ignoram armadura física e usam metade da Res do alvo” |
| C-44 | Ambiguidade | Defesa (l. 802) | “Se um poder causar ambos, o mestre define qual defesa se aplica, ou divide o dano” | Regra central de combate delegada ao mestre | Definir: “use a defesa do tipo predominante; se 50/50, o alvo escolhe” |
| C-45 | Ambiguidade | Poderes (l. 642–650) | “circunferência 2/4/6 m” | Circunferência de 4 m = diâmetro ~1,27 m; uma bola de fogo de 4 m de circunferência é minúscula | Trocar “circunferência” por “diâmetro” ou “raio”; padronizar |
| C-46 | Ambiguidade | Poderes vs. Armas | “curto/médio/longo” = 2/4/6 m em poderes; 6/15/30 m em armas | Mesmo termo, escalas diferentes | Usar “área pequena/média/grande” para poderes e “alcance curto/médio/longo” para armas |
| C-47 | Ambiguidade | Chicote de Espinhos (Druida) | “alcance médio 4m” | “Médio” de poder (4 m) vs. “médio” de arma (15 m) | Dizer “alcance 4 m” |
| C-48 | Contradição | PP (l. 157) | “Quando o PP chega a 0, o personagem fica impossibilitado de usar poderes” | Poderes de custo 0 (Intervenção Divina, passivos) ficam bloqueados? | “Poderes de custo 0 continuam utilizáveis; só os de custo > 0 ficam bloqueados” |
| C-49 | Ambiguidade | PP (l. 157) | “custo maior do que o seu limite atual de PP” | “Limite atual” é o PP atual ou o máximo? | “Você pode usar um poder se tiver PP suficiente para pagar o custo; pode chegar a 0” |

## 2.4 Ações, movimento e iniciativa

| ID | Tipo | Onde | O que está escrito | Risco | Resolução sugerida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-50 | Contradição | Movimento (l. 935–950) | “limite de movimentação de 5 metros” + “Movimentar-se” como Ação Menor | O movimento é grátis ou custa ação? | Ver P0-03: 5 m grátis; Ação Menor para movimento extra |
| C-51 | Contradição | Movimento (l. 964–966) | “saltar” é Ação Principal **e** Ação Menor/parte do movimento | Duas regras incompatíveis | Escolher uma; ver P0-03 |
| C-52 | Contradição | Movimento (l. 937) | Ação Bônus é “o mesmo que uma Ação Principal” e “não acumula mais de uma” | Permite 2 Ações Principais no turno seguinte | Ver P0-03 |
| C-53 | Lacuna | Movimento (l. 962) | Golpe de Oportunidade “não consome sua Ação Principal do próximo turno” | Não há limite de reações; pode haver vários | “1 Reação por rodada; o GdO consome a Reação” |
| C-54 | Ambiguidade | Movimento (l. 946) | “Fugir (movimento para trás em sentido de recuada)” | Fugir provoca GdO? É diferente de Desengajar? | Definir “Desengajar” como Ação Principal que evita GdO; “Fugir” é movimento normal |
| C-55 | Lacuna | Movimento (l. 947) | “Ajudar outro personagem” | Não há efeito mecânico definido | “Ajudar: 1 Ação Principal; o aliado ganha +1 no próximo teste ou Vantagem, à escolha do mestre” |
| C-56 | Contradição | Movimento (l. 951) vs. Condições (l. 710) | “Estancar sangramento” é Ação Menor; “Sangrando” exige cura ou Medicina | A Ação Menor não tem efeito definido | “Estancar: teste de Mente (CD 12); sucesso remove Sangrando” |
| C-57 | Contradição | Condições (l. 693) | Caído: “gasta metade do movimento para se levantar (Ação Menor)” | Metade do movimento **e** Ação Menor? Custo duplo | “Levantar custa metade do movimento; não gasta Ação Menor” |
| C-58 | Ambiguidade | Movimento (l. 968) | “Correr dobra a distância” | Correr é Ação Principal? Parte do movimento? | “Correr: Ação Principal; movimento dobra até 10 m” |
| C-59 | Ambiguidade | Movimento (l. 935) | “ao se mover próximo a um adversário gera golpe de oportunidade” | Entrar no alcance ou sair? | “Só sair do alcance corpo a corpo (1,5 m) provoca GdO; entrar não” |

## 2.5 Condições, morte e descanso

| ID | Tipo | Onde | O que está escrito | Risco | Resolução sugerida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-60 | Contradição | PV (l. 140) vs. Condições (l. 699) | Dano em inconsciente mata; ataques a 1,5 m são críticos automáticos | Qualquer ataque adjacente mata; o crítico é redundante | Ver P0-11 |
| C-61 | Contradição | Condições (l. 701) vs. Paralisia | Paralisado: teste no fim de cada turno; Paralisia: duração fixa sem teste | Qual regra vale? | Unificar: repetir teste no fim de cada turno; cap de 2 turnos em chefe |
| C-62 | Contradição | Condições (l. 694) | Cego: “geralmente 1 minuto” | Poderes como *Luz Sagrada* e *Explosão Solar* dizem “1 turno” | “Use a duração do poder; o padrão de 1 minuto só vale para efeitos sem duração” |
| C-63 | Contradição | Condições (l. 700) | Invisível: “impossível de ser visto” + “ataques contra têm desvantagem” | Se é impossível ver, não deveria haver ataque; “desvantagem” é pouco | “Invisível: não pode ser alvo direto; ataques em área ainda funcionam; ouvir/detectar dá desvantagem” |
| C-64 | Lacuna | Condições (l. 702) | Petrificado: “apenas com magias de Restauração Maior ou nível alto” | *Restauração Maior* não existe no jogo; *Purificar* NP3 remove petrificação | Trocar por “Purificar (Clérigo, NP3) ou magia equivalente de nível alto” |
| C-65 | Ambiguidade | Condições (l. 696) | Envenenado: “Opcional: 1d3 de dano por turno”; “Teste de Corpo a cada turno” | O dano é opcional por quem? A CD do teste? | “Veneno define o dano e a CD; se não definir, CD 12, 1d3/turno” |
| C-66 | Lacuna | Condições (l. 691, 697, 701) | Amedrontado/Impedido/Paralisado: “teste de Espírito/Corpo/Mente” | Sem CD | Aplicar P0-04 |
| C-67 | Lacuna | Condições (l. 690) | Agarrado: “teste de Corpo contra quem agarrou” | Não há regra de teste oposto | “Teste oposto: 3d6 + Corpo de ambos; quem agarrou tem +2” |
| C-68 | Lacuna | Condições (l. 712) | Sufocando: “se o PV chegar a 0, morre direto” | Não há regra de quanto tempo se prende a respiração | “Prende a respiração por Corpo turnos; depois, 1d3 de dano/turno” |
| C-69 | Contradição | Descanso (l. 974–980) | “Pode ser feito após qualquer combate” | Ilimitado; ver P0-08 | Ver P0-08 |
| C-70 | Ambiguidade | Descanso longo (l. 982–987) | “sem comida, o PV e PP recuperam apenas metade” | Metade do máximo ou metade do atual? | “Metade do máximo” |
| C-71 | Ambiguidade | Descanso (l. 990) | Estalagem: “+2 PV extras (além do máximo) temporariamente” | Duração? Acumula? | “PV temporários; duram até o próximo descanso longo” |
| C-72 | Lacuna | Descanso (l. 993) | Lugar perigoso: teste de Mente (Fácil) para não sofrer emboscada | Não há regra de emboscada/surpresa | “Falha: o grupo é surpreendido; inimigos agem primeiro e têm Vantagem na iniciativa” |
| C-73 | Lacuna | Rogue *Equilibrista* | “Imune a dano de quedas de até 6 metros” | Não existe regra de dano de queda | “Queda: 1d6 por 3 m (máx. 10d6); teste de Mente reduz à metade” |

## 2.6 Bestiário, economia e progressão

| ID | Tipo | Onde | O que está escrito | Risco | Resolução sugerida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| C-74 | Contradição | Hidra (l. 1529) | “XP: 15 por cabeça” vs. “XP por jogador” | 3 cabeças = 45 XP por jogador; é o triplo do orçamento de elite | Definir: “XP especial: 15 por jogador + 5 por cabeça extra” ou “45 XP total, dividido” |
| C-75 | Contradição | Loot (l. 1093–1108) vs. Itens | Loot de 1–6 PO vs. itens de 1.950 PO | Economia não fecha | Ver P0-09 |
| C-76 | Lacuna | Loot (l. 1100–1108) | “chance de item (Mm)” + tabela de categoria | Não define qual item, nem nível, nem valor | Tabela de item por nível de desafio; rolar item específico |
| C-77 | Contradição | Nível (l. 1040–1049) | Nível 15: “290” para o próximo | Não existe nível 16; a tabela sugere progressão infinita | “Nível 15 é o máximo; ignore a coluna ‘próximo’ ou use para XP épico” |
| C-78 | Ambiguidade | Progressão (l. 1012) | “+5 a cada 2 níveis… níveis 2 e 3… +5; níveis 4 e 5… +10” | A frase não bate exatamente com a tabela (1→2 é 10; 2→3 é 15) | Reescrever: “a cada dois níveis, o incremento sobe +5; a tabela é a fonte da verdade” |
| C-79 | Ambiguidade | Armas (l. 1660+) | “3d6 + 3 Mente”, “+3 Corpo” | O atributo já é somado pela fórmula? O “+3” é extra ou redundante? | Padronizar: “Dano: 3d6 + atributo + 3” ou “Dano: 3d6 + atributo” |
| C-80 | Ambiguidade | Funda / Mísseis | “1Mm” de dano | Mm é 1 ou 2; é dano fixo ou dado? | “1Mm = 1 ou 2 de dano, sem atributo” (como já está em Mísseis) |
| C-81 | Lacuna | Itens (l. 201–205) | “Não é possível ter mais do que um item do mesmo tipo” | “Tipo” é categoria (arma/armadura) ou item específico? | Definir: “um item de cada categoria: 1 armadura, 1 escudo, 1 foco, 2 acessórios; armas de 1 mão até 2” |
| C-82 | Lacuna | Focos (l. 1730+) | Amuleto/Anel “N/A” mãos | Podem acumular? Dois anéis? | “Até 2 acessórios; bônus de mesmo nome não acumulam” |
| C-83 | Lacuna | Armas mágicas | “Mágico? Sim” | Não há regra de o que “mágico” faz (ignora resistência? atinge fantasmas?) | “Armas mágicas ignoram Resistência de criaturas não mágicas e podem ferir incorpóreos” |
| C-84 | Lacuna | Itens | Não há regra de identificação de itens | O Mago tem *Detectar Magia*, mas não há procedimento | “Identificar item: descanso curto + teste de Espírito (CD 12 + nível do item)” |

---

# 3. Desbalanceamento — análise quantitativa

## 3.1 A curva 3d6 é boa; a escada de dificuldade é curta

A distribuição de 3d6 é bem comportada (média 10,5; desvio ~2,96). O problema é que a escada de dificuldade (9/12/15/18) comprime muito a variação de atributos.

| Atributo | Fácil (9) | Comum (12) | Difícil (15) | Heroico (18) |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 98,1% | 83,8% | 50,0% | 16,2% |
| 5 | 99,5% | 90,7% | 62,5% | 25,9% |
| 7 | 100% | 98,1% | 83,8% | 50,0% |
| 10 | 100% | 100% | 98,1% | 83,8% |
| 15 | 100% | 100% | 100% | 100% |

**Leitura:**

- Um personagem com atributo 5 (média inicial) tem **90,7%** em Comum e **62,5%** em Difícil. “Difícil” só é difícil para quem tem atributo baixo.
- Um personagem com atributo 10 tem **98,1%** em Difícil e **83,8%** em Heroico. A diferença entre 5 e 10 é de 35,6 pontos percentuais em Difícil e 57,9 em Heroico. Isso é ótimo para fazer atributos importarem, mas torna a rolagem quase decorativa em níveis altos.
- **Recomendação:** incluir uma nota de calibragem: “não peça rolagem para tarefas Fáceis se o atributo é 7+; narre o sucesso. Reserve a rolagem para quando o resultado for incerto e as consequências importarem.” Também considerar uma escada mais larga (ex.: 8/11/14/17) se quiser que atributos altos ainda rolem.

## 3.2 Críticos dominam a variância

| Evento | 3d6 | Vantagem | Desvantagem |
| :--- | ---: | ---: | ---: |
| Crítico | 7,41% | 13,19% | 1,62% |
| Falha crítica | 7,41% | 1,62% | 13,19% |
| Qualquer evento especial | 16,67% | ~18,21% | ~18,21% |

**Leitura:** quase **1 em 6** rolagens dispara um evento especial. Em uma sessão de 4 horas, com ~60 rolagens, isso dá ~10 eventos especiais. O sistema promete “curva de sino previsível”; na prática, os extremos são frequentes. O crítico automático também torna a Defesa menos confiável. **Recomendação:** ver P0-01.

## 3.3 Ataque vs. defesa: escudo é o stat mais forte

A chance de acerto é `P(3d6 ≥ 10 + Defesa − Ataque)`. A tabela abaixo usa `Ataque = atributo A` e `Defesa = 10 + atributo D + escudo S`.

| A − D | Escudo +0 | Escudo +1 | Escudo +3 |
| ---: | ---: | ---: | ---: |
| −4 | 16,2% | 9,3% | 1,4% |
| −2 | 37,5% | 25,9% | 9,3% |
| 0 | 62,5% | 50,0% | 25,9% |
| +2 | 83,8% | 74,1% | 50,0% |
| +4 | 95,4% | 90,7% | 74,1% |

**Leitura:**

- Com atributos iguais e sem escudo, a chance é **62,5%** — um bom padrão.
- Um escudo +3 reduz a chance para **25,9%**. Isso é mais forte do que +3 de atributo. Um Escudo Torre custa 80 PO e dá +3; é o item mais eficiente do jogo para defesa.
- No nível 15, um personagem com Corpo 15 e escudo +3 tem Def 28. Se o monstro ataca com `3d6 + 18`, precisa de 10+ (62,5%); se ataca com `3d6 + 9` (metade do atributo), precisa de 19+ (1,4%). A diferença entre as duas interpretações é enorme. **Defina o bônus de ataque dos monstros (P0-05).**
- **Recomendação:** limitar bônus de escudo a +2, ou transformar escudos em Resistência, ou usar testes opostos. Também limitar o total de bônus externos de defesa a +5.

## 3.4 Dano vs. PV: o jogo vira “rocket tag” no nível 5+

Premissas: PC com Corpo inicial 8, arma padrão, sem passivas; sem armadura no nível 1 e armadura média nos demais; monstro da tabela; dano já subtraindo Resistência/armadura; sem cura.

| Nível | PV médio do PC | Dano médio do PC | PV do monstro | Dano médio do monstro | Golpes para matar o PC | Golpes para matar o monstro |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 13 | 16 | 12 | 3 | 4,3 | 0,8 |
| 5 | 17 | 17 | 44 | 11 | 2,4 | 4,0 |
| 10 | 23,5 | 19 | 100 | 15,5 | 2,5 | 11,0 |
| 15 | 28,5 | 28,5 | 140 | 18 | 2,8 | 8,5 |

**Leitura:**

- **Nível 1:** o PC mata o monstro em **1 golpe**; o monstro precisa de 4–5. O jogo é fácil para os PCs.
- **Nível 5+:** o monstro mata o PC em **2–3 golpes**; o PC precisa de 4–11. A relação se inverte.
- **Nível 10–15:** um chefe com 140 PV e 18 de dano mata um PC a cada 2–3 rodadas; 4 PCs matam o chefe em 2–3 rodadas. É uma corrida, não uma luta de atrito. A promessa “Dark Souls” (sobrevivência por equipamento e buffs) não se sustenta sem resistência lendária/ações lendárias.
- **Recomendação:** escolha uma das três rotas:
  1. **Aumentar PV:** em níveis pares, `PV += 1d3 + 1` (média 3) em vez de Mm (média 1,5). Isso dobra o crescimento de PV.
  2. **Reduzir dano de monstro:** −25% a −30% no dano de Atk a partir do nível 5.
  3. **Abraçar o rocket tag:** declarar que o jogo é de alta letalidade, dar mais revives/curas e adicionar ações lendárias aos chefes.

## 3.5 Classes: 1 vs. 3 poderes e outliers

**Poderes iniciais:**

| Classe | Poderes no nível 1 | Pode escolher ativo? |
| :--- | :---: | :---: |
| Bárbaro | 1 | **Não** |
| Guerreiro | 1 | **Não** |
| Paladino | 2 | Sim |
| Mago | **3** | Sim |
| Druida | 2 | Sim |
| Clérigo | 2 | Sim |
| Ladino | 1 | Sim |
| Ranger | 1 | Sim |
| Bardo | 2 | Sim |

**Outliers por classe:**

- **Guerreiro:** *Crítico Aprimorado* (P0-02) é o maior outlier do jogo. *Surto de Ação* é mais caro que *Agilidade* do Ladino (C-14). Fora isso, é uma classe sólida.
- **Bárbaro:** *Força Bruta* + escudo (C-10), *Ataque Imprudente* sem drawback no NP3 (C-11), *Golpe Esmagador* empilhável (C-12), e a combinação *Inabalável* + *Fúria* + armadura (P0-07). É a classe mais resistente do jogo.
- **Clérigo:** *Paz* pode torná-lo intocável (C-15); *Reviver* é muito melhor que o do Paladino (C-16); *Intervenção Divina* é fiat puro (C-17). É a melhor classe de suporte, como esperado, mas com dois poderes que precisam de limite.
- **Mago:** *Paralisia* e *Metamorfose* (P0-06); *Grimório Vivo* sem restrição de tier (C-21); *Escudo Arcano* com escudo (C-22). Ainda assim, é a classe com mais opções e a que melhor usa o sistema de PP.
- **Druida:** *Forma Selvagem* não escala (C-23); *Pele de Árvore* ambígua (C-24); *Líder da Matilha* sem custo de ação (C-25). A classe é temática, mas perde potência no nível 7+.
- **Ladino:** *Ataque Furtivo* com dano garantido no erro (C-30), *Assassino* com crítico automático (C-31), *Golpe de Sorte* anulando falhas (C-32). É a melhor classe de burst e a mais difícil de equilibrar.
- **Ranger:** *Marca do Caçador* sem concentração (C-29), *Mestre das Feras* sem custo de ação (C-28), e o empilhamento *Arquearia* + *Inimigo Favorito* + *Caçador de Colossos* + *Marca* pode gerar +3/+3/+2d6/+1d6+2 no mesmo tiro. É a melhor classe de dano sustentado no nível 10+.
- **Bardo:** *Palavras Cortantes* sem limite de reação (C-33), *Sugestão* com atributo conflitante (C-34), *Inspiração* com 1d6 (C-35). É um bom suporte, mas precisa de limites claros.
- **Paladino:** *Reviver* restritivo (C-16), *Aura de Fé* empilhável (P0-07), *Sacrifício* sem custo de reação. É a classe mais “meio-termo”; não é fraca, mas não tem um nicho tão claro quanto as outras.

## 3.6 Raças: Elfo > Humano

| Raça | Atributo | Traço | Valor estimado |
| :--- | :--- | :--- | :---: |
| Humano | +1 restrito | 1 Vantagem/combate | **1,5/5** |
| Anão | +1 Corpo | Metade de veneno/ácido | 3,5/5 |
| Elfo | +1 Mente/Espírito | +1 poder ativo | **5/5** |
| Meio-Orc | +1 Corpo | 1×/combate fica com 1 PV | 4/5 |
| Pequenino | +1 Mente | 1×/combate rerrola ataque/esquiva/resistência | 4/5 |
| Gnomo | +1 Espírito | 1×/combate 1d3 PP | 4/5 |
| Draconato | +1 Corpo | Sopro 1d3 + metade do Corpo em área 2 m | 3,5/5 |

**Leitura:** o Elfo recebe +1 atributo **e** um poder extra. Um poder é o equivalente a um NP (concedido a cada 2 níveis). O Humano recebe +1 atributo **restrito** e uma Vantagem por combate (que é ~+1,75 em um teste). A diferença é grande. O Humano precisa de um buff (P0-10a) ou o Elfo precisa de um limite (C-02).

## 3.7 Economia: o loot não paga a tabela

| Comparação | Números |
| :--- | :--- |
| Dinheiro inicial | 100 PO por personagem |
| Loot comum nível 1 | 1–6 PO **para o grupo** |
| Loot comum nível 5 | 5–30 PO **para o grupo** |
| Loot chefe nível 10 | 140 PO **para o grupo** (~35 por personagem) |
| Poção de Cura | 30 PO, cura 3,5 PV |
| Descanso curto | 0 PO, cura 4 PV, ilimitado |
| Placas | 260 PO |
| Item lendário | 1.950 PO |
| Chefes nível 10 para comprar 1 lendário | ~56 por personagem / ~14 para o grupo |

**Leitura:** a poção é dominada pelo descanso; o loot não acompanha os preços; o item lendário é praticamente inalcançável por compra. **Recomendação:** ver P0-09. Uma solução simples é dobrar o loot a cada nível de desafio e reduzir o preço das poções.

## 3.8 Progressão: 1.400 XP até o nível 15 e PV que não acompanham o dano

| Nível | XP para o próximo | XP acumulado |
| ---: | ---: | ---: |
| 1 | 10 | 0 |
| 2 | 15 | 10 |
| 3 | 20 | 25 |
| 4 | 30 | 45 |
| 5 | 40 | 75 |
| 6 | 55 | 115 |
| 7 | 70 | 170 |
| 8 | 90 | 240 |
| 9 | 110 | 330 |
| 10 | 135 | 440 |
| 11 | 160 | 575 |
| 12 | 190 | 735 |
| 13 | 220 | 925 |
| 14 | 255 | 1.145 |
| 15 | 290 | **1.400** |

**Leitura:**

- Para chegar ao nível 15, são **1.400 XP**. Um chefe de nível 10 dá 50 XP por jogador; são **28 chefes**. Para uma “campanha curta”, isso é muito. Se o sistema quer suportar one-shots e campanhas curtas, precisa de **milestone** ou de uma redução de ~40% na tabela.
- O PV médio sobe de 13 para 28,5 (**2,2×**); o dano de monstro sobe de 3 para 18 (**6×**). O dano escala mais rápido que a vida. Isso é a causa raiz do rocket tag.
- O atributo máximo do PC é 15 (10 + 5 pontos nos níveis 3/6/9/12/15); monstros lendários têm atributos 19–22. Se os monstros usam o atributo cheio para atacar/resistir, os PCs ficam para trás. Se usam metade, os monstros ficam fracos. **Defina a fórmula (P0-05).**

## 3.9 Bestiário: a fórmula é boa, mas os blocos têm outliers e faltam dados

**O que está consistente:** a maioria dos monstros de nível 1–5 segue a tabela do Gerador (Atrib., PV, Def, Res, Dano, XP). Isso é um bom sinal.

**Outliers:**

- **Orc Guerreiro (N2):** Atk `1d6+3`, acima do sugerido `1d6+2`. Pequeno, mas soma com a fúria.
- **Minotauro (N4):** Atk `2d6+3`, acima de `2d6+2`; a investida dobra o dano, o que pode chegar a `4d6+6` (média 20) — muito para um PC de nível 4 com ~17 PV.
- **Quimera (N5):** Ataca 3× por turno (`1d6+3` cada), total médio 19,5; a fórmula sugere `2d6+4` (11). É um dos monstros mais letais do nível 5.
- **Hidra (N6):** XP “15 por cabeça”; com 3 cabeças, 45 XP por jogador, acima do orçamento de elite (15–20).
- **Dragão Ancestral (N10):** Atk `4d6+4` (média 18) e sopro `4d6+4` em área grande; contra PCs de ~28 PV, é quase um one-shot. É apropriado para “lendário”, mas precisa de aviso/telegrafia.

**O que falta:**

- Bônus de ataque (P0-05).
- CD de habilidades (P0-04).
- Ações lendárias/resistência lendária para chefes.
- Orçamento de encontros por nível.
- Tabela de tesouro por nível.
- Iniciativa de grupo (ou usar Mente; ok).
- Deslocamento, visão, sentidos, resistências/imunidades padronizadas.

---

# 4. Pontos em aberto intencionais — avaliação de peso

A proposta do mini-d6 é ser leve; nem tudo precisa de regra. A tabela abaixo separa o que pode ficar em aberto do que está caro demais para a mesa.

| Ponto em aberto | Intencional? | Peso | Por quê | Recomendação |
| :--- | :---: | :---: | :--- | :--- |
| Capacidade de carga | Sim | **Baixo** | Não é o foco do jogo; a mochila é narrativa | Manter aberto; opcional: 10 itens ou 5 + Corpo |
| Alinhamento | Sim | **Baixo** | Não é necessário para o gênero | Manter fora |
| Idiomas | Sim | **Baixo** | Pode ser resolvido por antecedente | Manter aberto |
| Crafting/construção | Sim | **Baixo** | Não é o foco | Manter aberto |
| Downtime | Sim | **Baixo** | Pode ser narrativo | Manter aberto |
| Montaria/veículos | Sim | **Baixo** | Só o Cavaleiro Negro usa de forma temática | Manter aberto; 1 parágrafo se quiser |
| Combate submarino | Sim | **Baixo** | Situacional | Manter aberto |
| Fome/sede | Sim | **Baixo** | Já há a regra de ração no descanso longo | Manter aberto |
| Durabilidade de itens | Sim | **Baixo** | A falha crítica já cobre “arma quebra” | Manter aberto |
| Doenças | Sim | **Baixo** | Pode ser tratado como veneno | Manter aberto |
| Lista de perícias | Provável | **Médio** | Muitos poderes dão “+2 em Persuasão/Furtividade/Arcanismo”, mas não há lista | Uma página com 10–12 perícias, ou regra “atributo + contexto” |
| Testes opostos | Não | **Alto** | Furtividade vs. Percepção, Persuasão vs. resistência, agarrão | Regra de 1 linha: ambos rolam 3d6 + atributo; maior vence; empate = defensor |
| CD de resistência | Não | **Alto** | Bloqueia controle, veneno, medo, paralisia | Ver P0-04 |
| Bônus de ataque de monstro | Não | **Alto** | Sem isso, o bestiário não roda | Ver P0-05 |
| Concentração | Não | **Alto** | Vários poderes dizem “(Concentração)” | Regra de 1 parágrafo |
| Voo/queda | Não | **Médio/Alto** | Muitos monstros voam; o Ladino tem imunidade a queda | Regra de 1 parágrafo: 1d6/3 m, teste de Mente reduz |
| Surpresa/emboscada | Não | **Médio** | Assassino, descanso em lugar perigoso, tocaia | Regra de 1 parágrafo: Perception vs. Stealth; surpreso perde a primeira ação |
| Escuridão/visão | Não | **Médio** | Tocha, *Invisibilidade*, *Luz Sagrada* | Regra de 3 níveis: claro, penumbra (desvantagem), escuro (não vê) |
| Furtividade | Não | **Alto** | Muitos poderes e classes dependem | Regra de 1 parágrafo + teste oposto |
| Agarrar/empurrar | Não | **Médio** | Condições e poderes usam | Regra de 1 parágrafo: teste oposto de Corpo; empurrar 1,5 m por sucesso |
| Veneno/dose | Não | **Médio** | Muitos monstros e itens | Tabela de 3 níveis: fraco (CD 10, 1d3), comum (CD 12, 1d6), forte (CD 15, 2d6) |
| XP não-combate | Não | **Médio** | O texto diz “ou cumprindo missões”, mas não dá valores | Tabela: missão fácil 2–5 XP, média 5–10, difícil 10–20 |
| Orçamento de encontros | Não | **Alto** | O sistema se vende como “plug-and-play” | Tabela: por PC, fácil = 2 XP, médio = 4, difícil = 6, mortal = 8 |
| Tesouro por nível | Não | **Alto** | A economia não fecha | Tabela de loot por nível (ver P0-09) |
| Aquisição de poderes | Não | **Médio** | Não se sabe se pode comprar o nível 3 direto | “Novo poder começa no nível 1; melhorar custa 1 NP por nível” |
| Identificação de itens | Não | **Médio** | Mago tem *Detectar Magia*, mas não há procedimento | “Descanso curto + teste de Espírito (CD 12 + nível do item)” |
| Convocação/aliados | Não | **Médio** | Druida, Ranger, Paladino | “Comandar custa 1 Ação Menor; o aliado age no seu turno” |
| Medo/aura stacking | Não | **Médio** | Paladino, Clérigo, monstros | “Bônus de mesma fonte não acumulam; use o maior” |
| Morte instantânea | Não | **Médio** | Dano massivo, queda, suffocação | “Se o dano exceder PV máximo + Corpo, morte imediata” (opcional) |
| Descanso interrompido | Não | **Médio** | Emboscada noturna | “Se interrompido antes da metade, não recupera; depois, recupera metade” |
| Iniciativa de grupo | Sim | **Baixo** | Pode ser individual | Manter individual; opcional: rolar 1× por grupo |

---

# 5. Melhorias sugeridas

## 5.1 Errata mínima P0 (texto pronto para colar)

### Caixa 1 — Críticos e falhas

> **Sucesso Crítico:** ocorre quando a rolagem contém ao menos dois dados 6 **e** o total do teste já seria igual ou superior à Defesa/dificuldade. O ataque ignora a Defesa e causa dano máximo em um dado de dano (ou concede uma vantagem tática, à escolha do jogador). Um Triplo 6 é sempre Crítico Caótico: ignora Defesa e Resistência, dobra o dano máximo e gera um efeito narrativo.
>
> **Falha Crítica:** ocorre quando a rolagem contém ao menos dois dados 1 **e** o total do teste já seria inferior à Defesa/dificuldade. A ação falha com uma complicação. Um Triplo 1 é sempre Desastre Caótico.
>
> **Testes sem Defesa:** use a mesma confirmação. O crítico só vale se o teste já seria sucesso; a falha crítica só vale se o teste já seria falha.

### Caixa 2 — Economia de ações

> No seu turno, você tem:
> - **1 Ação Principal** (atacar, usar poder, correr, ajudar, etc.);
> - **1 Ação Menor** (sacar/guardar item, mirar, interagir, movimento adicional, etc.);
> - **Movimento de até 5 m** (não consome Ação Menor);
> - **1 Reação por rodada**, que recarrega no início do seu turno.
>
> Efeitos que concedem “Ação Bônus” concedem **uma ação adicional no mesmo turno**, uma vez por rodada, e **não se acumulam** com *Surto de Ação* ou *Agilidade*. O Golpe de Oportunidade consome a Reação.

### Caixa 3 — CD de resistência

> **CD** = `10 + atributo de conjuração` (Espírito, para a maioria dos poderes).
> Exemplos: Espírito 5 → CD 15; Espírito 10 → CD 20; Espírito 15 → CD 25.
> O alvo rola `3d6 + atributo indicado`; sucesso se o total for **igual ou maior** que a CD.
> **Alternativa:** teste oposto (`3d6 + Espírito` vs. `3d6 + atributo`); empate = defensor vence.
> **Elite/chefe:** +2/+4 na CD **ou** Vantagem no teste do alvo (não os dois).

### Caixa 4 — Template de monstro

> **Bônus de ataque** = atributo principal (Corpo para corpo a corpo, Mente para distância, Espírito para magia).
> **Ataque** = `3d6 + bônus` vs. Defesa.
> **Dano** = valor listado em `Atk` (já inclui o atributo; não some de novo).
> **Defesa Física** = `Def` listado.
> **Defesa Mágica** = `Mág` listado; se não houver, `Def + 1`.
> **CD de habilidade** = `10 + atributo principal` (geralmente Espírito), ou use a fórmula do P0-04.

### Caixa 5 — Controle

> Todo efeito de controle permite um teste no **fim de cada turno do alvo** para terminar, exceto se o poder disser “1 turno”.
> Efeitos de controle duram no máximo **2 turnos** em elite/chefe.
> Um chefe pode gastar **1 Reação** para passar automaticamente em um teste de resistência, **1× por combate** (3× para nível 10+).
> Uma criatura que passa no teste fica imune ao mesmo efeito da mesma fonte por **1 turno**.

### Caixa 6 — Acúmulo de bônus

> Bônus de mesma fonte/nome não se acumulam; use o maior.
> **Redução de dano:** use a maior redução, não a soma; ou some até um máximo de metade do dano recebido.
> **Defesa:** bônus externos somam até **+5** além da base `10 + atributo`.
> **Margem de crítico:** não acumula; use a melhor.

### Caixa 7 — Descanso curto

> **Descanso curto:** máximo de **2 por dia** (ou 1 por cena de risco). Recupera **1d3 PV e 1d3 PP**.  
> **Descanso longo:** 1× por dia; recupera todos os PV/PP. Sem comida, recupera **metade do máximo**.  
> **Interrupção:** se o descanso for interrompido antes da metade, não recupera; depois da metade, recupera metade.

### Caixa 8 — Humano

> “+1 em um Atributo à sua escolha, podendo acumular com o bônus de classe, respeitando o teto de 10 na criação. Além disso, 1× por combate (ou cena), rola um teste com Vantagem (4d6).”

### Caixa 9 — Poderes iniciais

> “Todas as classes começam com **2 poderes de nível 1**, sendo pelo menos **1 ativo**. O Mago começa com **3**. O Elfo recebe **+1 poder de nível 1** adicional, mas esse poder **não pode ser melhorado por NP** e só pode ser usado **1× por combate**.”

### Caixa 10 — Morte e morrer

> “Dano adicional em personagem a 0 PV conta como **1 falha automática** no teste de morte (2 falhas se for acerto crítico). Um inimigo pode executar um personagem caído como **Ação Principal** deliberada; isso causa morte, mas é uma escolha narrativa e o mestre deve deixá-la explícita.”

### Caixa 11 — Áreas e alcances

> Use **raio** em metros para áreas: pequena = 2 m, média = 4 m, grande = 6 m.  
> Use “alcance curto/médio/longo” apenas para armas: 6/15/30 m.  
> Para poderes, diga “alcance 4 m” em vez de “alcance médio”.  
> “Circunferência” deve ser substituída por “diâmetro” ou “raio”; recomendo **raio**.

## 5.2 Ajustes estruturais P1

1. **Adicionar uma tabela de CD de resistência** com exemplos por nível de poder e atributo.
2. **Adicionar um template de monstro** e revisar todos os blocos para preencher `Mág`, bônus de ataque e CD.
3. **Adicionar ações lendárias/resistência lendária** para chefes (1–3 ações por rodada; 1–3 resistências por combate).
4. **Adicionar orçamento de encontros** por nível (fácil/médio/difícil/mortal) e uma tabela de tesouro por nível.
5. **Adicionar regras de concentração, voo/queda, surpresa, escuridão, furtividade, agarrão e veneno** — cada uma em 1 parágrafo.
6. **Padronizar a notação de dano das armas** (dados + atributo + bônus fixo) e a notação de áreas/alcances.
7. **Revisar os poderes de controle** (Paralisia, Distorção Sonora, Metamorfose, Sono, Padrão Hipnótico) com teste e repetição.
8. **Revisar os poderes de ação extra** (Surto de Ação, Agilidade, Golpe Oportuno) com custos e limites claros.
9. **Revisar os poderes de defesa** (Paz, Escudo Arcano, Pele de Árvore, Aura de Fé) com condições de quebra e não acúmulo.
10. **Adicionar uma tabela de aquisição de poderes**: novo poder começa no nível 1; melhorar custa 1 NP por nível; máximo 3.
11. **Adicionar uma tabela de itens por nível de desafio** para o drop de `Mm`.
12. **Adicionar uma seção de “como arbitrar”** com 10 situações comuns (teste oposto, cobertura, escuridão, fuga, negociação, etc.).

## 5.3 Ajustes por classe (resumo)

| Classe | Ajuste prioritário |
| :--- | :--- |
| **Bárbaro** | *Força Bruta* sem escudo; *Ataque Imprudente* com −1 de Defesa no NP3; *Golpe Esmagador* com cap −4; *Inabalável* não soma com armadura (ou cap). |
| **Guerreiro** | *Crítico Aprimorado* confirmado pelo acerto (P0-02); *Surto de Ação* com custo 4/3/3. |
| **Paladino** | *Reviver* “mesmo turno ou até 1 rodada”; *Sacrifício* consome Reação; *Aura de Fé* não acumula com outras auras. |
| **Mago** | *Paralisia* com teste + repetição; *Metamorfose* com repetição e cap em chefe; *Grimório Vivo* limitado por NP; *Escudo Arcano* sem escudo. |
| **Druida** | *Forma Selvagem* escala (+1 ataque/dano/Def por NP); *Pele de Árvore* definida; *Líder da Matilha* custa Ação Menor. |
| **Clérigo** | *Paz* com condição de quebra clara; *Reviver* 1×/combate; *Intervenção Divina* 1×/sessão. |
| **Ladino** | *Ataque Furtivo* sem dano garantido no erro; *Assassino* exige acerto; *Golpe de Sorte* limitado a testes próprios. |
| **Ranger** | *Mestre das Feras* custa Ação Menor; *Marca do Caçador* não acumula consigo mesma; *Caçador de Colossos* +1d6 em vez de +2d6 no NP3. |
| **Bardo** | *Palavras Cortantes* 1×/rodada e consome Reação; *Sugestão* testa Espírito (ou muda a regra geral); *Inspiração* 1d3 no NP1. |

## 5.4 Ajustes por raça (resumo)

| Raça | Ajuste |
| :--- | :--- |
| **Humano** | +1 sem restrição (cap 10) + 1 Vantagem/combate. |
| **Elfo** | Poder extra de tier 1, não melhorável por NP, 1×/combate; ou dar ao Humano um poder extra equivalente. |
| **Anão** | Deixar claro que o +1 Corpo já está incluído no PV/Defesa; não somar duas vezes. |
| **Meio-Orc** | OK; comparar com *Duro de Matar* do Guerreiro e garantir que não acumulem no mesmo turno. |
| **Pequenino** | OK; rerrolar “ataque, esquiva ou resistência” é forte, mas 1×/combate é razoável. |
| **Gnomo** | OK; 1d3 PP 1×/combate é bom, mas não escala. |
| **Draconato** | OK; o sopro é 1×/combate e usa Corpo, mas o dano `1d3 + metade do Corpo` é baixo no nível 10+; considerar +1d3 no NP3. |

## 5.5 Matriz de playtest

Como este é um jogo de mesa, a “suíte de testes” é uma matriz de playtest. Sugiro rodar cada cenário 3 vezes e medir.

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Combate introdutório | 1 | 4 PCs vs. 4 ratos gigantes | rodadas, dano, mortes, recursos | 3–4 rodadas; 0 mortes; 1–2 recursos gastos |
| Combate com escudo | 1 | 1 guerreiro com escudo +3 vs. 4 goblins | chance de acerto, dano, rodadas | tanque sobrevive, mas não sozinho; 3–5 rodadas |
| Controle | 3 | Mago vs. 1 ogro | turnos paralisado, dano do grupo | controle não passa de 2 turnos; ogro age pelo menos 1 vez |
| Chefe | 5 | 4 PCs vs. 1 troll | rodadas, curas, downed | 4–6 rodadas; 1–2 downed; sem TPK |
| Burst do ladino | 5 | Ladino vs. 1 elite | dano no primeiro turno | não mata elite em 1 turno sem recursos |
| Cura | 5 | Clérigo + 3 PCs vs. 2 elites | PV curados, PP gastos | cura não anula todo o dano; recursos acabam |
| Economia | 5 | 4 PCs, 5 encontros | PO ganho, itens comprados | loot permite 1 item médio a cada 3–4 encontros |
| Alta letalidade | 10 | 4 PCs vs. 1 dragão | rodadas, mortes | 3–5 rodadas; 1–2 mortes; fuga é opção |
| Progressão | 15 | 4 PCs vs. 1 chefe lendário | dano, PV, controle | chefe dura 3–5 rodadas; controle não trava |
| Descanso | 5 | 4 PCs, 4 combates no dia | PP/PV no fim do dia | recursos acabam antes do 4º combate |

## 5.6 Checklist de correções rápidas

- [ ] P0-01: confirmar crítico/falha pelo resultado do teste (ou usar só triplos).
- [ ] P0-02: reescrever *Crítico Aprimorado*.
- [ ] P0-03: reescrever economia de ações; remover “banco” de Ação Bônus; limitar reações.
- [ ] P0-04: adicionar CD de resistência.
- [ ] P0-05: adicionar bônus de ataque de monstro; unificar defesa mágica.
- [ ] P0-06: adicionar repetição de teste e cap de controle em chefes.
- [ ] P0-07: adicionar regra de acúmulo/cap de redução e defesa.
- [ ] P0-08: limitar descanso curto.
- [ ] P0-09: rebalancear loot, poções e itens lendários.
- [ ] P0-10: buffar Humano; padronizar 2 poderes iniciais (Mago 3).
- [ ] P0-11: mudar dano em inconsciente para falha automática (ou exigir ação de misericórdia).
- [ ] C-10: *Força Bruta* sem escudo.
- [ ] C-11: *Ataque Imprudente* com drawback no NP3.
- [ ] C-12: *Golpe Esmagador* com cap.
- [ ] C-15: *Paz* com condição de quebra.
- [ ] C-16: *Reviver* do Paladino.
- [ ] C-18/C-19/C-20: testes de controle.
- [ ] C-21: *Grimório Vivo* limitado por NP.
- [ ] C-22: *Escudo Arcano* sem escudo.
- [ ] C-23: *Forma Selvagem* escalável.
- [ ] C-30: *Ataque Furtivo* sem dano garantido no erro.
- [ ] C-31: *Assassino* exige acerto.
- [ ] C-33: *Palavras Cortantes* 1×/rodada.
- [ ] C-37: regra de concentração.
- [ ] C-45/C-46: padronizar áreas/alcances.
- [ ] C-74: XP da Hidra.
- [ ] C-77: nível 15 é o máximo.
- [ ] C-79: notação de dano das armas.
- [ ] C-81: slots de itens.

---

# 6. Anexos

## Anexo A — Distribuição de 3d6

| Soma | Combinações | Probabilidade |
| ---: | ---: | ---: |
| 3 | 1 | 0,46% |
| 4 | 3 | 1,39% |
| 5 | 6 | 2,78% |
| 6 | 10 | 4,63% |
| 7 | 15 | 6,94% |
| 8 | 21 | 9,72% |
| 9 | 25 | 11,57% |
| 10 | 27 | 12,50% |
| 11 | 27 | 12,50% |
| 12 | 25 | 11,57% |
| 13 | 21 | 9,72% |
| 14 | 15 | 6,94% |
| 15 | 10 | 4,63% |
| 16 | 6 | 2,78% |
| 17 | 3 | 1,39% |
| 18 | 1 | 0,46% |

## Anexo B — Probabilidades de eventos especiais

| Evento | 3d6 | Vantagem | Desvantagem |
| :--- | ---: | ---: | ---: |
| Crítico (≥2 seis) | 7,41% | 13,19% | 1,62% |
| Falha crítica (≥2 uns) | 7,41% | 1,62% | 13,19% |
| Triplo 6 | 0,46% | 1,62% | 0,08% |
| Triplo 1 | 0,46% | 0,08% | 1,62% |
| Proeza (triplo 2–5) | 1,85% | 3,40% | 3,40% |
| Qualquer evento especial | 16,67% | ~18,21% | ~18,21% |

## Anexo C — Chance de acerto (3d6 + A vs. 10 + D + S)

| A − D | S = 0 | S = +1 | S = +3 |
| ---: | ---: | ---: | ---: |
| −4 | 16,2% | 9,3% | 1,4% |
| −2 | 37,5% | 25,9% | 9,3% |
| 0 | 62,5% | 50,0% | 25,9% |
| +2 | 83,8% | 74,1% | 50,0% |
| +4 | 95,4% | 90,7% | 74,1% |

## Anexo D — Comparativo de dano e PV (baseline)

Premissas: PC com Corpo inicial 8, arma padrão, sem passivas; sem armadura no nível 1 e armadura média nos demais; monstro da tabela; dano já subtraindo Resistência/armadura; sem cura.

| Nível | PV médio PC | Dano médio PC | PV monstro | Dano médio monstro | Golpes para matar PC | Golpes para matar monstro |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 13 | 16 | 12 | 3 | 4,3 | 0,8 |
| 5 | 17 | 17 | 44 | 11 | 2,4 | 4,0 |
| 10 | 23,5 | 19 | 100 | 15,5 | 2,5 | 11,0 |
| 15 | 28,5 | 28,5 | 140 | 18 | 2,8 | 8,5 |

## Anexo E — XP acumulado

| Nível | XP para próximo | XP acumulado |
| ---: | ---: | ---: |
| 1 | 10 | 0 |
| 2 | 15 | 10 |
| 3 | 20 | 25 |
| 4 | 30 | 45 |
| 5 | 40 | 75 |
| 6 | 55 | 115 |
| 7 | 70 | 170 |
| 8 | 90 | 240 |
| 9 | 110 | 330 |
| 10 | 135 | 440 |
| 11 | 160 | 575 |
| 12 | 190 | 735 |
| 13 | 220 | 925 |
| 14 | 255 | 1.145 |
| 15 | 290 | 1.400 |

## Anexo F — Mapa de linhas (referência rápida)

| Assunto | Linhas |
| :--- | :--- |
| Rolagem de dados / críticos | 50–96 |
| Criação de personagem / PV / PP / atributos | 98–208 |
| Raças | 211–267 |
| Classes | 269–620 |
| Poderes (regras gerais) | 621–658 |
| Danos e condições | 660–718 |
| Dificuldade / testes | 720–760 |
| Combate / defesa / confronto | 762–931 |
| Movimentação e ação | 933–970 |
| Descansos | 972–1008 |
| Experiência e nível | 1010–1049 |
| Inimigos / loot / gerador | 1051–1125 |
| Bestiário | 1126–1630 |
| Itens e equipamentos | 1630–1780 |
| Ficha de personagem | 1780+ |

---

# 7. Conclusão

O **mini-d6 v3.0** tem um núcleo forte e uma identidade clara: motor 3d6, três atributos, defesa/ resistência separadas, classes arquetípicas e um bestiário com folclore brasileiro. O problema não é a ambição; é a **camada de exceções** construída sobre o núcleo. Críticos automáticos, ação bônus acumulável, controle sem CD, monstros sem bônus de ataque, economia invertida e criação de personagem assimétrica são pontos que aparecem na primeira sessão e minam a promessa de “plug-and-play” e “equilibrado”.

A boa notícia é que a correção é barata: **11 regras P0** e uma dúzia de ajustes P1 resolvem a maior parte dos problemas sem mudar a identidade do jogo. O sistema não precisa de um redesign; precisa de uma **errata de 2–3 páginas** e de uma **matriz de playtest** por nível.

**Ordem recomendada de trabalho:**

1. **P0-01/P0-02 (críticos):** são a maior fonte de variância e a maior quebra de classe.
2. **P0-03 (ações):** resolve o exploit mais grave e simplifica a mesa.
3. **P0-04/P0-05/P0-06 (CD, monstros, controle):** tornam o bestiário e o combate jogáveis como escritos.
4. **P0-07/P0-08 (acúmulo, descanso):** recuperam a gestão de recursos e evitam imunidade.
5. **P0-09/P0-10/P0-11 (economia, criação, morte):** alinham a experiência de campanha.
6. **P1 (contradições):** limpeza de texto e casos de borda.
7. **Playtest:** rodar a matriz da seção 5.5 em níveis 1, 5, 10 e 15.

**Próximo passo sugerido:** posso preparar um **diff de errata** no `docs/mini-d6.md` com as 11 caixas da seção 5.1, mantendo o texto original e marcando as substituições. Como minhas permissões de escrita estão em `ask`, não altero o documento sem sua confirmação explícita.

---

*Fim do relatório.*
