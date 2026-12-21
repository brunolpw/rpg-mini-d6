# Relatório de QA — Mini-d6 v3.1 (reanálise)

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.1* (commit `bb571f3`)  
> **Data:** 30/11/2026  
> **Tipo:** reanálise após errata P0  
> **Escopo:** verificar se as correções P0 resolveram os problemas, identificar efeitos colaterais, novas contradições e balanceamento residual.  
> **Método:** diff `bb571f3`, leitura das seções alteradas, recálculo das distribuições de 3d6/4d6 e comparação com o relatório da v3.0.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura.

---

## Sumário executivo

1. **A errata foi bem-sucedida na maior parte.** Das 11 frentes P0, **7 estão resolvidas ou substancialmente resolvidas**: economia de ações, template de monstros, acúmulo de bônus, descanso curto, economia, poderes iniciais e morte.
2. **Três P0 continuam parciais:** críticos/falhas críticas, Crítico Aprimorado do Guerreiro e resistência/controle.
3. **A melhor mudança foi a economia de ações.** O exploit de “guardar” uma Ação Principal acabou; reações têm limite; movimento, salto, corrida e desengajar estão coerentes. É a correção mais limpa do pacote.
4. **A economia ficou funcional.** Loot em `1d6 × nível²`, poções baratas e úteis, dinheiro inicial tratado como orçamento de criação. O item lendário de 1.950 PO agora é alcançável em 1–5 chefes de nível 10 para um grupo (3–20 por indivíduo), em vez de 14 chefes para o grupo ou 56 por indivíduo na v3.0.
5. **A morte ficou jogável.** Dano a 0 PV conta como falha automática, execução é uma Ação Principal deliberada e o teste reinicia ao estabilizar. O mini-jogo de morte agora existe.
6. **O template de monstros resolveu o bloqueio do bestiário.** `Atk` é dano, ataque é `3d6 + atributo`, `Def`/`Mág` são explícitos. Ainda há um bloco legado contraditório (Mago Renegado).
7. **O maior risco novo é a tabela de resistência.** No topo, “Forte” (3–4 PP) dá **90,7%** de efeito e “Suprema” (5+ PP) dá **99,5%** com atributos iguais. Um conjurador de Espírito 15 contra um chefe de Espírito 18 ainda tem **90,7%** de sucesso em controle supremo. O cap de 2 turnos ajuda, mas não resolve.
8. **Paralisia, Distorção Sonora e Metamorfose não têm teste inicial explícito.** Elas só dizem “testa no fim de cada turno”. Se lidas ao pé da letra, o alvo é afetado automaticamente e só tenta se livrar depois. Isso é mais forte do que a intenção declarada.
9. **A correção racial passou do ponto.** O Humano agora recebe **+1 em dois atributos diferentes**; o Elfo **perdeu o +1** e ficou só com o poder extra. Anão e Draconato ganharam traits adicionais. O orçamento racial está inconsistente.
10. **O loot de itens tem uma ambiguidade nova.** “Categoria” é usada para **tipo** (arma/armadura) e para **raridade** (Comum/Incomum/etc.). Além disso, a *Capa de Dysenai* custa 1.300 PO, mas a regra diz que todo item “Dysenai” é Lendário (1.301+).
11. **Os P1 restantes não bloqueiam, mas são a próxima passada:** XP da Hidra, XP de caídos, cap do nível 15, condições (Cego/Invisível/Petrificado/Envenenado), outliers de classe, notação de armas, slots de itens e regras ausentes (concentração, queda, surpresa, furtividade, voo, orçamento de encontros).

---

## 1. Status dos P0

| P0 | Tema | Status | O que foi feito | O que resta |
| :--- | :--- | :---: | :--- | :--- |
| **P0-01** | Críticos/falhas | **Parcial** | Dano do crítico virou `+1d6`; caótico maximiza e dobra; falha crítica explicitamente falha mesmo se o total superar a CD | Frequência continua **7,41%** para cada; auto-acerto/auto-falha universais; Proeza ainda ambígua |
| **P0-02** | Crítico Aprimorado | **Parcial** | Removida a escalada para 50%/51%; agora é fixo em **25,93%** (dois 6 ou dois 5) | 25,93% de auto-acerto ainda é 1 em 4; knockdown do NP3 sem CD |
| **P0-03** | Economia de ações | **Resolvida** | 1 Principal + 1 Menor + 5 m grátis + 1 Reação; bônus não acumula; máximo 2 Principais/turno; GdO consome Reação | Termo “Ação Bônus” ainda não é definido como tipo de ação |
| **P0-04** | CD de resistência | **Parcial** | Tabela “Dica: calibrando a resistência” (9/12/15/18 + Espírito) | É dica, não regra; topo é quase auto-acerto (90,7%/99,5%) |
| **P0-05** | Monstros | **Resolvida** | `Def`/`Mág` nos blocos; template de ataque/dano/defesa/CD | Mago Renegado contradiz o template; alguns blocos fora da média; Porca/leitões sem `Mág` |
| **P0-06** | Controle | **Parcial** | Repetição no fim do turno, cap de 2 turnos em elite+, 1 reação de chefe 1×/combate | Paralisia/Distorção/Metamorfose sem teste inicial; DC alto; 2 turnos ainda decidem luta |
| **P0-07** | Acúmulo | **Resolvida** | Mesma fonte não acumula; redução por categoria; dano mínimo 1/3; limite de defesa +5; crítico não acumula | 12 de redução ainda é muito; imunidade vs. mínimo 1/3 não está clara |
| **P0-08** | Descanso curto | **Resolvida** | Máximo 2/dia (ou 1/cena); longo com metade do máximo e interrupção | “2/dia ou 1/cena” é ambíguo |
| **P0-09** | Economia | **Resolvida** | Loot `1d6 × nível²`; chefe `× jogadores`; poções 10/15 PO; dinheiro inicial é orçamento | “Categoria” sobrecarregada; Capa de Dysenai 1.300 vs. regra de Lendário; procedimento de drop |
| **P0-10a** | Raças | **Supercorrigida** | Humano +1 em dois atributos; Anão/Draconato ganharam traits | Humano e Draconato fortes demais; Elfo e Gnomo fracos demais |
| **P0-10b** | Poderes iniciais | **Resolvida** | Todas as classes começam com 2; Mago com 3 | Só o Mago exige 1 ativo; Elfo Mago começa com 4 poderes |
| **P0-11** | Morte | **Resolvida** | Dano a 0 = 1 falha (2 se crítico); execução = Ação Principal; reset ao estabilizar | Cura por aliado ainda espera o próximo turno; estabilização por Medicina não é explícita |

---

## 2. P0 parciais — análise detalhada

### 2.1 P0-01 — Críticos e falhas: a frequência não mudou

**O que mudou (bom):**

- O crítico agora causa `+1d6` de dano adicional, somado antes da redução. Isso é mais simples e mais uniforme entre armas de 1d3, 3d3 e 3d6 do que “dano máximo em um dos dados”.
- O Crítico Caótico agora maximiza e dobra **todo o dano dos dados** e ignora reduções; a intenção está mais clara.
- A falha crítica foi explicitada: falha mesmo que o total supere a dificuldade.

**O que continua:**

- A frequência continua **7,41%** para crítico e **7,41%** para falha. Juntos, **16,67%** de todas as rolagens de 3d6 disparam um evento especial.
- O crítico ainda **acerta automaticamente**, independentemente da Defesa. A falha ainda **falha automaticamente**, mesmo que o total seja 25 em uma tarefa Fácil.
- A Proeza Menor continua com duas leituras: “além do resultado normal” (bônus) na seção de rolagem e “concede sucesso no teste” (auto-sucesso) na seção de testes.

**Números:**

| Evento | 3d6 | Vantagem | Desvantagem |
| :--- | ---: | ---: | ---: |
| Crítico (≥2 seis) | 7,41% | 13,19% | 1,62% |
| Falha crítica (≥2 uns) | 7,41% | 1,62% | 13,19% |
| Proeza (triplo 2–5) | 1,85% | 3,40% | 3,40% |
| Qualquer evento especial | 16,67% | ~18,21% | ~18,21% |

Em um combate 4×4 de 4 rodadas, com ~8 ataques por rodada, são ~32 ataques: espera-se **~2,4 críticos** e **~2,4 falhas críticas**. Isso é muito para um sistema que se vende como “curva de sino previsível”.

**Recomendação:**

- Se a intenção é manter críticos frequentes, **documente como pilar de design** (“o jogo é swingado de propósito”) e aceite o efeito.
- Se a intenção é competência heroica, **confirme o crítico/falha pelo total**: só é crítico se o teste já seria sucesso; só é falha crítica se já seria falha. Isso preserva a emoção e devolve sentido à progressão.
- Alternativa mais simples: **crítico só em Triplo 6 e falha só em Triplo 1**; dois 6/dois 1 dão apenas +1d6/complicação menor.
- Para a Proeza, escolha **uma** leitura: “sucesso normal + bônus” **ou** “auto-sucesso”. Hoje o texto diz as duas.

---

### 2.2 P0-02 — Crítico Aprimorado: a escalada acabou, o piso continua alto

**O que mudou (bom):**

- O NP2 não transforma mais dois 4 em crítico; o NP3 não transforma triplos menores em Crítico Caótico.
- O poder agora é fixo em **25,93%** (dois 6 ou dois 5) e adiciona dano/knockdown nos NPs seguintes.
- A progressão não “explode” mais para 50%/51%.

**O que continua:**

- **25,93% de auto-acerto** ainda é 1 em 4 ataques, independentemente da Defesa. Para um poder passivo de nível 1, é muito.
- O knockdown do NP3 (“o alvo testa Corpo ou fica Caído”) não tem CD. Use a tabela de resistência ou defina uma CD fixa.
- O crítico do guerreiro ainda ignora a Defesa; a defesa alta de um chefe não protege contra 1/4 dos ataques.

**Recomendação:**

- Se 25,93% é o teto intencional do guerreiro, está aceitável como identidade de classe — mas documente.
- Se não, use **confirmação pelo acerto**: dois 6/dois 5 só são críticos se o ataque já acertaria. Isso reduz o auto-acerto sem remover o poder.
- Para o knockdown, use `CD = 12 + Espírito` (ou a tabela de resistência) e diga se é teste de Corpo ou de Espírito.

---

### 2.3 P0-03 — Economia de ações: resolvida

**O que foi feito:**

- 1 Ação Principal, 1 Ação Menor, 5 m de movimento grátis e 1 Reação por rodada.
- Ação Bônus não é mais um “banco”: é uma ação adicional no mesmo turno, uma vez por rodada, e não acumula com *Surto de Ação*/*Agilidade*.
- Ninguém realiza mais de **2 Ações Principais** no mesmo turno.
- Movimento: 5 m grátis; +2 m com Ação Menor; Correr = Ação Principal (10 m); Saltar faz parte do movimento; Desengajar = Ação Principal.
- Golpe de Oportunidade só ao **sair** do alcance e consome a Reação.

**Veredito:** o exploit de duas Ações Principais por turno acabou. A base está clara e jogável. O único resíduo é terminológico: “Ação Bônus” ainda aparece como se fosse um tipo de ação, mas agora é só um nome para “ação adicional concedida”. Considere renomear para **Ação Adicional** na próxima versão.

---

### 2.4 P0-04 — Resistência: a lacuna foi estreitada, mas o topo está quebrado

**O que mudou (bom):**

- Existe uma tabela de referência: Fraca (1 PP) = Fácil (9 + Espírito); Padrão (2 PP) = Comum (12 + Espírito); Forte (3–4 PP) = Difícil (15 + Espírito); Suprema (5+ PP) = Heroico (18 + Espírito).
- O alvo rola `3d6 + atributo`; sucesso se igualar/superar a meta.
- A tabela explica o deslocamento por 3 pontos de diferença.

**O que continua:**

- A tabela é uma **dica**, não uma regra. Duas mesas podem usá-la de formas diferentes; para um jogo “plug-and-play”, falta um padrão.
- O topo é **quase auto-acerto** com atributos iguais:

| Potência | CD | Resistência com atributos iguais | Chance de efeito |
| :--- | ---: | ---: | ---: |
| Fraca (1 PP) | 9 + Espírito | 74,1% | 25,9% |
| Padrão (2 PP) | 12 + Espírito | 37,5% | 62,5% |
| Forte (3–4 PP) | 15 + Espírito | **9,3%** | **90,7%** |
| Suprema (5+ PP) | 18 + Espírito | **0,5%** | **99,5%** |

- Exemplo concreto: conjurador com Espírito 15 contra chefe com Espírito 18, efeito Supremo (5 PP). CD = 33; o chefe precisa de 15+ no 3d6 (9,3% de resistência). Ou seja, **90,7% de sucesso** para um efeito que remove o chefe por até 2 turnos.
- O chefe pode gastar 1 Reação para passar automaticamente, 1×/combate. Isso ajuda uma vez; um segundo controle ou um segundo conjurador contorna.

**Recomendação:**

- Transforme a tabela em **regra padrão** (não “dica”).
- Achate o topo: por exemplo, Forte = **13/14 + Espírito**, Suprema = **15 + Espírito**; ou limite a chance de efeito a **75%** (Forte) e **85%** (Suprema).
- Alternativa robusta: **teste oposto** (`3d6 + Espírito` vs. `3d6 + atributo`); empate = defensor. Isso escala sem DC e evita o “0,5%”.
- Para chefes: **Vantagem em testes de resistência** ou **3 resistências lendárias** (em vez de 1).

---

### 2.5 P0-05 — Monstros: resolvido, com um bloco legado

**O que mudou (bom):**

- Todos os blocos principais agora têm `Def: Fís: X / Mág: Y`.
- O texto explica a média `Def = Corpo + 5`, `Mág = Def + 1`, e a exceção de nível 1 (+2 a +4).
- O template define ataque (`3d6 + atributo principal`), dano (`Atk` já inclui o atributo), defesa (`Def`/`Mág`), CD de habilidade e XP.
- A defesa de personagens vs. criaturas foi separada explicitamente.

**Resíduo 1 — Mago Renegado:** o bloco diz `Def: Fís: 13 / Mág: 16`, mas o especial diz “Usa seu atributo Espírito para calcular Defesa Física (barreiras arcanas)”. Com Espírito 10, a fórmula daria **20**, não 13. Ou o bloco está errado, ou o especial é legado. Corrija para “Defesa Física 13 (barreira arcana)” ou “Defesa Física = 10 + Espírito” e ajuste o bloco.

**Resíduo 2 — variância:** alguns blocos ficam 1–2 pontos fora da média (Cavaleiro Negro 19 vs. 17; Wyvern Mág 16 vs. Def 18). Isso é aceitável se for intencional, mas o texto deveria dizer “os valores podem variar ±2 para representar arquétipos”.

**Resíduo 3 — Porca dos Sete Leitões:** a Porca e os leitões ainda não têm `Mág`. O fallback `Def + 1` cobre, mas padronize.

**Resíduo 4 — Hidra:** o cabeçalho ainda diz “XP: 15 por cabeça”. Com 3 cabeças, são 45 XP por jogador, acima do orçamento de elite (15–20). Decida: 15 total ou 15 por cabeça? Se for por cabeça, é um outlier intencional; se não, corrija.

---

### 2.6 P0-06 — Controle: o cap ajuda, mas a entrada ainda é automática

**O que mudou (bom):**

- Regra geral: todo controle permite teste no **fim de cada turno**; máximo **2 turnos** em elite ou superior; chefe pode passar automaticamente 1×/combate (3× no nível 10+); imunidade de 1 turno após passar.
- *Paralisia*, *Sono*, *Metamorfose*, *Distorção Sonora* e *Padrão Hipnótico* foram atualizados com repetição/cap.

**O que continua:**

- **Paralisia:** “O alvo testa Espírito no fim de cada turno para encerrar.” Não diz que testa **ao ser afetado**. Se lida ao pé da letra, o alvo é paralisado automaticamente e só tenta se livrar no fim do turno — ou seja, perde pelo menos um turno garantido.
- **Distorção Sonora:** mesma redação; atordoa automaticamente, testa só no fim.
- **Metamorfose:** “testa Espírito no fim de cada turno”; a versão anterior tinha “(testa Espírito)” na aplicação. A errata pode ter removido o teste inicial.
- **Sono** é a exceção: “Alvo dorme se falhar no teste de Espírito; testa novamente no fim de cada turno.” Está correto.
- Mesmo com o cap de 2 turnos, **2 turnos de paralisia/metamorfose em um chefe** ainda decidem a luta, especialmente com a CD quase auto-acerto.

**Recomendação:**

- Padronize a redação: **“O alvo testa [atributo] ao ser afetado e no fim de cada um dos seus turnos.”** Para *Paralisia*, *Distorção Sonora* e *Metamorfose*.
- Considere **1 turno** de cap para chefes (em vez de 2), ou **teste no início do turno** do alvo (assim, se passar, não perde o turno).
- Dê aos chefes **Vantagem em testes de controle** ou **3 resistências lendárias**.
- Defina “elite” explicitamente (nível 6+? chefe de arco? NPC nomeado?) para o cap ser aplicável.

---

### 2.7 P0-07 — Acúmulo: resolvido, mas o tanque ainda é muito forte

**O que mudou (bom):**

- Bônus de mesma fonte/nome não acumulam.
- Redução de dano por categoria: armadura, escudo e poder/traço; soma a maior de cada categoria.
- Dano mínimo de **1/3 do dano original**.
- Limite de defesa: **+5** de bônus externos.
- Margem de crítico não acumula.

**Exemplo:** Placas 8 + Baluarte 1 + Inabalável 3 = 12. Fúria 1 não soma com Inabalável 3 (ambas são “poder”); usa a maior. Um golpe de 11 → mínimo 3; um golpe de 18 → 6; um golpe de 30 → 18. A regra prática (1,5× a redução) está correta.

**Resíduo:** 12 de redução ainda é muito. Um monstro de nível 5 causa 11 e o tanque recebe 3; um de nível 10 causa 15,5 e o tanque recebe 3,5→3. O tanque continua muito resistente, mas não imune. Monitore no playtest; se necessário, use **a maior redução entre as categorias** (não a soma) ou limite a redução a **metade do dano**.

**Clareza:** diga que **imunidade** ignora o mínimo 1/3 (um elemental de fogo não sofre 1/3 de dano de fogo). E diga se o “dano original” inclui o `+1d6` do crítico.

---

### 2.8 P0-08 — Descanso: resolvido

- Curto: máximo 2/dia (ou 1/cena), 2d3 PV/PP.
- Longo: 1/dia, metade do máximo sem comida, interrupção antes/depois da metade.
- Estalagem: +2 PV/PP acima do máximo até o próximo descanso longo.

**Resíduo:** “máximo de 2 por dia (ou 1 por cena de risco)” é ambíguo. Escreva “2 por dia **e** no máximo 1 por cena de risco” ou “2 por dia; em uma cena de risco, só 1”. Escolha uma.

---

### 2.9 P0-09 — Economia: resolvida, com limpeza no drop

**O que mudou (bom):**

- Loot comum: `1d6 × (nível)²` PO para o grupo.
- Chefe: `1d6 × (nível)² × jogadores`.
- Exemplos: nível 1 = 1–6 PO; nível 5 = 25–150 PO; nível 10 = 100–600 PO; chefe nível 10 com 4 jogadores = 400–2.400 PO (100–600 por pessoa).
- Poção de Cura: 10 PO, cura 2d3+2 (4–8 PV). Poção de Poder: 15 PO, 2d3+2 PP.
- Dinheiro inicial: 100 PO, explicitamente “orçamento de criação, não riqueza acumulada”.
- Tabela de raridade por nível de drop; venda por metade do preço.

**Números:** um item lendário de 1.950 PO agora custa **1–5 chefes de nível 10** para um grupo de 4 (ou 3–20 para um indivíduo). É caro, mas alcançável. A poção de cura é competitiva com o descanso curto (10 PO por 4–8 PV vs. 2/dia grátis por 2–6 PV). A economia está funcional.

**Resíduos:**

1. **“Categoria” sobrecarregada:** a tabela de 1d6 usa “categoria” para **tipo** (arma, armadura, escudo, foco, consumível); a tabela de raridade usa “Categoria” para **raridade** (Comum, Incomum, Raro, Muito raro, Lendário). A frase “se o resultado sorteado for de categoria superior” fica ambígua. Procedimento sugerido: (1) role 1d6 para o tipo; (2) consulte a raridade máxima permitida pelo nível do monstro; (3) escolha o item de maior raridade daquele tipo dentro do limite (ou role entre os itens elegíveis).
2. **Capa de Dysenai:** custa 1.300 PO, mas a regra diz que todo item com “Dysenai” no nome é Lendário (1.301+). Ou suba o preço para 1.301+, ou excepcione a Capa.
3. **Procedimento de drop:** falta dizer como escolher o item específico dentro da categoria/raridade. Uma tabela por tipo ou uma lista de 3–5 itens por faixa resolve.

---

### 2.10 P0-10a — Raças: o Humano passou de pior para possível melhor; o Elfo perdeu o bônus

**O que mudou:**

- Humano: +1 em um atributo **e** +1 em outro diferente (cap 10), + 1 Vantagem/combate.
- Elfo: **perdeu** o +1 em Mente/Espírito; agora só tem +1 poder de nível 1 (melhorável por NP).
- Anão: +1 Corpo, metade de veneno/ácido **e** Vantagem contra empurrão/derrubada/agarrão.
- Draconato: +1 Corpo, sopro que escala +1d3 nos níveis 5/10/15 **e** reduz 2 de dano do tipo escolhido.
- Meio-Orc, Pequenino e Gnomo: inalterados.

**Orçamento racial estimado (qualitativo):**

| Raça | Atributos | Trait principal | Poder estimado |
| :--- | :--- | :--- | :---: |
| Humano | **+2** (dois +1) | 1 Vantagem/combate | **Alto** |
| Anão | +1 | metade veneno/ácido + Vantagem vs. manobras | **Alto** |
| Elfo | **+0** | +1 poder (vale ~1 NP) | Médio/Alto |
| Meio-Orc | +1 | 1×/combate fica com 1 PV | Médio |
| Pequenino | +1 | rerrola 1×/combate | Médio |
| Gnomo | +1 | 1d3 PP 1×/combate | Médio |
| Draconato | +1 | sopro escalável + redução 2 | **Alto** |

**Problema:** o Humano agora tem **dois** pontos de atributo; o Elfo tem **zero**. O poder extra do Elfo é forte, mas não compensa a perda de +1 em ataque/defesa/PP/PV no nível 1, e o Humano ainda tem a Vantagem/combate. O Anão e o Draconato acumularam traits. Não há um “orçamento” comum.

**Recomendação:**

- Defina um **orçamento racial**: por exemplo, “+1 atributo + 1 trait médio” ou “+2 atributos + 1 trait menor”.
- Se o Humano fica com +2, dê ao Elfo **+1 Mente/Espírito de volta** ou um trait equivalente (não só o poder).
- Se o Elfo fica sem +1, reduza o Humano para **+1 atributo** + uma Vantagem/combate mais forte (ex.: 2×/combate).
- Meça em playtest: Humano vs. Elfo no nível 1 e no 15, na mesma classe.

---

### 2.11 P0-10b — Poderes iniciais: resolvido

- Todas as classes começam com **2 poderes**; Mago com **3** (pelo menos 1 ativo); Elfo com **+1** poder.
- A restrição “Bárbaro/Guerreiro só passivo” acabou. Isso resolve o principal.

**Resíduos:**

- Só o Mago exige “pelo menos 1 ativo”. Um Bárbaro/Guerreiro pode escolher 2 passivos e continuar sem opção ativa. Considere exigir **1 ativo para todas as classes**, ou dar uma manobra ativa gratuita aos marciais.
- Elfo Mago = **4 poderes** no nível 1; Humano Guerreiro = 2. É uma diferença grande, mas talvez aceitável para o arquétipo. Monitore.

---

### 2.12 P0-11 — Morte: resolvido

- Dano a 0 PV = 1 falha automática; crítico = 2 falhas; dano não reduz abaixo de 0.
- Execução = Ação Principal deliberada; morte imediata, mas narrativa e explícita.
- Reset ao estabilizar e cair de novo.
- A condição *Inconsciente* foi alinhada: ataque a 1,5 m é crítico automático e, se o alvo está a 0 PV, conta como 2 falhas.

**Resíduo:** “Cura por Aliado” ainda diz que o personagem volta à consciência no **início do próximo turno**. Se a cura já o levou acima de 0, o mais intuitivo é agir imediatamente. Considere “volta imediatamente” ou “no início do próximo turno, o que ocorrer primeiro”. Também vale declarar que um teste de Medicina (Mente, CD 12) pode estabilizar sem magia.

---

## 3. Novos problemas introduzidos

### N-01 — A tabela de resistência transforma controle forte em quase auto-acerto

**Onde:** “Dica: calibrando a resistência” (l. 784–800); regra geral de controle (l. 652–656).

**Problema:** a tabela calibra “Forte” e “Suprema” com 9,3% e 0,5% de resistência com atributos iguais. Mesmo com repetição e cap de 2 turnos, o efeito inicial é quase garantido. Um chefe de Espírito 18 contra um conjurador de Espírito 15 resiste a um efeito Supremo apenas **9,3%** das vezes. O chefe tem 1 auto-passe por combate; um segundo controle ou um segundo conjurador contorna.

**Impacto:** o combate contra chefes ainda pode ser decidido por um único teste de resistência (ou pela ausência dele). A promessa “Dark Souls” não se sustenta se o chefe perde 2 turnos para um controle de 5 PP.

**Recomendação:**

- Achatar a tabela: Forte = **13 + Espírito**, Suprema = **14 + Espírito** (isso dá ~74% e ~84% de efeito com atributos iguais); ou limitar a chance de efeito a **75%/85%**.
- Ou usar **teste oposto** para controle.
- Ou dar aos chefes **Vantagem** em testes de controle e **3 resistências lendárias**.
- Ou cap de **1 turno** para chefes, não 2.

---

### N-02 — Paralisia, Distorção Sonora e Metamorfose não têm teste inicial explícito

**Onde:** Mago (l. 415–425), Bardo (l. 615–625).

**O que está escrito:**

> **Paralisia:** “Congela o inimigo no lugar. O alvo testa Espírito no fim de cada turno para encerrar.”
>
> **Distorção Sonora:** “Frequência aguda ensurdecedora. O alvo testa Espírito no fim de cada turno para encerrar.”
>
> **Metamorfose:** “Inimigo em animal pequeno por 3 turnos (testa Espírito no fim de cada turno; máx. 2 em elite/chefe).”

**Problema:** nenhuma dessas redações diz que o alvo testa **ao ser afetado**. A regra geral diz “O alvo resiste utilizando o atributo indicado pelo poder”, mas o procedimento detalhado só menciona o fim do turno. Se lido ao pé da letra, o alvo é afetado automaticamente e só tenta se livrar depois — o que é mais forte do que o esperado para 2 PP (Paralisia/Distorção) e 5 PP (Metamorfose).

**Recomendação:** padronizar:

> “O alvo testa [Espírito] ao ser afetado e no fim de cada um dos seus turnos.”

Isso vale para Paralisia, Distorção Sonora e Metamorfose. *Sono* já está correto (“se falhar no teste de Espírito; testa novamente no fim de cada turno”).

---

### N-03 — Orçamento racial inconsistente

**Onde:** Raças (l. 215–270).

**Problema:** o Humano agora tem **+2 atributos**; o Elfo tem **+0**. O Anão e o Draconato ganharam traits adicionais. Não há uma métrica comum. O Humano pode ser a melhor escolha para qualquer classe que queira dois atributos altos; o Elfo pode ser a pior no nível 1.

**Recomendação:** definir um orçamento racial explícito (ex.: “+1 atributo + 1 trait médio”); se o Humano mantiver +2, devolver +1 Mente/Espírito ao Elfo ou dar um trait equivalente. Medir em playtest.

---

### N-04 — Loot: “categoria” sobrecarregada e Capa de Dysenai fora da regra

**Onde:** Loot (l. 1128–1170); itens (l. 1771).

**Problema 1:** “Categoria” é usada para **tipo** (1d6: arma, armadura, escudo, foco, consumível) e para **raridade** (Comum/Incomum/Raro/Muito raro/Lendário). A frase “se o resultado sorteado for de categoria superior” não deixa claro se “categoria” é tipo ou raridade.

**Problema 2:** a *Capa de Dysenai* custa **1.300 PO** (faixa “Muito raro 501–1300”), mas a regra diz que todo item com “Dysenai” no nome é **Lendário** (1.301+) e só cai em chefe de nível 10+. Contradição direta.

**Recomendação:**

- Renomear: “tipo de item” (1d6) vs. “raridade” (Comum/Incomum/...).
- Procedimento: role o tipo; consulte a raridade máxima pelo nível; escolha o item de maior raridade daquele tipo dentro do limite.
- Subir a Capa de Dysenai para 1.301+ ou abrir exceção explícita.

---

### N-05 — Mago Renegado contradiz o template de monstros

**Onde:** bloco do Mago Renegado (l. 1370–1378).

**O que está escrito:** `Def: Fís: 13 / Mág: 16`, mas o especial diz “Usa seu atributo Espírito para calcular Defesa Física (barreiras arcanas)”. Com Espírito 10, a fórmula daria **20**, não 13.

**Recomendação:** escolha uma das opções:

- “Defesa Física 13 (barreira arcana)” — ajuste o texto do especial; ou
- “Defesa Física = 10 + Espírito (20)” — ajuste o bloco; ou
- “Barreira arcana: +3 de Defesa Física contra o primeiro ataque de cada combate” — mais compatível com o nível 3.

---

### N-06 — Knockdown do Crítico Aprimorado NP3 sem CD

**Onde:** Guerreiro, *Crítico Aprimorado* (l. 322–330).

**O que está escrito:** “o alvo testa Corpo ou fica Caído”.

**Problema:** não há CD. Use a tabela de resistência ou uma CD fixa (ex.: 12 + Espírito do guerreiro? 12 + nível?). Sem isso, o mestre improvisa e o poder fica inconsistente.

**Recomendação:** “O alvo testa Corpo (CD 12 + metade do nível do guerreiro, arredondado para baixo) ou fica Caído.”

---

### N-07 — Proeza Menor: auto-sucesso vs. bônus

**Onde:** Rolagem (l. 96) vs. Testes (l. 771).

**O que está escrito:**

> Rolagem: “são sucessos especiais por sincronia: **além do resultado normal**, concedem um momento épico menor…”
>
> Testes: “Tirar [2,2,2]… **concede sucesso no teste** e uma pequena proeza tática…”

**Problema:** se um triplo 2 é rolado em um teste que falharia (ex.: 3d6 = 6 + atributo 5 = 11 vs. CD 15), a seção de Testes diz que é sucesso; a de Rolagem sugere que é “além do resultado normal” (isto é, só se o resultado normal já fosse sucesso). As duas leituras coexistem.

**Recomendação:** escolha uma:

- **Bônus:** “a proeza só ocorre se o teste já for sucesso; concede o efeito extra.”
- **Auto-sucesso:** “a proeza concede sucesso automático, mesmo que o total não alcance a CD.”

A primeira preserva melhor a curva; a segunda é mais “épica”.

---

### N-08 — A tabela de resistência é uma dica, não uma regra

**Onde:** l. 784.

**O que está escrito:** “Não há uma regra única; a mesa pode usar a tabela de dificuldade como referência.”

**Problema:** para um sistema “plug-and-play”, a ausência de uma regra padrão de resistência é uma lacuna. A dica ajuda, mas duas mesas podem calibrar diferente, e o template de monstro depende dela.

**Recomendação:** transformar a tabela em **regra padrão**, com uma nota de que o mestre pode ajustar ±1 categoria. Isso fecha o P0-04 de verdade.

---

### N-09 — Outros ajustes de clareza (P2)

| Item | Onde | Problema | Sugestão |
| :--- | :--- | :--- | :--- |
| “Ação Bônus” | l. 981 | Termo ainda não é um tipo de ação definido; é uma concessão | Renomear para “Ação Adicional” ou definir “Ação Bônus = ação extra concedida” |
| Crítico Caótico + `+1d6` | l. 92 | “todo o dano dos dados” inclui o `+1d6` do crítico normal? | Dizer “inclui o +1d6 do crítico” ou “não inclui” |
| Dano mínimo vs. imunidade | l. 730 | Imunidade não é redução; o mínimo 1/3 não deveria furar imunidade | “Imunidades ignoram o mínimo 1/3” |
| Descanso curto “2/dia ou 1/cena” | l. 1012 | Ambíguo | “2/dia e no máximo 1 por cena” ou “2/dia; em cena de risco, 1” |
| Condição Cego | l. 698 | “Geralmente 1 minuto” vs. poderes de 1 turno | “Use a duração do poder; 1 minuto é só o padrão sem duração” |
| Condição Invisível | l. 704 | “Impossível de ser visto” + “ataques contra têm desvantagem” | “Não pode ser alvo direto; área ainda funciona; ouvir/detectar dá desvantagem” |
| Petrificado | l. 706 | “Restauração Maior” não existe no jogo | Trocar por “Purificar (Clérigo, NP3) ou magia equivalente” |
| Envenenado | l. 700 | “Opcional: 1d3” e CD não definida | “Veneno define dano e CD; padrão CD 12, 1d3/turno” |
| Sugestão | l. 417/615 | Testa Mente; a regra geral põe “controle mental” em Espírito e “encantamentos” em Mente | Definir se encantamento é Mente ou Espírito |
| Elixir Mente | l. 1830 | “Diminui a Dificuldade em 1 categoria (-3 se Fácil)” é confuso | “Reduz a CD em 3 (ou uma categoria)” |

---

## 4. Análise quantitativa atualizada

### 4.1 Críticos e falhas (inalterado)

| Evento | 3d6 | Vantagem | Desvantagem |
| :--- | ---: | ---: | ---: |
| Crítico | 7,41% | 13,19% | 1,62% |
| Falha crítica | 7,41% | 1,62% | 13,19% |
| Proeza | 1,85% | 3,40% | 3,40% |
| Qualquer especial | 16,67% | ~18,21% | ~18,21% |

**Leitura:** a errata simplificou o dano, mas não reduziu a frequência. Se o objetivo era diminuir a variância, o P0-01 não foi resolvido; se o objetivo era simplificar, foi.

### 4.2 Resistência e controle (novo)

| Potência | CD | Resistência (atributos iguais) | Efeito |
| :--- | ---: | ---: | ---: |
| Fraca (1 PP) | 9 + Espírito | 74,1% | 25,9% |
| Padrão (2 PP) | 12 + Espírito | 37,5% | 62,5% |
| Forte (3–4 PP) | 15 + Espírito | 9,3% | 90,7% |
| Suprema (5+ PP) | 18 + Espírito | 0,5% | 99,5% |

**Exemplo de chefe:** conjurador Espírito 15 vs. chefe Espírito 18, efeito Supremo → CD 33; o chefe precisa de 15+ (9,3%). O chefe tem 1 auto-passe; um segundo controle ainda passa.

**Leitura:** a tabela é boa para efeitos fracos/padrão, mas o topo é binário. Para controle, “Forte” e “Suprema” precisam de uma curva mais plana ou de resistência lendária.

### 4.3 Crítico Aprimorado do Guerreiro

| NP | Margem | Auto-acerto | Efeito extra |
| :---: | :--- | ---: | :--- |
| 1 | dois 6 ou dois 5 | **25,93%** | — |
| 2 | dois 6 ou dois 5 | **25,93%** | +1 de dano no crítico |
| 3 | dois 6 ou dois 5 | **25,93%** | +2 de dano e knockdown (sem CD) |

**Leitura:** a escalada para 50%/51% foi removida; o piso de 25,93% continua. É uma escolha de design: “guerreiro acerta 1 em 4 automaticamente”. Se for intencional, documente; se não, confirme pelo acerto.

### 4.4 Dano vs. PV e o novo mínimo de 1/3

Cenário: tanque com redução 12 (Placas 8 + Baluarte 1 + Inabalável 3) contra dano de monstro.

| Dano original | Redução 12 | Dano final (antes) | Dano final (agora, mín. 1/3) |
| ---: | ---: | ---: | ---: |
| 9 | 12 | 1 | **3** |
| 11 | 12 | 1 | **3** |
| 18 | 12 | 6 | **6** |
| 30 | 12 | 18 | **18** |

**Leitura:** o mínimo 1/3 impede a imunidade, mas o tanque ainda recebe só 3 de um golpe de 9–11. Contra um monstro de nível 5 (dano médio 11), isso é ~27% do PV de um personagem de 11 PV? Na verdade, 3/17 ≈ 18% por golpe; 6 golpes para cair. O tanque continua forte, mas não intocável. Monitore.

### 4.5 Economia

| Item | Preço | Equivalente |
| :--- | ---: | :--- |
| Loot comum nível 1 | 1–6 PO | grupo |
| Loot comum nível 5 | 25–150 PO | grupo |
| Chefe nível 10 (4 jogadores) | 400–2.400 PO | 100–600 por pessoa |
| Poção de Cura | 10 PO | 4–8 PV |
| Poção de Poder | 15 PO | 4–8 PP |
| Placas | 260 PO | ~2–10 encontros nível 5 |
| Item lendário | 1.950 PO | 1–5 chefes nível 10 (grupo) |

**Leitura:** a economia agora funciona. O loot de nível 1 ainda é baixo (1–6 PO) comparado ao orçamento inicial de 100 PO, mas o texto deixou claro que 100 PO é **orçamento de criação**, não riqueza. A poção de cura é uma compra razoável.

### 4.6 Raças

| Raça | Atributos | Trait | Poder relativo |
| :--- | :--- | :--- | :---: |
| Humano | **+2** (dois +1) | 1 Vantagem/combate | **Alto** |
| Anão | +1 | metade veneno/ácido + Vantagem vs. manobras | **Alto** |
| Elfo | **+0** | +1 poder (melhorável) | Médio/Alto |
| Meio-Orc | +1 | 1×/combate 1 PV | Médio |
| Pequenino | +1 | rerrola 1×/combate | Médio |
| Gnomo | +1 | 1d3 PP 1×/combate | Médio |
| Draconato | +1 | sopro escalável + redução 2 | **Alto** |

**Leitura:** o Humano e o Draconato parecem os mais fortes; o Elfo e o Gnomo, os mais fracos. O orçamento precisa de uma métrica comum.

---

## 5. P1 remanescentes prioritários

Estes não bloqueiam a mesa, mas são a próxima passada. A lista completa está no relatório da v3.0 (`qa/fase-1/analise-01/RELATORIO_FALHAS_MELHORIAS.md`); aqui ficam os de maior impacto.

| ID | Item | Onde | Por que importa | Prioridade |
| :--- | :--- | :--- | :--- | :---: |
| R-01 | XP da Hidra: “15 por cabeça” | l. 1584 | 3 cabeças = 45 XP por jogador, acima do orçamento de elite | **Alta** |
| R-02 | Caídos não ganham XP vs. “XP integral a cada jogador presente” | l. 171 vs. 1170 | Um jogador derrubado no chefe perde 50 XP; incentiva meta-jogo | **Alta** |
| R-03 | Nível 15 com “290 para o próximo” | l. 1068 | Não existe nível 16; a tabela sugere progressão infinita | **Média** |
| R-04 | Pacing de XP: 1.400 XP até o 15; ~28 chefes nível 10 | l. 1045–1080 | Campanhas curtas não chegam ao 15; falta milestone | **Média** |
| R-05 | Cego: “geralmente 1 minuto” vs. poderes de 1 turno | l. 698 | Pode prolongar cegueira de *Luz Sagrada* | **Média** |
| R-06 | Invisível: “impossível de ser visto” + desvantagem | l. 704 | Contradição de alvo/ataque | **Média** |
| R-07 | Petrificado: “Restauração Maior” não existe | l. 706 | Referência órfã; *Purificar* NP3 é a cura real | **Média** |
| R-08 | Envenenado: “opcional 1d3” e CD ausente | l. 700 | Venenos de monstros ficam inconsistentes | **Média** |
| R-09 | Sugestão testa Mente; regra geral põe controle mental em Espírito | l. 417/615 vs. 652 | Duas leituras para encantamento | **Média** |
| R-10 | Bardo *Palavras Cortantes* sem limite de reação | l. 606 | Pode reduzir todo ataque; 1×/rodada resolve | **Alta** |
| R-11 | Ladino *Ataque Furtivo* causa 1d3 mesmo errando | l. 515 | Dano garantido todo turno, sem recurso | **Alta** |
| R-12 | Ladino *Assassino* “Crítico se surpreso” | l. 520 | Crítico automático sem teste de ataque | **Média** |
| R-13 | Ranger *Marca do Caçador* sem concentração | l. 575 | Acumula com *Caçador de Colossos* e *Arquearia* | **Média** |
| R-14 | Druida *Forma Selvagem* com estatísticas fixas | l. 450 | Não escala; inútil no nível 10+ | **Alta** |
| R-15 | Druida *Pele de Árvore* “Defesa mínima” / “armadura pesada” | l. 440 | Ambiguidade de stacking | **Média** |
| R-16 | Clérigo *Paz*: condição de quebra ambígua | l. 495 | Pode curar indefinidamente sem ser alvo | **Alta** |
| R-17 | Paladino *Reviver* “mesmo turno” vs. Clérigo 1 min | l. 370 | Paladino nunca usa o poder | **Média** |
| R-18 | Bárbaro *Força Bruta* + escudo | l. 290 | Arma de duas mãos em uma mão + escudo | **Alta** |
| R-19 | Bárbaro *Ataque Imprudente* NP3 sem drawback | l. 295 | Vantagem permanente sem custo | **Alta** |
| R-20 | Bárbaro *Golpe Esmagador* empilhável | l. 303 | Pode zerar a Defesa do alvo | **Média** |
| R-21 | Notação de armas “+3 Mente” vs. fórmula | l. 1740+ | Dano pode ser contado duas vezes | **Média** |
| R-22 | “1Mm” de dano | l. 406/1735 | Mm é 1 ou 2; falta clareza | **Baixa** |
| R-23 | Slots de itens (“mesmo tipo”) | l. 201 | Ambíguo: categoria ou item específico? | **Média** |
| R-24 | Concentração, queda, surpresa, furtividade, voo, orçamento de encontros | Várias | Lacunas de apoio; não bloqueiam, mas atrapalham | **Média** |

---

## 6. Recomendações

### 6.1 Correções P0 residuais (texto pronto para colar)

**1. Críticos e falhas — escolha uma das opções:**

> **Opção A (competência heroica):** “Um Sucesso Crítico ocorre quando a rolagem contém ao menos dois dados 6 **e** o total já seria igual ou superior à Defesa/dificuldade. Um Triplo 6 é sempre Crítico Caótico. Uma Falha Crítica ocorre quando a rolagem contém ao menos dois dados 1 **e** o total já seria inferior à Defesa/dificuldade. Um Triplo 1 é sempre Desastre Caótico.”
>
> **Opção B (caos frequente):** “Mantenha como está, mas documente: o jogo é intencionalmente swingado; críticos e falhas ocorrem em 7,41% das rolagens.”

**2. Crítico Aprimorado:**

> “Os críticos do guerreiro só se confirmam se o ataque já acertaria. O knockdown do NP3 usa CD 12 + metade do nível do guerreiro (arredondado para baixo).”

**3. Resistência:**

> “A tabela de resistência é regra padrão. Forte = 13 + Espírito; Suprema = 14 + Espírito. Chefes têm Vantagem em testes de resistência e 3 resistências lendárias por combate.”

**4. Controle:**

> “Todo efeito de controle testa **ao ser afetado e no fim de cada turno do alvo**. Efeitos de controle duram no máximo 2 turnos em elite+; chefes duram no máximo 1 turno.”

**5. Raças:**

> “Orçamento racial: +1 atributo + 1 trait médio. O Humano recebe +1 em um atributo e +1 em outro **somente se** o Elfo receber +1 Mente/Espírito de volta; caso contrário, o Humano fica com +1 apenas.”

**6. Loot:**

> “Role 1d6 para o **tipo** de item. Consulte a **raridade** máxima pelo nível do monstro. Escolha o item de maior raridade daquele tipo dentro do limite. ‘Dysenai’ é sempre Lendário; a Capa de Dysenai passa a custar 1.301+ PO.”

**7. Mago Renegado:**

> “Defesa Física 13 (barreira arcana: +3 contra o primeiro ataque de cada combate).” Ou ajuste o bloco para 20 e explique que é uma barreira mágica.

**8. Proeza Menor:**

> “A proeza só ocorre se o teste já for sucesso; ela concede o efeito extra.” **Ou** “a proeza concede sucesso automático.” Escolha uma.

### 6.2 Próxima passada P1 (top 10)

1. **Bárbaro:** *Força Bruta* sem escudo; *Ataque Imprudente* com −1 de Defesa no NP3; *Golpe Esmagador* com cap −4.
2. **Ladino:** *Ataque Furtivo* sem dano garantido no erro; *Assassino* exige acerto.
3. **Bardo:** *Palavras Cortantes* 1×/rodada e consome Reação.
4. **Druida:** *Forma Selvagem* escala (+1 ataque/dano/Def por NP); *Pele de Árvore* definida.
5. **Clérigo:** *Paz* com condição de quebra clara; *Reviver* 1×/combate.
6. **Paladino:** *Reviver* “mesmo turno ou até 1 rodada”.
7. **Ranger:** *Marca do Caçador* não acumula consigo mesma; *Mestre das Feras* custa Ação Menor.
8. **Condições:** Cego, Invisível, Petrificado, Envenenado.
9. **XP:** Hidra, caídos, cap 15, milestone.
10. **Itens:** notação de armas, `1Mm`, slots, Elixir Mente.

### 6.3 Matriz de playtest atualizada

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Controle supremo | 10 | Mago Espírito 15 vs. chefe Espírito 18 | turnos controlado, resistências | chefe perde no máximo 1 turno; usa resistência lendária |
| Controle padrão | 5 | Mago Espírito 10 vs. 2 elites Espírito 12 | turnos controlados | 1–2 turnos; nenhum elite fica fora a luta inteira |
| Tanque | 5/10 | Guerreiro Placas+Escudo vs. 4 monstros | dano por golpe, rodadas | tanque recebe ≥10% do PV por golpe; não é imune |
| Crítico do guerreiro | 5 | Guerreiro com Crítico Aprimorado vs. 1 elite | auto-acertos por combate | ≤1 auto-acerto por combate (ou documentar 2) |
| Economia | 5 | 4 PCs, 3 encontros | PO ganho, itens comprados | 1 poção/armadura média a cada 2–3 encontros |
| Raças | 1/15 | Humano vs. Elfo, mesma classe | atributo principal, opções, sobrevivência | diferença ≤1 ponto de atributo ou trait equivalente |
| Morte | 5 | PC caído em melee | golpes até morrer | 2–3 golpes ou 1 execução; não instantâneo |
| Descanso | 5 | 4 combates no dia | PV/PP no fim | recursos acabam antes do 4º combate |
| Furtividade/social | 1/5 | Ladino vs. guarda; Bardo vs. nobre | testes opostos | regra de teste oposto definida e usada |

---

## 7. Conclusão

A v3.1 é uma melhora real. As correções de **economia de ações, monstros, acúmulo, descanso, economia, poderes iniciais e morte** resolvem os bloqueios mais graves da v3.0. O jogo agora pode ser rodado como escrito na maior parte do tempo, e o bestiário deixou de ser um exercício de adivinhação.

O que ainda precisa de atenção:

1. **Críticos:** a frequência de 7,41% e o auto-acerto/auto-falha não mudaram. Se for intencional, documente; se não, confirme pelo total.
2. **Guerreiro:** o piso de 25,93% de auto-acerto é alto; decida se é o teto intencional.
3. **Resistência/controle:** a tabela nova é um avanço, mas o topo é quase auto-acerto e três poderes ainda não têm teste inicial. Este é o risco mais provável de desbalancear uma mesa real.
4. **Raças:** o Humano ficou com +2 atributos e o Elfo com 0; o orçamento precisa ser reequilibrado.
5. **Loot:** a fórmula está boa; falta separar “tipo” de “raridade” e corrigir a Capa de Dysenai.

**Próximo passo sugerido:** preparar uma errata v3.2 com os 8 ajustes da seção 6.1 e os 10 itens da seção 6.2, mantendo o texto original e marcando as substituições. Como minhas permissões de escrita estão em `ask`, não altero o documento sem sua confirmação explícita.

---

*Fim do relatório.*
