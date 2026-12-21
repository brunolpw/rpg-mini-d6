# Relatório de QA — Mini-d6 v3.2 (reanálise)

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.2* (commits `b0d4313..3639343`)  
> **Documento de design:** `docs/DESIGN.md` — decisões intencionais da v3.2  
> **Data:** 01/12/2026  
> **Tipo:** reanálise após errata v3.2  
> **Escopo:** verificar se as correções da v3.1 foram aplicadas, se o DESIGN.md é coerente com as regras e quais riscos restam.  
> **Método:** diff `bb571f3..HEAD`, leitura integral das seções alteradas, recálculo das distribuições de 3d6/4d6 e comparação com os relatórios anteriores.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura.

---

## Sumário executivo

1. **A v3.2 é a versão mais sólida até agora.** Ela resolve quase todos os resíduos da v3.1 e adiciona uma peça que faltava: o `docs/DESIGN.md`, que separa decisões intencionais de bugs.
2. **O DESIGN.md muda o contrato de QA.** Críticos em 7,41%, Guerreiro com 25,93%, Proeza com auto-sucesso, Hidra com 15 XP/cabeça e Elfo sem +1 atributo agora são **decisões declaradas**, não falhas. Avaliei a implementação contra o que o DESIGN.md promete.
3. **O problema de resistência/controle foi substancialmente resolvido.** Forte caiu de 15 para **13 + Espírito**; Suprema caiu de 18 para **14 + Espírito**. Com atributos iguais, a resistência é 25,9% (Forte) e 16,2% (Suprema); chefes têm **Vantagem**, o que eleva a resistência a **48,8%** e **35,5%**. É uma curva jogável.
4. **Controle agora testa ao ser afetado e no fim de cada turno.** *Paralisia*, *Distorção Sonora*, *Metamorfose*, *Sono* e *Padrão Hipnótico* foram corrigidos. O cap de 2 turnos em elite+ continua.
5. **As raças foram reequilibradas e documentadas.** Humano voltou a **+1**; Gnomo recupera **1d6 PP**; Draconato perdeu a resistência elemental; o orçamento racial está no DESIGN.md. Restam dois outliers: o **Anão** tem dois traits e o **Elfo** tem um poder que pode ser melhorado por NP (o rótulo “head start, não progressão” é impreciso).
6. **O loot ficou consistente.** “Tipo” (1d6) foi separado de “raridade” (Comum/Incomum/…); a *Capa de Dysenai* subiu para **1.560 PO** e agora é Lendária. A economia está funcional. Falta só um fallback para quando o tipo sorteado não tiver item na raridade permitida.
7. **As classes receberam os ajustes prometidos.** *Palavras Cortantes* 1×/rodada, *Ataque Furtivo* 1 de dano no erro, *Assassino* crítico só se acertar, *Marca do Caçador* com concentração, *Forma Selvagem* escalável, *Pele de Árvore* definida, *Paz* com n1/n2/n3, *Reviver* do Paladino com 1 rodada, *Força Bruta* com −1 no escudo, *Ataque Imprudente* com −1 Def e +1d3, *Golpe Esmagador* 1×/alvo.
8. **A nova contradição mais relevante é a *Marca do Caçador*.** O poder diz “termina se sofrer dano”, mas a regra geral de concentração diz “teste Espírito (10 + metade do dano) para manter”. As duas regras não podem valer ao mesmo tempo.
9. **A Hidra ficou estranha.** O dano caiu para **1d3 por cabeça** (3d3 com 3 cabeças), abaixo da fórmula de nível 6 (3d6+3). O orçamento de encontros conta a Hidra de 3 cabeças como **3 monstros**, mas ela causa menos dano que um único monstro de nível 6. Pode ser um “saco de pancada”, não um encontro “muito difícil”.
10. **Restam P2s de acabamento:** knockdown do Crítico Aprimorado sem CD, *Palavras Cortantes* sem consumo explícito da Reação, duração do veneno da Hidra vs. condição *Envenenado*, condições *Amedrontado/Impedido/Agarrado* sem CD, regra de voo vs. corpo a corpo, definição de “chefe” e a balança *Reviver* Paladino vs. Clérigo.

---

## 1. O que a v3.2 resolveu

| Item da v3.1 | Status na v3.2 | Evidência |
| :--- | :---: | :--- |
| P0-01 — críticos/falhas | **Resolvido como design** | DESIGN.md 1.1 declara 7,41% intencional; regras mantêm auto-acerto/auto-falha; Proeza com auto-sucesso explícito |
| P0-02 — Crítico Aprimorado | **Resolvido como design** | DESIGN.md 1.2 declara 25,93% intencional; regras mantêm dois 6/dois 5, sem escalar para 50% |
| P0-03 — economia de ações | **Resolvido** | “Ação Adicional” substitui “Ação Bônus”; 1 Reação/rodada; máximo 2 Ações Principais/turno; GdO consome Reação |
| P0-04 — resistência | **Resolvido** | Tabela virou regra padrão: 9/12/13/14 + Espírito; chefes com Vantagem; ±2 do mestre |
| P0-05 — monstros | **Resolvido** | Mago Renegado virou “+3 Def Fís no primeiro ataque”; Porca/leitões ganharam Mág; Hidra atualizada |
| P0-06 — controle | **Resolvido** | Teste ao ser afetado e no fim de cada turno; cap 2 em elite+; chefe com Vantagem, sem passe automático |
| P0-07 — acúmulo | **Resolvido** | Dano original inclui +1d6; imunidades ignoram mínimo 1/3; limite de defesa +5; crítico não acumula |
| P0-08 — descanso curto | **Resolvido** | “Máximo de 2 por dia” (sem o “ou 1 por cena”) |
| P0-09 — economia | **Resolvido** | Tipo separado de raridade; procedimento de drop; Capa de Dysenai 1.560 PO; poções 10/15 PO |
| P0-10a — raças | **Resolvido/redesenhado** | Humano +1; Gnomo 1d6 PP; Draconato sem resistência; orçamento racial no DESIGN.md |
| P0-10b — poderes iniciais | **Resolvido** | Todas as classes com 2; Mago com 3 (1 ativo); Elfo com +1 poder |
| P0-11 — morte | **Resolvido** | Cura imediata; Medicina (Mente 12) estabiliza; XP para todos, inclusive caídos |
| N-01 — resistência alta | **Resolvido** | Forte 13/Suprema 14; chefe com Vantagem; resistência sobe para 48,8%/35,5% |
| N-02 — falta de teste inicial | **Resolvido** | “Testa ao ser afetado e no fim de cada turno” em Paralisia, Distorção, Metamorfose, Sono, Padrão |
| N-03 — orçamento racial | **Resolvido/documentado** | DESIGN.md 1.4; restam outliers Anão/Elfo (ver H-04) |
| N-04 — “categoria” no loot | **Resolvido** | “Tipo” vs. “raridade”; procedimento em 3 passos; Capa 1.560 PO |
| N-05 — Mago Renegado | **Resolvido** | “Barreira arcana: +3 Def Fís contra o primeiro ataque” |
| N-06 — knockdown sem CD | **Pendente** | Ainda “o alvo testa Corpo ou fica Caído”, sem CD |
| N-07 — Proeza ambígua | **Resolvido** | “Sucesso automático no teste” explícito; DESIGN.md 1.1 confirma |
| N-08 — resistência como dica | **Resolvido** | Seção “Resistência: regra padrão” |
| N-09 — clareza | **Quase todo resolvido** | Ação Adicional, +1d6 no caótico, imunidade, descanso, Cego/Invisível/Petrificado/Envenenado, Elixir Mente |
| P1 — XP da Hidra | **Documentado** | DESIGN.md 1.5 mantém 15/cabeça; ver H-01 para o risco de balanceamento |
| P1 — XP de caídos | **Resolvido** | “Todos os jogadores presentes ganham experiência, inclusive caídos” |
| P1 — nível 15 | **Resolvido** | “290 é o custo para o nível 16; continue +35 a cada dois níveis” |
| P1 — pacing de XP | **Resolvido** | Marcos opcionais + XP por missão (2–5/5–10/10–20) |
| P1 — condições | **Resolvido** | Cego, Invisível, Petrificado, Envenenado, Paralisado atualizados |
| P1 — Sugestão Mente/Espírito | **Resolvido** | Regra geral separa “encantamentos que alteram percepção/vontade” (Mente) de “controle mental direto” (Espírito) |
| P1 — Palavras Cortantes | **Resolvido** | “Reação, 1× por rodada” |
| P1 — Ataque Furtivo | **Resolvido** | “Se errar, 1 de dano” (não 1d3) |
| P1 — Assassino | **Resolvido** | “Se acertar um alvo surpreso, o ataque é crítico” |
| P1 — Marca do Caçador | **Resolvido com ressalva** | Ganhou concentração, mas há contradição com a regra geral (H-02) |
| P1 — Forma Selvagem | **Resolvido** | + metade do nível no ataque, dano e Defesa; exemplos de escala |
| P1 — Pele de Árvore | **Resolvido** | Maior entre 10+Corpo+escudo e 10+Espírito; sem armadura de Corpo |
| P1 — Paz | **Resolvido** | n1 rígida, n2 permite suporte, n3 +2 Defesa após quebrar |
| P1 — Reviver | **Resolvido** | Paladino “mesmo turno ou até 1 rodada”, age imediatamente; Clérigo 1×/combate |
| P1 — Força Bruta | **Resolvido parcialmente** | NP3: 0 no ataque, −1 na Defesa do escudo (combo ainda possível) |
| P1 — Ataque Imprudente | **Resolvido** | NP3: −1 Def e +1d3 de dano |
| P1 — Golpe Esmagador | **Resolvido** | 1× por alvo, −4 por 1 rodada, sem acúmulo |
| P1 — notação de armas | **Resolvido** | “Dano = dados + bônus fixo + atributo”; +3 Mente/Corpo removidos |
| P1 — 1Mm | **Resolvido** | Funda soma Mente; Mísseis Mágicos não somam atributo |
| P1 — slots de itens | **Resolvido** | 1 armadura, 1 escudo/foco, 2 acessórios, 2 armas de 1 mão ou 1 de 2 mãos |
| P1 — regras de apoio | **Resolvido** | Concentração, queda, surpresa, furtividade, voo e orçamento de encontros |

---

## 2. O que ainda precisa de atenção

### H-01 — A Hidra ficou ofensivamente fraca para o nível 6

**Onde:** Hidra (l. 1632–1642); DESIGN.md 1.5; Orçamento de Encontros (l. 1002–1020).

**O que está escrito:** 75 PV, `Def: Fís: 19 / Mág: 19`, `Res: 9`, `Atk: 1d3` por cabeça, 3 cabeças, veneno 1d3/turno, regeneração 10/turno, XP 15/cabeça.

**Problema:** a fórmula de nível 6 (Elite 6–8) sugere `3d6 + 3` de dano (média 13,5). A Hidra com 3 cabeças causa `3d3` (média 6) + veneno 1d3 (média 2) = **~8 por rodada**. Contra um grupo de nível 6 com ~20–25 PV por PC, isso é baixo: a Hidra precisa de 3+ rodadas para ameaçar um personagem, enquanto o grupo a mata em ~2–3 rodadas (4 PCs causando ~9 cada após Res 9 = ~36/rodada; 75 PV + 10 regeneração = ~85 efetivos). O resultado provável é um **saco de pancada** com regeneração, não um encontro “muito difícil”.

**Agravante:** o Orçamento de Encontros conta a Hidra de 3 cabeças como **3 monstros**. Três monstros de nível 6 causariam ~40,5/rodada; a Hidra causa ~8. O orçamento superestima muito a ameaça.

**Recomendação:**

- Aumentar o dano por cabeça para `1d3 + 2` (3d3+6, média 12) ou `1d6` (3d6, média 10,5); ou
- Manter `1d3`, mas contar a Hidra como **1–2 monstros** no orçamento, não 3; ou
- Reduzir o XP de 15/cabeça para 10/cabeça, se ela continuar como está.

**Decisão de design:** se a intenção é uma luta de atrito longa e segura, o DESIGN.md deve dizer isso explicitamente (“a Hidra é um teste de recursos, não de dano”). Hoje ele diz “muito difícil”, o que não se confirma pelos números.

---

### H-02 — *Marca do Caçador* contradiz a regra geral de concentração

**Onde:** Ranger, *Marca do Caçador* (l. 589); Regras de Apoio, Concentração (l. 984).

**O que está escrito:**

> **Marca do Caçador:** “Ação Menor (Concentração). … Termina se você atacar outro alvo ou **sofrer dano**.”
>
> **Concentração:** “Ao sofrer dano, teste **Espírito** (dificuldade 10 + metade do dano); se falhar, perde o efeito.”

**Problema:** a *Marca* termina com **qualquer** dano; a regra geral permite um teste para manter. As duas não podem valer ao mesmo tempo. Se a *Marca* for concentração normal, o “sofrer dano” é redundante/contraditório; se ela termina com qualquer dano, não é a regra geral de concentração.

**Recomendação:** escolha uma:

- **(A) Concentração normal:** “Termina se você atacar outro alvo ou perder a concentração.” O ranger testa Espírito ao sofrer dano.
- **(B) Frágil:** “Termina se você atacar outro alvo ou sofrer qualquer dano.” Nesse caso, diga que não usa a regra geral de concentração.

A opção A é mais consistente com o resto do sistema.

---

### H-03 — Knockdown do Crítico Aprimorado NP3 continua sem CD

**Onde:** Guerreiro, *Crítico Aprimorado* (l. 330); DESIGN.md 1.2.

**O que está escrito:** “o alvo testa Corpo ou fica Caído”.

**Problema:** não há CD. A tabela de resistência existe, mas o poder não a referencia. O mestre precisa improvisar. O DESIGN.md também não define a CD.

**Recomendação:** “O alvo testa Corpo (meta 12 + metade do nível do guerreiro, arredondado para baixo) ou fica Caído.” No nível 5, meta 14; no 15, meta 19. Ou use a tabela de resistência (Padrão = 12 + Espírito do guerreiro).

---

### H-04 — Orçamento racial: Anão acima do budget; Elfo com “head start” que escala

**Onde:** Raças (l. 218–270); DESIGN.md 1.4.

**O que está escrito:** o budget é “+1 atributo + 1 trait médio”. O Anão tem **+1 Corpo + metade de veneno/ácido + Vantagem contra empurrão/derrubada/agarrão** (dois traits). O Elfo tem **+0 atributo + 1 poder ativo** que “pode ser melhorado por NP depois”.

**Problema 1 — Anão:** dois traits é acima do budget declarado. O DESIGN.md lista o Anão na tabela, mas não explica por que ele recebe dois. Ele pode ser a raça mais forte para qualquer build resistente.

**Problema 2 — Elfo:** o DESIGN.md diz que o poder extra é “um head start, não progressão”. Mas o próprio texto diz que ele **pode ser melhorado por NP**. Isso é progressão: o Elfo tem um poder extra permanente e pode investir NPs nele. O rótulo está incorreto.

**Recomendação:**

- **Anão:** fundir os dois traits em um só (“Vigor da Pedra: metade de veneno/ácido **e** Vantagem contra manobras”) ou dar aos outras raças um segundo trait equivalente.
- **Elfo:** escolher uma das opções: (A) o poder extra **não** pode ser melhorado por NP (é só um head start); ou (B) pode ser melhorado, mas então o Elfo é uma raça de progressão e o DESIGN.md deve dizer isso; nesse caso, compare com o +1 atributo + trait das outras raças.
- Medir em playtest: Anão vs. Humano vs. Elfo no nível 1 e no 15, na mesma classe.

---

### H-05 — *Palavras Cortantes* não diz que consome a Reação

**Onde:** Bardo, *Palavras Cortantes* (l. 616); Movimentação e Ação (l. 1020–1028).

**O que está escrito:** “Reação | 0 | 1× por rodada. Insulto mordaz fora do turno…”

**Problema:** a economia de ações diz “1 Reação por rodada”. O poder diz “1× por rodada”, mas não diz que **consome a Reação**. Se não consumir, o Bardo pode usar *Palavras Cortantes* e ainda fazer um Golpe de Oportunidade na mesma rodada.

**Recomendação:** “Reação (consome a Reação da rodada). 1× por rodada.”

---

### H-06 — Veneno da Hidra: duração fixa vs. condição *Envenenado*

**Onde:** Hidra (l. 1641); Condição *Envenenado* (l. 708).

**O que está escrito:**

> Hidra: “testa Corpo (dificuldade 15) ou fica *Envenenado* por **1d3 turnos** (1d3 de dano no início de cada turno).”
>
> *Envenenado*: “Teste de Corpo (dificuldade do veneno; padrão 12) **no fim de cada turno** ou uso de Antídoto/Cura.”

**Problema:** a Hidra define uma duração fixa (1d3 turnos); a condição permite um teste no fim de cada turno para encerrar. O alvo pode se livrar antes? Ou o veneno da Hidra é fixo? As duas leituras são possíveis.

**Recomendação:** escolha uma:

- **Veneno fixo:** “Envenenado por 1d3 turnos; não permite teste adicional.”
- **Veneno com repetição:** “Testa Corpo (dificuldade 15) no fim de cada turno para encerrar.”

A segunda é mais consistente com a condição *Envenenado*.

---

### H-07 — Loot: falta fallback quando o tipo sorteado não tem item na raridade permitida

**Onde:** Loot (l. 1199–1207).

**O que está escrito:** “(1) role 1d6 para o tipo; (2) consulte a raridade máxima; (3) escolha o item de maior raridade daquele tipo dentro do limite (ou role entre os itens elegíveis).”

**Problema:** alguns tipos não têm item em certas raridades. Por exemplo, um monstro de nível 3–4 permite “Incomum 51–150”; o tipo “Consumível” não tem item nessa faixa (as poções são 10–35, Comum). O procedimento não diz o que fazer.

**Recomendação:** “Se não houver item do tipo sorteado na raridade permitida, use o item de maior raridade **abaixo** do limite ou role novamente o tipo.” Uma tabela de 3–5 itens por tipo/raridade também resolve.

---

### H-08 — Condições *Amedrontado*, *Impedido* e *Agarrado* ainda sem CD/regra oposta

**Onde:** Condições (l. 702–709).

**O que está escrito:**

> *Amedrontado*: “1d3 turnos OU Teste de Espírito bem sucedido no fim do turno.”
>
> *Impedido*: “Até se libertar (Teste de Corpo/Mente) ou a magia acabar.”
>
> *Agarrado*: “Até usar uma Ação para vencer um teste de Corpo contra quem agarrou.”

**Problema:** não há CD nem regra de teste oposto. A nova seção de Furtividade usa um teste oposto (Mente vs. Espírito), mas não há uma regra geral de teste oposto. O mestre precisa improvisar.

**Recomendação:** adicionar uma regra geral de **teste oposto**: “Ambos rolam 3d6 + atributo; maior vence; empate = defensor.” Para *Amedrontado*, use a meta de resistência (Padrão = 12 + Espírito da fonte). Para *Impedido*, use 12 + atributo da fonte. Para *Agarrado*, use o teste oposto de Corpo.

---

### H-09 — Voo: falta interação com corpo a corpo e altitude

**Onde:** Regras de Apoio, Voo (l. 998–1000).

**O que está escrito:** “Criaturas voadoras podem atacar e ser atacadas à distância normalmente. Se forem derrubadas, agarradas ou imobilizadas, caem.”

**Problema:** não diz como ataques corpo a corpo alcançam uma criatura voando, nem se há penalidade por altitude. Um Wyvern a 6 m de altura pode ser atacado com espada? A regra só fala de ataques à distância.

**Recomendação:** “Uma criatura voando a até 1,5 m pode ser atacada corpo a corpo; acima disso, apenas à distância ou com salto/alcance. Derrubar/agarrar/imobilizar derruba a criatura (veja Queda).” Uma regra de 2 linhas resolve.

---

### H-10 — “Chefe” não está definido

**Onde:** Controle (l. 664), Loot (l. 1186), Orçamento (l. 1002–1020), DESIGN.md 1.3.

**O que está escrito:** “Chefes têm Vantagem em testes de resistência contra controle”; “Chefes ou Grandes Tesouros”; “Um chefe de nível 10…”. O bestiário usa “Elite (6–8)”, “Supremos (9–10)” e “Lendários (11–15)”, mas não “chefe”.

**Problema:** o mestre não sabe o que conta como “chefe” para aplicar Vantagem, cap de 2 turnos, loot de chefe e XP. Um NPC nomeado de nível 5 é chefe? Um monstro “Elite” é chefe?

**Recomendação:** definir: “Chefe = criatura nomeada, com papel de chefe de arco, ou qualquer criatura que o mestre designe; normalmente é Elite/Supremo/Lendário.” Colocar a definição no DESIGN.md e no capítulo de Inimigos.

---

### H-11 — *Reviver* do Paladino vs. *Reviver* do Clérigo

**Onde:** Paladino (l. 377); Clérigo (l. 505).

**O que está escrito:**

> Paladino: 5 PP, “mesmo turno ou até 1 rodada depois; o aliado age imediatamente”; NP2 cura `1d6 + Espírito` e +2 Defesa; sem 1×/combate.
>
> Clérigo: 5 PP, “1× por combate”; NP2 cura `Espírito + 1d3`; NP3 cura metade dos PV máximos.

**Problema:** o Paladino agora é mais flexível (1 rodada, ação imediata) e pode usar várias vezes se tiver PP; o Clérigo é limitado a 1×/combate. O Paladino tem menos PP, mas o efeito imediato é muito forte. A identidade do Clérigo como “o curador/reviver” fica menos clara.

**Recomendação:** escolha uma:

- Dar ao Clérigo a mesma ação imediata (o aliado age assim que é revivido); ou
- Limitar o Paladino a 1×/combate também; ou
- Aumentar a cura do Clérigo no NP1/NP2 para compensar a limitação.

---

### H-12 — Gnomo com 1d6 PP pode ser o melhor conjurador de nível 1

**Onde:** Gnomo (l. 260); DESIGN.md 1.4.

**O que está escrito:** “+1 Espírito … 1× por combate, pode recuperar **1d6 PP** sem gastar ação.”

**Problema:** no nível 1, um Gnomo Mago tem ~15–17 PP; 1d6 (3,5) é ~22% da reserva. No nível 15, ~27 PP; 1d6 é ~13%. O DESIGN.md diz que é “forte no nível 1 e discreto no nível 15”. É uma escolha intencional, mas o Gnomo pode ofuscar o Elfo (que trocou o +1 atributo por um poder) e o Humano no nível 1.

**Recomendação:** manter, mas medir em playtest; se o Gnomo dominar, reduzir para 1d3+1 ou limitar a 1×/dia.

---

### H-13 — Terminologia: “dificuldade” vs. “meta de resistência”

**Onde:** Cura por Aliado (l. 139), Estancar (l. 1042), Envenenado (l. 708), Hidra (l. 1641); DESIGN.md 1.7.

**O que está escrito:** o DESIGN.md diz que “Meta de resistência” substitui “CD” no manual. Mas o texto ainda usa “dificuldade 12” e “dificuldade 15” em alguns testes de resistência (Hidra, Envenenado) e em testes de perícia (Cura por Aliado, Estancar).

**Problema:** não é um erro grave, mas mistura dois conceitos: “dificuldade” (tabela Fácil/Comum/Difícil/Heroico) e “meta de resistência” (9/12/13/14 + Espírito). Padronize.

**Recomendação:** use “dificuldade” para testes de perícia e “meta de resistência” para saves. Na Hidra e no Envenenado, troque “dificuldade 15/12” por “meta 15/12” (DC fixa) ou “CD 15/12” — não some o Espírito do monstro, a menos que a intenção seja uma resistência escalável.

---

## 3. Análise quantitativa

### 3.1 Resistência e controle: a curva ficou jogável

| Potência | Meta | Resistência normal (atributos iguais) | Resistência de chefe (Vantagem) | Efeito no chefe |
| :--- | :-: | ---: | ---: | ---: |
| Fraca (1 PP) | 9 + Espírito | 74,1% | 89,5% | 10,5% |
| Padrão (2 PP) | 12 + Espírito | 37,5% | 61,7% | 38,3% |
| Forte (3–4 PP) | 13 + Espírito | 25,9% | 48,8% | 51,2% |
| Suprema (5+ PP) | 14 + Espírito | 16,2% | 35,5% | 64,5% |

**Leitura:** a v3.1 tinha 9,3% e 0,5% de resistência para Forte/Suprema; a v3.2 subiu para 25,9%/16,2%, e a Vantagem do chefe eleva para 48,8%/35,5%. O controle supremo ainda é forte (64,5% de efeito), mas não é mais automático. **É uma faixa saudável para um chefe.** Para elites sem Vantagem, o efeito do Suprema ainda é 83,8%; se um elite for um “mini-chefe” solo, dê a ele +2 na resistência ou Vantagem.

### 3.2 Hidra: dano vs. orçamento

Premissas: grupo de 4 PCs de nível 6, ~20–25 PV, ataque `3d6 + 12` vs. Def 19 (acerta ~90,7%), dano ~18 − Res 9 = 9 por acerto.

| Métrica | Hidra 3 cabeças | 3 monstros de nível 6 |
| :--- | ---: | ---: |
| PV efetivo | 75 + 10 regen = ~85 | ~195 |
| Dano por rodada | 3d3 + veneno 1d3 ≈ **8** | ~**40,5** |
| Rodadas para o grupo matar | ~2,6 | ~6+ |
| Rodadas para ameaçar 1 PC | ~3+ | ~1–2 |

**Leitura:** a Hidra é defensivamente elite (75 PV, Def 19, Res 9) e ofensivamente fraca (8/rodada). O orçamento que conta 3 cabeças como 3 monstros superestima a ameaça. Se a intenção é “muito difícil”, o dano por cabeça precisa subir; se a intenção é “atrito”, o XP/orçamento precisa descer.

### 3.3 Orçamento racial

| Raça | Atributo | Traits | Budget |
| :--- | :--- | :--- | :---: |
| Humano | +1 | 1 Vantagem/combate | **Baseline** |
| Anão | +1 | metade veneno/ácido + Vantagem vs. manobras | **Acima** |
| Elfo | +0 | +1 poder (melhorável por NP) | **Exceção** |
| Meio-Orc | +1 | 1×/combate 1 PV | Baseline |
| Pequenino | +1 | rerrola 1×/combate | Baseline |
| Gnomo | +1 | 1d6 PP 1×/combate | Baseline (forte no nível 1) |
| Draconato | +1 | sopro escalável | Baseline |

**Leitura:** o Anão tem dois traits; o Elfo troca o atributo por um poder que escala. O DESIGN.md documenta as exceções, mas não as justifica em termos de poder relativo. O Anão parece o mais forte para builds resistentes; o Elfo, o mais forte para conjuradores. O Humano é o baseline.

### 3.4 Economia: sólida

| Item | Preço | Equivalente |
| :--- | ---: | :--- |
| Loot comum nível 1 | 1–6 PO | grupo |
| Loot comum nível 5 | 25–150 PO | grupo |
| Chefe nível 10 (4 jogadores) | 400–2.400 PO | 100–600 por pessoa |
| Poção de Cura | 10 PO | 4–8 PV |
| Poção de Poder | 15 PO | 4–8 PP |
| Capa de Dysenai | 1.560 PO | Lendário |
| Item lendário | 1.950 PO | 1–5 chefes nível 10 (grupo) |

**Leitura:** a economia está funcional. O único ponto é o fallback do drop (H-07) e a consistência “Dysenai = Lendário” (agora a Capa 1.560 está na faixa Lendário 1.301+). Bom.

### 3.5 Orçamento de encontros

A tabela 1/2/3–4/5+ é uma boa adição. O único outlier é a Hidra: “cada ataque extra conta como um monstro” funciona para um monstro com dano normal, mas não para a Hidra com `1d3` por cabeça. Ajuste a Hidra ou a regra.

---

## 4. Status consolidado dos P0/P1

| Item | Status v3.2 | Observação |
| :--- | :---: | :--- |
| P0-01 críticos | **Design** | 7,41% intencional; documentado |
| P0-02 Guerreiro | **Design** | 25,93% intencional; NP3 sem CD (H-03) |
| P0-03 ações | **Resolvido** | Ação Adicional; 1 Reação; 2 Principais/turno |
| P0-04 resistência | **Resolvido** | 9/12/13/14; chefe com Vantagem |
| P0-05 monstros | **Resolvido** | Mago Renegado, Porca, Hidra atualizados; Hidra fraca (H-01) |
| P0-06 controle | **Resolvido** | Teste inicial + fim de turno; cap 2 |
| P0-07 acúmulo | **Resolvido** | Imunidade, +1d6, +5 defesa |
| P0-08 descanso | **Resolvido** | 2/dia |
| P0-09 economia | **Resolvido** | Tipo/raridade; Capa 1.560; fallback (H-07) |
| P0-10a raças | **Resolvido** | Humano +1; Anão/Elfo outliers (H-04) |
| P0-10b poderes | **Resolvido** | 2 cada; Mago 3 |
| P0-11 morte | **Resolvido** | Cura imediata; Medicina; XP para todos |
| N-01 resistência | **Resolvido** | Chefe 48,8%/35,5% |
| N-02 teste inicial | **Resolvido** | “Ao ser afetado e no fim” |
| N-03 raças | **Resolvido/documentado** | Outliers Anão/Elfo |
| N-04 loot | **Resolvido** | Tipo vs. raridade; Capa 1.560 |
| N-05 Mago Renegado | **Resolvido** | Barreira +3 |
| N-06 knockdown | **Pendente** | Sem CD |
| N-07 Proeza | **Resolvido** | Auto-sucesso explícito |
| N-08 resistência | **Resolvido** | Regra padrão |
| N-09 clareza | **Quase todo** | Terminologia/condições |
| P1 XP Hidra | **Documentado** | 15/cabeça; risco H-01 |
| P1 XP caídos | **Resolvido** | Todos ganham |
| P1 nível 15 | **Resolvido** | 290 = nível 16; +35 além |
| P1 pacing | **Resolvido** | Marcos + XP por missão |
| P1 condições | **Resolvido** | Cego/Invisível/Petrificado/Envenenado |
| P1 Sugestão | **Resolvido** | Mente vs. Espírito separados |
| P1 Palavras Cortantes | **Resolvido** | 1×/rodada; consumo de Reação (H-05) |
| P1 Ataque Furtivo | **Resolvido** | 1 de dano no erro |
| P1 Assassino | **Resolvido** | Crítico só se acertar |
| P1 Marca do Caçador | **Resolvido com ressalva** | Contradição de concentração (H-02) |
| P1 Forma Selvagem | **Resolvido** | Escala com metade do nível |
| P1 Pele de Árvore | **Resolvido** | Maior entre as duas fórmulas |
| P1 Paz | **Resolvido** | n1/n2/n3 |
| P1 Reviver | **Resolvido** | Paladino 1 rodada; balanço H-11 |
| P1 Força Bruta | **Parcial** | Escudo −1; combo ainda possível |
| P1 Ataque Imprudente | **Resolvido** | −1 Def +1d3 |
| P1 Golpe Esmagador | **Resolvido** | 1×/alvo, 1 rodada |
| P1 notação | **Resolvido** | Dados + bônus + atributo |
| P1 1Mm | **Resolvido** | Funda soma Mente; Mísseis não |
| P1 slots | **Resolvido** | 1 armadura, 1 escudo/foco, 2 acessórios |
| P1 regras de apoio | **Resolvido** | Concentração, queda, surpresa, furtividade, voo, orçamento |

---

## 5. Recomendações

### 5.1 Correções rápidas (P1)

1. **Marca do Caçador:** trocar “termina se sofrer dano” por “termina se atacar outro alvo ou perder a concentração” (H-02).
2. **Crítico Aprimorado NP3:** adicionar CD ao knockdown (H-03).
3. **Hidra:** subir o dano por cabeça para `1d3+2` ou `1d6`, ou contar como 1–2 monstros no orçamento (H-01).
4. **Palavras Cortantes:** dizer que consome a Reação (H-05).
5. **Veneno da Hidra:** escolher duração fixa ou teste repetido (H-06).
6. **Loot:** fallback quando o tipo não tem item na raridade (H-07).
7. **Condições:** regra geral de teste oposto para Agarrado/Impedido/Amedrontado (H-08).
8. **Voo:** definir alcance corpo a corpo/altitude (H-09).
9. **“Chefe”:** definir no DESIGN.md e no capítulo de Inimigos (H-10).
10. **Reviver:** alinhar Paladino e Clérigo (H-11).

### 5.2 Ajustes de balanceamento (P2)

- **Anão:** fundir os dois traits ou dar um segundo trait às outras raças (H-04).
- **Elfo:** decidir se o poder extra pode ser melhorado por NP; se sim, o DESIGN.md deve chamá-lo de progressão, não “head start” (H-04).
- **Gnomo:** medir 1d6 PP no nível 1; se dominar, reduzir para 1d3+1 ou 1×/dia (H-12).
- **Força Bruta:** se o combo arma de duas mãos + escudo ainda dominar, exigir a outra mão livre ou remover o bônus de escudo no NP3.
- **Hidra XP:** se ela continuar com 1d3 por cabeça, considerar 10 XP/cabeça em vez de 15.

### 5.3 Playtest atualizado

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Controle supremo | 10 | Mago Espírito 15 vs. chefe Espírito 18 | turnos controlado, resistências | chefe perde ≤2 turnos; resiste ~35% |
| Controle em elite | 6 | Mago Espírito 12 vs. 2 elites Espírito 12 | turnos controlados | elites não ficam fora a luta inteira; ≥25% de resistência |
| Hidra | 6 | 4 PCs vs. Hidra 3 cabeças | rodadas, dano recebido, XP | 4–6 rodadas; ≥1 PC em risco; XP condiz com a ameaça |
| Hidra sem fogo/ácido | 6 | 4 PCs sem Fogo/Ácido | rodadas, regeneração | luta longa, mas não infinita; fuga é opção |
| Tanque | 5/10 | Guerreiro Placas+Escudo vs. 4 monstros | dano por golpe | tanque recebe ≥10% do PV por golpe |
| Crítico do guerreiro | 5 | Guerreiro com Crítico Aprimorado | auto-acertos/combate | ≤1 auto-acerto por combate (ou documentar 2) |
| Raças | 1/15 | Humano vs. Anão vs. Elfo, mesma classe | atributo, traits, sobrevivência | diferença ≤1 ponto de atributo ou trait equivalente |
| Economia | 5 | 4 PCs, 3 encontros | PO, itens comprados | 1 poção/armadura média a cada 2–3 encontros |
| Morte | 5 | PC caído em melee | golpes até morrer | 2–3 golpes ou 1 execução |
| Furtividade | 1/5 | Ladino vs. guarda | teste oposto | regra clara; vantagem/desvantagem aplicada |

---

## 6. Conclusão

A **v3.2** é um salto de qualidade. Ela resolve os P0 residuais, fecha as lacunas de resistência/controle, separa tipo de raridade no loot, adiciona regras de apoio e — mais importante — cria o `DESIGN.md`, que transforma escolhas intencionais em decisões documentadas. O jogo agora tem uma base coerente o suficiente para ser jogado “como escrito” na maior parte do tempo.

O que ainda merece atenção:

1. **Hidra:** o dano de `1d3` por cabeça está abaixo da fórmula de nível 6; o orçamento a conta como 3 monstros. É o principal desequilíbrio restante.
2. **Marca do Caçador:** contradição direta com a regra de concentração.
3. **Anão/Elfo:** o orçamento racial está documentado, mas os dois são outliers; o Anão tem dois traits e o Elfo tem um poder que escala.
4. **P2s de acabamento:** knockdown sem CD, Reação de *Palavras Cortantes*, veneno da Hidra, fallback do loot, condições sem CD, voo, definição de “chefe” e a balança *Reviver*.

Nenhum desses pontos é um bloqueio de mesa. A v3.2 está pronta para playtest; as correções acima são a próxima camada de polimento.

**Próximo passo sugerido:** preparar uma errata v3.3 com os 10 itens da seção 5.1 e os 4 ajustes de balanceamento da seção 5.2, mantendo o `DESIGN.md` como fonte da verdade para o que é intencional. Como minhas permissões de escrita estão em `ask`, não altero o documento sem sua confirmação explícita.

---

*Fim do relatório.*
