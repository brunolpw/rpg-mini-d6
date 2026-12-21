# Relatório de QA — Mini-d6 v3.4 (reanálise)

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.4* (commits `7eff77c..354ad14`)  
> **Documento de design:** `docs/DESIGN.md` — decisões intencionais da v3.4  
> **Data:** 02/12/2026  
> **Tipo:** reanálise após errata v3.4  
> **Escopo:** verificar se os achados da v3.3 foram corrigidos, se o DESIGN.md continua coerente e quais riscos de balanceamento restam.  
> **Método:** diff `3c26704..HEAD`, leitura das seções alteradas, recálculo das distribuições e comparação com o relatório da v3.3.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura.

---

## Sumário executivo

1. **A v3.4 fecha quase todos os achados da v3.3.** *Reviver* voltou a 1×/combate; Gnomo foi capado em `1d6+2`; knockdown virou teste oposto; *Sangrando* ganhou dificuldade 12; “Testes Opostos e Resistências” foi renomeado; PP 0, *Grimório Vivo*, *Escudo Arcano*, *Líder da Matilha*, *Mestre das Feras*, *Intervenção Divina*, *Golpe de Sorte*, áreas em raio, terminologia de dano/redução e itens mágicos foram ajustados.
2. **O maior risco novo é a Hidra.** O dano subiu para `2d6` por cabeça e o veneno para **meta 24**. Contra um grupo sem armadura, 3 cabeças causam **~21/rodada** — o suficiente para derrubar um PC de nível 6 com ~20 PV em uma rodada. Contra Cota de Malha (+6), cada cabeça cai para **2** e o total fica em **~6/rodada**. O encontro é extremamente sensível à armadura.
3. **O veneno da Hidra é quase inevitável.** Meta 24: um PC com Corpo 10 resiste apenas **16,2%** das vezes; com Corpo 15, **74,1%**. A condição *Envenenado* impõe desvantagem em ataques/testes e 1d3/turno. O DESIGN.md diz que é intencional (“quase impossível resistir sem imunidade natural”), mas o efeito é severo.
4. **A nova ação “Ajudar um aliado caído” é gratuita e ilimitada.** Ação Principal, contato, automática: o aliado volta com 1 PV, não age na rodada e age na seguinte com metade do deslocamento. Isso pode tornar a morte um contratempo de uma ação e ofuscar o *Reviver* (5 PP, 1×/combate).
5. **O Gnomo ficou razoável.** `1d6+1` nos níveis 6–9 e `1d6+2` nos 10–15: no nível 15, ~5,5 PP, ~18% de uma reserva de ~30 PP. É forte, mas não absurdo.
6. **O knockdown do Guerreiro ficou justo.** Teste oposto de Corpo: ~50% contra alvos de Corpo igual, melhor contra alvos mais fracos. É um controle tático de verdade.
7. **O Anão foi declarado intencional.** O DESIGN.md diz que ele é “especializado em manobras” e que o valor depende da campanha. Não é mais uma pendência de balanceamento; é uma escolha de design.
8. **O DESIGN.md continua sendo a melhor ferramenta de QA do projeto.** As decisões finais (Ajudar, armas mágicas, Intervenção Divina, Golpe de Sorte, iniciativa de grupo, dano massivo) estão documentadas.
9. **A única tensão interna é “Ajudar” vs. *Reviver*.** O primeiro é grátis e ilimitado; o segundo custa 5 PP e 1×/combate, mas o aliado age imediatamente. Na prática, “Ajudar” pode tornar o *Reviver* redundante fora de emergências.
10. **Nenhum ponto é bloqueio de mesa.** A v3.4 está pronta para playtest; os ajustes restantes são de calibragem (Hidra) e de consequência de design (Ajudar).

---

## 1. O que a v3.4 resolveu

| Achado da v3.3 | Status na v3.4 | Evidência |
| :--- | :---: | :--- |
| H-01 — Hidra fraca vs. armadura | **Parcial/overcorrigida** | `Atk: 2d6` por cabeça; veneno meta 24. Ainda muito sensível à armadura (ver H-01) |
| H-02 — *Reviver* sem limite | **Resolvido** | Paladino e Clérigo com “1× por combate” |
| H-03 — Gnomo escala demais | **Resolvido** | `1d6+1` nos níveis 6–9; `1d6+2` nos 10–15 |
| H-04 — knockdown com CD fácil | **Resolvido** | Teste oposto de Corpo contra o guerreiro |
| H-05 — *Amedrontado* como “teste oposto” | **Resolvido** | Seção renomeada para “Testes Opostos e Resistências”; *Amedrontado* usa meta 12 + Espírito da fonte |
| H-06 — Anão possivelmente fraco | **Resolvido como design** | DESIGN.md: “especializado em manobras; o valor depende da campanha” |
| H-07 — *Sangrando* sem CD | **Resolvido** | “Teste de Medicina (Mente, dificuldade 12) — veja Estancar” |
| PP 0 | **Resolvido** | Poderes de custo 0 continuam utilizáveis com 0 PP |
| *Grimório Vivo* | **Resolvido** | Magias de nível ≤ NP; não pode usar no mesmo turno em que aprende |
| *Escudo Arcano* | **Resolvido** | “Enquanto não usar armadura física nem escudo”; se usar escudo, perde o benefício |
| *Líder da Matilha* / *Mestre das Feras* | **Resolvido** | Comandar custa 1 Ação Menor; o aliado age no seu turno |
| *Intervenção Divina* | **Resolvido** | 1× por sessão; o mestre decide efeito, custo e consequências |
| *Golpe de Sorte* | **Resolvido** | Só em testes próprios; não funciona em falha crítica |
| Áreas circulares | **Resolvido** | “Raio” no lugar de “circunferência” |
| Terminologia de dano | **Resolvido** | “Dano físico” e “redução de dano”; “Resistência Física” vs. “teste de resistência” |
| Itens mágicos | **Resolvido** | Identificação (Espírito, dificuldade 12 + nível); armas mágicas superam resistências a dano não mágico e ferem incorpóreos |
| Aquisição de poderes | **Resolvido** | Novo poder começa no nível 1; melhorar custa 1 NP por nível, máximo 3 |
| Descanso interrompido | **Resolvido** | Se interrompido por ataque, o grupo é surpreendido |
| Acessórios | **Resolvido** | 2 acessórios; bônus de mesmo nome não acumulam |
| Anão +1 Corpo | **Resolvido** | “O +1 já está incluído no PV/Defesa; não some duas vezes” |

---

## 2. O que ainda precisa de atenção

### H-01 — A Hidra foi de fraca para muito swingada

**Onde:** Hidra (l. 1654–1662); DESIGN.md 1.5; Orçamento de Encontros.

**O que está escrito:** 75 PV, `Def: Fís: 19 / Mág: 19`, `Res: 9`, `Atk: 2d6` por cabeça, 3 cabeças, veneno 1d3/turno com meta 24, regeneração 10/turno, XP 15/cabeça.

**Problema:** `2d6` por cabeça é um salto grande em relação ao `1d6` da v3.3. O resultado depende demais da armadura do grupo:

| Alvo | Resistência | Dano por cabeça (2d6, média 7) | Dano final por cabeça | 3 cabeças/rodada |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 0 | 7 | 7 | **21** + veneno |
| Couro Trabalhado | 2 | 7 | 5 | 15 + veneno |
| Cota de Malha | 6 | 7 | **2** (mínimo 1/3) | **6** + veneno |
| Placas | 8 | 7 | **2** | **6** + veneno |

Contra um grupo sem armadura, 3 cabeças causam ~21/rodada; um PC de nível 6 com ~20 PV pode cair em uma rodada. Contra Cota/Placas, a Hidra causa ~6/rodada. O encontro é um “glass cannon” com variância extrema: pode ser letal contra grupos leves e um saco de pancada contra grupos blindados.

**Agravante:** o Orçamento de Encontros conta a Hidra de 3 cabeças como **3 monstros**. Três monstros de nível 6 causam ~40,5/rodada; a Hidra causa 21 (sem armadura) ou 6 (com Cota). O orçamento ainda não representa bem a ameaça.

**Recomendação:**

- Um meio-termo: `1d6 + 3` por cabeça (média 6,5; contra Cota +6, final 2; sem armadura, 19,5); ou
- `2d6` por cabeça, mas contar a Hidra como **2 monstros** no orçamento; ou
- Manter `2d6` e reduzir o XP para 10/cabeça, se ela for um “glass cannon”;
- Considerar um aviso no DESIGN.md: “a Hidra é letal contra grupos sem armadura; use com cautela”.

---

### H-02 — Veneno da Hidra com meta 24 é quase inevitável

**Onde:** Hidra (l. 1660); Condição *Envenenado* (l. 708); DESIGN.md 1.5.

**O que está escrito:** “testa Corpo (meta 24) ou fica *Envenenado*; no fim de cada turno, testa Corpo (meta 24) novamente para encerrar.”

**Problema:** a meta 24 é muito alta para a escala de 3d6 + atributo. Um PC de nível 6 com Corpo 10 tem **16,2%** de sucesso; com Corpo 15, **74,1%**. O DESIGN.md diz que é “quase impossível resistir sem imunidade natural” — é intencional, mas o efeito é severo: *Envenenado* impõe desvantagem em ataques e testes de habilidade, além de 1d3/turno. Contra um grupo de Corpo médio, o veneno dura a luta inteira.

**Recomendação:** baixar a meta para **18–20** (Corpo 10: 37,5%–62,5% de sucesso) ou encurtar a duração para 1d3 turnos sem repetição. Se a intenção é “veneno terrível”, mantenha 24, mas avise no DESIGN.md que a Hidra é um encontro de alto risco e que antídotos/imunidades são essenciais.

---

### H-03 — “Ajudar um aliado caído” é gratuito, automático e ilimitado

**Onde:** Movimentação e Ação (l. 1057–1060); DESIGN.md 1.8.

**O que está escrito:** “Ação Principal, contato: escolha um aliado adjacente a 0 PV e ainda não morto. Ele volta com **1 PV**, não precisa mais fazer o teste de morte e **não age nesta rodada**; na próxima, age com metade do deslocamento. É automático: não exige teste e não tem limite de uso.”

**Problema:** a morte fica muito barata. Qualquer aliado adjacente pode gastar uma Ação Principal para reviver um personagem a 0 PV, sem teste e sem recurso. Em um combate 4×4, o grupo pode revezar essa ação e manter todos de pé indefinidamente, desde que os inimigos não executem os caídos. Isso pode tornar o combate de atrito sem sentido e ofuscar o *Reviver* (5 PP, 1×/combate).

**Comparação:**

| Método | Custo | Limite | Resultado |
| :--- | :--- | :--- | :--- |
| **Ajudar** | 1 Ação Principal | Nenhum | 1 PV; não age na rodada; metade do deslocamento na próxima |
| ***Reviver*** | 5 PP | 1×/combate | 1 PV (ou mais); age imediatamente |
| **Cura** | Poção/magia | Recurso | PV da cura; age imediatamente |

**Recomendação:** escolha uma:

- **Teste de Medicina (Mente, dificuldade 12)** para “Ajudar”; falha = o aliado continua a 0 PV e o helper perde a ação; ou
- **Limite de 1×/combate por aliado**; ou
- **Custo de 1 PP/ação menor**; ou
- Manter como está, mas declarar no DESIGN.md que a morte é “um contratempo heroico, não uma falha permanente” e ajustar as expectativas da mesa.

Se a intenção é um jogo heroico e leve, a opção 4 é defensável; se a intenção é alta letalidade, a opção 1 ou 2 é melhor.

---

### H-04 — Ajudar vs. *Reviver*: o *Reviver* pode ficar redundante

**Onde:** Ajudar (l. 1057–1060); Paladino/Clérigo *Reviver* (l. 377/509).

**Problema:** “Ajudar” é grátis e ilimitado; *Reviver* custa 5 PP e 1×/combate. A única vantagem do *Reviver* é o aliado agir imediatamente e voltar com mais PV. Na prática, o grupo pode usar “Ajudar” na maioria dos casos e guardar o *Reviver* para emergências. Isso esvazia um poder de 5 PP e uma identidade de classe.

**Recomendação:** dar ao *Reviver* uma vantagem clara que “Ajudar” não tem: por exemplo, o aliado age imediatamente **e** fica imune a dano por 1 rodada, ou volta com metade dos PV máximos no NP3, ou o *Reviver* não consome a Ação Principal (é Ação Menor). Assim, o custo de 5 PP se justifica.

---

### H-05 — Hidra: XP e orçamento ainda não batem

**Onde:** Hidra (l. 1654); Orçamento de Encontros (l. 1002–1020); DESIGN.md 1.5.

**O que está escrito:** XP 15/cabeça; 3 cabeças = 45 XP; orçamento conta 3 cabeças como 3 monstros.

**Problema:** com `2d6` por cabeça, a Hidra causa 21/rodada sem armadura (perto de 3 monstros) ou 6/rodada com Cota (muito abaixo). O XP de 45 é justo no primeiro caso e generoso no segundo. O orçamento “3 cabeças = 3 monstros” é uma aproximação razoável para o dano, mas não para a defesa (75 PV + regeneração) nem para a variância.

**Recomendação:** manter o XP 15/cabeça se a Hidra for tratada como “encontro de alto risco”; se ela for um “glass cannon” contra grupos sem armadura, considerar 10/cabeça. No orçamento, diga “3 cabeças = 3 monstros **ou** 2 monstros + 1 elite, dependendo da armadura do grupo”.

---

### H-06 — Anão: decisão de design, não pendência

**Onde:** Anão (l. 223–227); DESIGN.md 1.4.

**O que está escrito:** “Anão: especializado em manobras; o valor depende da campanha. Não é uma pendência de balanceamento.”

**Comentário:** o DESIGN.md declarou a intenção. O Anão tem +1 Corpo e Vantagem contra empurrão/derrubada/agarrão; é situacional, mas dentro do budget. Não é um bug; é uma escolha. Se a campanha não usa manobras, o Anão fica fraco — o mestre pode avisar ou dar um pequeno trait alternativo. Não é necessário mudar as regras.

---

### H-07 — Gnomo: a escala ficou razoável

**Onde:** Gnomo (l. 261); DESIGN.md 1.4.

**O que está escrito:** `1d6` nos níveis 1–5; `1d6+1` nos 6–9; `1d6+2` nos 10–15.

**Comentário:** no nível 15, ~5,5 PP, ~18% de uma reserva de ~30 PP. É uma recuperação significativa, mas não absurda. O DESIGN.md está coerente. Não é mais uma pendência.

---

## 3. Análise quantitativa

### 3.1 Hidra vs. armadura (2d6 por cabeça)

Premissas: grupo de 4 PCs de nível 6, ~20–25 PV, ataque `3d6 + 12` vs. Def 19 (~90,7%), dano ~18 − Res 9 = 9 por acerto; Hidra 75 PV + 10 regeneração = ~85 efetivos.

| Alvo | Dano direto das cabeças/rodada | Dano do grupo/rodada | Rodadas para matar a Hidra | Dano total recebido |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 21 | 32,6 | ~2,6 | ~55 |
| Couro (+2) | 15 | 32,6 | ~2,6 | ~39 |
| Cota (+6) | 6 | 32,6 | ~2,6 | ~16 |
| Placas (+8) | 6 | 32,6 | ~2,6 | ~16 |

*Valores de dano direto; o veneno (1d3/turno, meta 24) é condicional e pode aumentar o total.*

**Leitura:** a Hidra é letal contra grupos sem armadura (pode derrubar um PC por rodada) e moderada contra grupos blindados. O encontro é muito sensível à composição; isso não é necessariamente ruim, mas precisa de aviso no DESIGN.md e de um orçamento que considere a armadura.

### 3.2 Veneno da Hidra (meta 24)

| Corpo do alvo | Chance de resistir | Chance de ficar Envenenado |
| ---: | ---: | ---: |
| 5 | 0,5% | 99,5% |
| 10 | 16,2% | 83,8% |
| 15 | 74,1% | 25,9% |

**Leitura:** contra Corpo 10 (comum no nível 6), o veneno pega 83,8% das vezes. Com repetição no fim de cada turno, a duração esperada é longa; o alvo sofre desvantagem em ataques/testes e 1d3/turno. É um efeito muito forte para uma criatura de nível 6. Considere meta 18–20.

### 3.3 Ajudar vs. *Reviver*

| Método | Custo | Limite | Ação do aliado | PV |
| :--- | :--- | :--- | :--- | :--- |
| Ajudar | 1 Ação Principal | Nenhum | Não age na rodada; próxima com metade do deslocamento | 1 |
| *Reviver* | 5 PP | 1×/combate | Age imediatamente | 1 (ou mais) |
| Cura | Poção/magia | Recurso | Age imediatamente | PV da cura |

**Leitura:** “Ajudar” é o método mais eficiente em recursos; *Reviver* só se justifica quando o aliado precisa agir imediatamente. O custo de 5 PP e o limite de 1×/combate podem deixar o *Reviver* pouco atrativo. Dê a ele uma vantagem extra (imunidade por 1 rodada, Ação Menor, etc.) ou limite “Ajudar”.

### 3.4 Gnomo: recuperação de PP

| Nível | Recuperação | PP aprox. | % |
| :---: | :--- | ---: | ---: |
| 1–5 | 1d6 = 3,5 | 15–20 | ~20% |
| 6–9 | 1d6+1 = 4,5 | ~22 | ~20% |
| 10–15 | 1d6+2 = 5,5 | ~30 | ~18% |

**Leitura:** a recuperação fica estável em ~18–20% do pool. É forte, mas razoável para um trait racial de 1×/combate. Bom.

### 3.5 Knockdown do Guerreiro (teste oposto)

Com Corpo igual, a chance de derrubar é ~50%; com Corpo do guerreiro 2 pontos acima, sobe para ~62,5%; 2 abaixo, cai para ~37,5%. É um controle tático real, sem ser automático. Bom.

---

## 4. Status consolidado

| Item | Status v3.4 | Observação |
| :--- | :---: | :--- |
| Críticos 7,41% | **Design** | Documentado no DESIGN.md 1.1 |
| Guerreiro 25,93% | **Design** | Documentado no DESIGN.md 1.2 |
| Resistência 9/12/13/14 | **Resolvido** | Chefe com Vantagem; 48,8%/35,5% |
| Controle testa ao ser afetado | **Resolvido** | Todas as fontes |
| Ação Adicional | **Resolvido** | Sem “Ação Bônus” |
| Descanso 2/dia | **Resolvido** | — |
| Economia/loot | **Resolvido** | Tipo vs. raridade; fallback; Capa 1.560 |
| Morte | **Resolvido** | Cura imediata; Medicina; XP para todos |
| Raças | **Resolvido** | Anão declarado intencional; Gnomo capado |
| Poderes iniciais | **Resolvido** | 2 cada; Mago 3 |
| *Marca do Caçador* | **Resolvido** | Concentração padrão |
| *Palavras Cortantes* | **Resolvido** | Consome Reação |
| Testes opostos | **Resolvido** | Regra geral; *Amedrontado* é meta |
| Voo | **Resolvido** | 1,5 m para corpo a corpo |
| “Chefe” | **Resolvido** | Definição no capítulo de Inimigos |
| *Reviver* | **Resolvido** | 1×/combate para ambos |
| Gnomo | **Resolvido** | 1d6+2 no nível 15 |
| Knockdown | **Resolvido** | Teste oposto |
| *Sangrando* | **Resolvido** | Dificuldade 12 |
| Hidra | **Parcial** | 2d6; veneno meta 24; variância por armadura (H-01/H-02/H-05) |
| Ajudar um aliado caído | **Novo** | Gratuito, automático, ilimitado; pode trivializar a morte (H-03/H-04) |

---

## 5. Recomendações

### 5.1 Correções P1

1. **Hidra:** testar `1d6 + 3` por cabeça ou `2d6` com orçamento de 2 monstros; baixar o veneno para meta 18–20 (H-01/H-02/H-05).
2. **Ajudar:** exigir teste de Medicina (Mente 12) ou limitar a 1×/combate por aliado (H-03).
3. **Ajudar vs. Reviver:** dar ao *Reviver* uma vantagem que “Ajudar” não tem (imunidade por 1 rodada, Ação Menor, ou PV máximo no NP3) (H-04).

### 5.2 Correções P2

4. **DESIGN.md:** adicionar um aviso de que a Hidra é letal contra grupos sem armadura e que o veneno meta 24 é severo; considerar uma variante “Hidra para grupos blindados”.
5. **Hidra XP:** manter 15/cabeça se ela for “alto risco”; considerar 10/cabeça se for “glass cannon”.
6. **Ajudar:** documentar explicitamente que a morte é “um contratempo heroico” se a opção 4 for mantida.

### 5.3 Playtest atualizado

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Hidra vs. armadura | 6 | 4 PCs com Cota/Placas vs. Hidra 3 cabeças | dano recebido, rodadas | luta não é trivial; ≥1 PC em risco |
| Hidra sem armadura | 6 | 4 PCs sem armadura vs. Hidra 3 cabeças | dano recebido, mortes | luta letal, mas não TPK automático |
| Veneno da Hidra | 6 | PC com Corpo 10 vs. Hidra | duração do veneno | ≤3 turnos; não a luta inteira |
| Ajudar spam | 5 | 4 PCs vs. 4 monstros | revives por combate | ≤2 “Ajudar” por combate; morte ainda é risco |
| Ajudar vs. Reviver | 5 | Clérigo/Paladino + 3 PCs | uso de cada método | ambos têm nicho; *Reviver* não é redundante |
| Gnomo nível 15 | 15 | Gnomo Mago vs. 3 combates | PP recuperado | ~18% do pool, não mais |
| Knockdown | 5/15 | Guerreiro vs. alvo Corpo 10 | knockdowns por combate | ~1 a cada 2 combates (tático) |
| Anão | 1/15 | Anão vs. Humano/Gnomo | sobrevivência/opções | diferença ≤1 trait equivalente (ou aviso de campanha) |

---

## 6. Conclusão

A **v3.4** fecha quase todos os achados da v3.3 e mantém o `DESIGN.md` coerente. *Reviver*, Gnomo, knockdown, *Sangrando*, PP 0, *Grimório Vivo*, *Escudo Arcano*, aliados, *Intervenção Divina*, *Golpe de Sorte*, áreas, terminologia e itens mágicos estão resolvidos ou declarados como design.

Restam **dois riscos principais**:

1. **Hidra:** `2d6` por cabeça + veneno meta 24 é muito swingado. Contra grupos sem armadura, pode ser letal demais; contra grupos blindados, pode ser um saco de pancada. O veneno é quase inevitável (83,8% de falha para Corpo 10). O XP/orçamento ainda não representam bem a ameaça.
2. **Ajudar um aliado caído:** gratuito, automático e ilimitado. Pode tornar a morte um contratempo de uma ação e ofuscar o *Reviver*. É uma escolha de design defensável para um jogo heroico, mas precisa de limite ou de uma vantagem clara para o *Reviver*.

Nenhum é bloqueio de mesa. A v3.4 está pronta para playtest; os ajustes acima são a próxima camada de calibragem.

**Próximo passo sugerido:** preparar uma errata v3.5 com os 3 itens P1 da seção 5.1 e os 3 P2 da 5.2, mantendo o `DESIGN.md` como fonte da verdade. Como minhas permissões de escrita estão em `ask`, não altero o documento sem sua confirmação explícita.

---

*Fim do relatório.*
