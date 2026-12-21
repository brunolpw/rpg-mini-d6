# Relatório de QA — Mini-d6 v3.5 (reanálise)

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.5* (commit `9b1c030`)  
> **Documento de design:** `docs/DESIGN.md` — decisões intencionais da v3.5  
> **Data:** 02/12/2026  
> **Tipo:** reanálise após errata v3.5  
> **Escopo:** verificar se os achados da v3.4 foram corrigidos, se o DESIGN.md continua coerente e quais riscos de balanceamento restam.  
> **Método:** diff `354ad14..HEAD`, leitura das seções alteradas, recálculo das distribuições e comparação com o relatório da v3.4.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura.

---

## Sumário executivo

1. **A v3.5 endereça quase todos os achados da v3.4.** Hidra passou a `1d6 + 3` por cabeça e veneno meta 20; “Ajudar” agora só funciona em aliados a 0 PV ainda vivos; *Reviver* virou Ação Menor; dano misto, visão/escuridão, perícias e doenças foram adicionados. O resíduo é “Ajudar” ainda ser gratuito/ilimitado para 0 PV.
2. **A Hidra ficou razoável na média, mas ainda é extrema sem armadura.** Com armadura +4 a +6, ela causa ~6–7,5/rodada; sem armadura, ~19,5/rodada. O DESIGN.md reconhece o extremo. O veneno meta 20 é justo: Corpo 10 resiste 62,5%; Corpo 15, 98,1%.
3. **“Ajudar” continua gratuito e ilimitado para 0 PV.** A clarificação dá ao *Reviver* o nicho de “trazer mortos de volta”, mas 0 PV ainda é um contratempo de uma Ação Principal. Se a intenção é tom heroico, está ok; se é alta letalidade, falta um teste ou limite.
4. ***Reviver* como Ação Menor é forte.** O Paladino/Clérigo pode reviver um morto e ainda usar a Ação Principal no mesmo turno. O limite é 5 PP + 1×/combate; monitore.
5. **Visão e Escuridão adicionam uma nova camada racial.** Anão/Meio-Orc têm escuro 6 m; Elfo/Pequenino/Gnomo/Draconato veem penumbra como claro; Humano é normal. O DESIGN.md diz que a Versatilidade é o contrapeso. Monitore em campanhas de masmorra.
6. **A tabela de perícias é útil, mas “Resistência” colide com “teste de resistência”.** Renomear para “Vigor” ou “Constituição” evita confusão.
7. **Doenças como veneno é uma solução leve e consistente.** Só falta dizer se o Antídoto também remove doenças.
8. **Dano misto ficou claro:** defesa do tipo predominante; 50/50, o alvo escolhe.
9. **O DESIGN.md continua coerente com as regras.** A única tensão é “Ajudar” vs. *Reviver* em 0 PV; o resto está documentado.
10. **Nenhum ponto é bloqueio de mesa.** A v3.5 está pronta para playtest; os ajustes restantes são de calibragem e clareza.

---

## 1. O que a v3.5 resolveu

| Achado da v3.4 | Status na v3.5 | Evidência |
| :--- | :---: | :--- |
| H-01 — Hidra swingada | **Resolvido na média** | `Atk: 1d6 + 3` por cabeça; DESIGN.md reconhece o extremo sem armadura |
| H-02 — veneno meta 24 | **Resolvido** | Meta 20; Corpo 10 resiste 62,5%; Corpo 15, 98,1% |
| H-03 — Ajudar trivializa morte | **Parcial** | Só funciona em 0 PV vivo; mortos exigem *Reviver*. Ainda é grátis/ilimitado para 0 PV |
| H-04 — Ajudar vs. *Reviver* | **Resolvido** | *Reviver* é o único que traz mortos; virou Ação Menor |
| H-05 — Hidra XP/orçamento | **Parcial** | XP 15/cabeça mantido; orçamento ainda é aproximação |
| Dano misto | **Resolvido** | Defesa do tipo predominante; 50/50, o alvo escolhe |
| Visão e Escuridão | **Novo** | Claro/penumbra/escuro + visão racial |
| Perícias | **Novo** | Tabela de 12 perícias de referência |
| Doenças | **Novo** | Tratadas como veneno |
| *Reviver* | **Resolvido** | Ação Menor para Paladino e Clérigo; 1×/combate |
| Ajudar (clarificação) | **Resolvido** | “Não funciona em quem já morreu” |
| Hidra (veneno) | **Resolvido** | Meta 20, teste inicial e no fim de cada turno |
| Hidra (dano) | **Resolvido na média** | `1d6 + 3` por cabeça; ~6–7,5/rodada com armadura +4 a +6 |

---

## 2. O que ainda precisa de atenção

### H-01 — A Hidra ainda é extrema sem armadura

**Onde:** Hidra (l. 1691–1699); DESIGN.md 1.5.

**O que está escrito:** 75 PV, `Def: Fís: 19 / Mág: 19`, `Res: 9`, `Atk: 1d6 + 3` por cabeça, 3 cabeças, veneno meta 20, regeneração 10/turno, XP 15/cabeça.

**Números:**

| Alvo | Resistência | Dano por cabeça (1d6+3, média 6,5) | Dano final por cabeça | 3 cabeças/rodada |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 0 | 6,5 | 6,5 | **19,5** + veneno |
| Couro Trabalhado | 2 | 6,5 | 4,5 | 13,5 + veneno |
| Cota de Malha | 6 | 6,5 | **2** (mínimo 1/3) | **6** + veneno |
| Placas | 8 | 6,5 | **2** | **6** + veneno |

**Leitura:** a média com armadura +4 a +6 é ~6–7,5/rodada, como o DESIGN.md diz. Sem armadura, 19,5/rodada ainda pode derrubar um PC de nível 6 com ~20 PV em uma rodada. O DESIGN.md reconhece que esse é o extremo; não é um bug, mas é um aviso importante para o mestre.

**Recomendação:** manter `1d6+3` e o aviso; se quiser reduzir o extremo, use `1d6+2` (média 5,5; sem armadura, 16,5) ou dê aos PCs sem armadura uma forma de cobertura/escudo. O importante é que o DESIGN.md deixe claro: “a Hidra é letal contra grupos sem armadura; use com cautela”.

---

### H-02 — “Ajudar” continua gratuito e ilimitado para 0 PV

**Onde:** Movimentação e Ação (l. 1094–1098); DESIGN.md 1.8.

**O que está escrito:** “Ação Principal, contato: escolha um aliado adjacente a 0 PV e ainda não morto. Ele volta com **1 PV**, não precisa mais fazer o teste de morte e **não age nesta rodada**; na próxima, age com metade do deslocamento. É automático: não exige teste e não tem limite de uso. **Não funciona em personagens que já morreram; para isso, use *Reviver*.**”

**Problema:** a clarificação dá ao *Reviver* o nicho de “trazer mortos”, mas 0 PV ainda é um contratempo de uma Ação Principal. Qualquer aliado adjacente pode gastar uma ação e reviver um personagem a 0 PV, sem teste e sem recurso. Em um combate 4×4, o grupo pode revezar essa ação e manter todos de pé, desde que os inimigos não executem. O mini-jogo de morte (3 sucessos/3 falhas) só importa se nenhum aliado puder gastar uma ação.

**Comparação:**

| Método | Custo | Limite | Alvo | Resultado |
| :--- | :--- | :--- | :--- | :--- |
| **Ajudar** | 1 Ação Principal | Nenhum | 0 PV vivo | 1 PV; não age na rodada; metade do deslocamento na próxima |
| ***Reviver*** | 5 PP + 1 Ação Menor | 1×/combate | morto ou 0 PV | age imediatamente; PV do poder |
| **Cura** | Poção/magia | Recurso | 0 PV ou ferido | PV da cura; age imediatamente |

**Recomendação:** escolha uma:

- **Teste de Medicina (Mente, dificuldade 12)** para “Ajudar”; falha = o aliado continua a 0 PV e o helper perde a ação; ou
- **Limite de 1×/combate por aliado**; ou
- Manter como está, mas declarar no DESIGN.md que a morte é “um contratempo heroico, não uma falha permanente” e ajustar as expectativas da mesa.

Se a intenção é um jogo heroico e leve, a terceira opção é defensável; se a intenção é alta letalidade, a primeira ou a segunda é melhor.

---

### H-03 — *Reviver* como Ação Menor é forte

**Onde:** Paladino (l. 377); Clérigo (l. 509); DESIGN.md 1.8.

**O que está escrito:** “Ação Menor. … O aliado age imediatamente. 1× por combate.”

**Problema:** o Paladino/Clérigo pode reviver um morto e ainda usar a Ação Principal no mesmo turno (curar, atacar, conjurar). Com 5 PP e 1×/combate, o custo é significativo, mas o efeito é muito eficiente. Em um combate contra chefe, o Clérigo pode reviver o tanque e ainda curar no mesmo turno.

**Recomendação:** manter, mas monitorar. Se o *Reviver* dominar, volte para Ação Principal ou aumente o custo para 6 PP. O DESIGN.md já documenta “Ação Menor”; é uma escolha de design, não um bug.

---

### H-04 — Visão e Escuridão: nova camada racial

**Onde:** Regras de Apoio (l. 1029–1046); DESIGN.md 1.8.

**O que está escrito:** claro/penumbra/escuro; Anão/Meio-Orc com escuro 6 m; Elfo/Pequenino/Gnomo/Draconato veem penumbra como claro; Humano normal.

**Problema:** a visão é uma nova trait racial que não está nas descrições das raças. Um jogador que lê só o capítulo de Raças pode não saber que o Anão tem escuro 6 m. Além disso, o Humano é o único sem visão especial; em campanhas de masmorra, isso pode torná-lo mais fraco. O DESIGN.md diz que a Versatilidade é o contrapeso, mas o contrapeso é subjetivo.

**Recomendação:** adicionar uma linha na descrição de cada raça (“Visão: escuro 6 m” etc.) ou uma nota no início do capítulo de Raças apontando para a tabela. Monitorar o Humano em campanhas de masmorra; se ficar fraco, dar a ele visão na penumbra como claro (sem darkvision).

---

### H-05 — Perícias: “Resistência” colide com “teste de resistência”

**Onde:** Perícias (l. 794–812); Terminologia (l. 869).

**O que está escrito:** a tabela lista “Resistência | Corpo | veneno, fadiga, sopro”. A seção de combate diz “**Resistência Física** nas armaduras é redução de dano; **teste de resistência** é a rolagem de atributo.”

**Problema:** “Resistência” é usada para três coisas: a perícia, o teste de resistência e a redução de dano (“Resistência Física” das armaduras). Isso é confuso.

**Recomendação:** renomear a perícia para **“Vigor”** ou **“Constituição”**; manter “teste de resistência” para a rolagem e “redução de dano” para armadura. A tabela fica mais clara.

---

### H-06 — Hidra: XP e orçamento ainda são aproximações

**Onde:** Hidra (l. 1691); Orçamento de Encontros (l. 1029–1046); DESIGN.md 1.5.

**O que está escrito:** XP 15/cabeça; 3 cabeças = 45 XP; orçamento conta 3 cabeças como 3 monstros.

**Problema:** com `1d6+3`, a Hidra causa 19,5/rodada sem armadura (perto de 3 monstros) ou 6/rodada com Cota (muito abaixo). O XP de 45 é justo no primeiro caso e generoso no segundo. O orçamento “3 cabeças = 3 monstros” é uma aproximação razoável para o dano, mas não para a defesa (75 PV + regeneração) nem para a variância.

**Recomendação:** manter o XP 15/cabeça se a Hidra for “encontro de alto risco”; se ela for “glass cannon” contra grupos sem armadura, considerar 10/cabeça. No orçamento, diga “3 cabeças = 3 monstros **ou** 2 monstros + 1 elite, dependendo da armadura do grupo”.

---

### H-07 — Doenças: falta dizer se o Antídoto remove

**Onde:** Doenças (l. 726); item Antídoto (l. 1870+).

**O que está escrito:** “Doenças: trate como veneno — teste de Corpo, efeito/dano definido pela doença, antídoto ou cura remove.”
O item Antídoto diz: “Remove ‘Envenenado’.”

**Problema:** a regra de doenças diz “antídoto ou cura remove”, mas o item Antídoto só fala de “Envenenado”. Um jogador pode achar que o Antídoto não serve para doenças.

**Recomendação:** no item Antídoto, escrever “Remove ‘Envenenado’ ou uma doença tratada como veneno”. Uma linha resolve.

---

## 3. Análise quantitativa

### 3.1 Hidra vs. armadura (1d6+3 por cabeça)

Premissas: grupo de 4 PCs de nível 6, ~20–25 PV, ataque `3d6 + 12` vs. Def 19 (~90,7%), dano ~18 − Res 9 = 9 por acerto; Hidra 75 PV + 10 regeneração = ~85 efetivos.

| Alvo | Dano direto das cabeças/rodada | Dano do grupo/rodada | Rodadas para matar a Hidra | Dano total recebido |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 19,5 | 32,6 | ~2,6 | ~51 |
| Couro (+2) | 13,5 | 32,6 | ~2,6 | ~35 |
| Cota (+6) | 6 | 32,6 | ~2,6 | ~16 |
| Placas (+8) | 6 | 32,6 | ~2,6 | ~16 |

*Valores de dano direto; o veneno (1d3/turno, meta 20) é condicional e pode aumentar o total.*

**Leitura:** a média com armadura +4 a +6 é ~6–7,5/rodada; o extremo sem armadura é ~19,5/rodada. A Hidra é um encontro de alto risco contra grupos leves e moderado contra grupos blindados. O DESIGN.md reconhece o extremo; o aviso é essencial.

### 3.2 Veneno da Hidra (meta 20)

| Corpo do alvo | Chance de resistir | Chance de ficar Envenenado |
| ---: | ---: | ---: |
| 5 | 9,3% | 90,7% |
| 10 | 62,5% | 37,5% |
| 15 | 98,1% | 1,9% |

**Leitura:** meta 20 é justa. Contra Corpo 10, o veneno pega 37,5% das vezes; contra Corpo 15, quase nunca. A condição *Envenenado* é forte, mas não inevitável. Bom.

### 3.3 Ajudar vs. *Reviver*

| Método | Custo | Limite | Alvo | Ação do aliado | PV |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Ajudar | 1 Ação Principal | Nenhum | 0 PV vivo | Não age na rodada; próxima com metade do deslocamento | 1 |
| *Reviver* | 5 PP + 1 Ação Menor | 1×/combate | morto ou 0 PV | Age imediatamente | 1 (ou mais) |
| Cura | Poção/magia | Recurso | 0 PV ou ferido | Age imediatamente | PV da cura |

**Leitura:** o *Reviver* agora tem nicho claro (mortos e ação imediata), mas “Ajudar” ainda é o método mais eficiente em recursos para 0 PV. Se a intenção é que 0 PV seja um risco, “Ajudar” precisa de teste ou limite; se a intenção é tom heroico, está ok.

### 3.4 Visão e raças

| Raça | Visão | Impacto |
| :--- | :--- | :--- |
| Humano | Normal | Nenhum bônus de visão; Versatilidade é o contrapeso |
| Anão | Escuro 6 m | Forte em masmorras |
| Elfo | Penumbra como claro | Bom em exteriores/penumbra |
| Meio-Orc | Escuro 6 m | Forte em masmorras |
| Pequenino | Penumbra como claro | Bom em exteriores/penumbra |
| Gnomo | Penumbra como claro | Bom em exteriores/penumbra |
| Draconato | Penumbra como claro | Bom em exteriores/penumbra |

**Leitura:** a visão é uma nova trait racial que pode favorecer Anão/Meio-Orc em masmorras e Elfos/Pequeninos/Gnomos/Draconatos em penumbra. O Humano fica sem bônus de visão; a Versatilidade (+1 atributo + 1 Vantagem/combate) é o contrapeso. Monitore em campanhas de masmorra.

---

## 4. Status consolidado

| Item | Status v3.5 | Observação |
| :--- | :---: | :--- |
| Críticos 7,41% | **Design** | Documentado no DESIGN.md 1.1 |
| Guerreiro 25,93% | **Design** | Documentado no DESIGN.md 1.2 |
| Resistência 9/12/13/14 | **Resolvido** | Chefe com Vantagem; 48,8%/35,5% |
| Controle testa ao ser afetado | **Resolvido** | Todas as fontes |
| Ação Adicional | **Resolvido** | Sem “Ação Bônus” |
| Descanso 2/dia | **Resolvido** | — |
| Economia/loot | **Resolvido** | Tipo vs. raridade; fallback; Capa 1.560 |
| Morte | **Resolvido** | Cura imediata; Medicina; XP para todos |
| Raças | **Resolvido** | Anão/Gnomo documentados; visão nova |
| Poderes iniciais | **Resolvido** | 2 cada; Mago 3 |
| *Marca do Caçador* | **Resolvido** | Concentração padrão |
| *Palavras Cortantes* | **Resolvido** | Consome Reação |
| Testes opostos | **Resolvido** | Regra geral; *Amedrontado* é meta |
| Voo | **Resolvido** | 1,5 m para corpo a corpo |
| “Chefe” | **Resolvido** | Definição no capítulo de Inimigos |
| *Reviver* | **Resolvido** | Ação Menor; 1×/combate |
| Gnomo | **Resolvido** | 1d6+2 no nível 15 |
| Knockdown | **Resolvido** | Teste oposto |
| *Sangrando* | **Resolvido** | Dificuldade 12 |
| Hidra | **Resolvido na média** | 1d6+3; meta 20; extremo sem armadura |
| Ajudar | **Parcial** | Grátis/ilimitado para 0 PV; mortos exigem *Reviver* |
| Visão/Escuridão | **Novo** | Camada racial; Humano sem bônus |
| Perícias | **Novo** | “Resistência” colide com “teste de resistência” |
| Doenças | **Novo** | Tratadas como veneno; Antídoto não explícito |

---

## 5. Recomendações

### 5.1 Correções P1

1. **Ajudar:** exigir teste de Medicina (Mente 12) ou limitar a 1×/combate por aliado (H-02).
2. **Hidra:** manter `1d6+3`, mas reforçar o aviso de “letal sem armadura” no DESIGN.md e no capítulo de Inimigos; se quiser reduzir o extremo, `1d6+2` (H-01/H-06).
3. **Reviver:** monitorar a Ação Menor; se dominar, voltar para Ação Principal ou 6 PP (H-03).

### 5.2 Correções P2

4. **Visão:** adicionar a visão nas descrições das raças ou uma nota no capítulo de Raças (H-04).
5. **Perícias:** renomear “Resistência” para “Vigor” ou “Constituição” (H-05).
6. **Doenças:** no Antídoto, incluir “ou uma doença tratada como veneno” (H-07).
7. **Hidra XP:** manter 15/cabeça se for “alto risco”; considerar 10/cabeça se for “glass cannon” (H-06).

### 5.3 Playtest atualizado

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Hidra vs. armadura | 6 | 4 PCs com Cota/Placas vs. Hidra 3 cabeças | dano recebido, rodadas | luta não é trivial; ≥1 PC em risco |
| Hidra sem armadura | 6 | 4 PCs sem armadura vs. Hidra 3 cabeças | dano recebido, mortes | luta letal, mas não TPK automático |
| Veneno da Hidra | 6 | PC com Corpo 10 vs. Hidra | duração do veneno | ≤3 turnos; não a luta inteira |
| Ajudar spam | 5 | 4 PCs vs. 4 monstros | revives por combate | ≤2 “Ajudar” por combate; morte ainda é risco |
| Reviver Ação Menor | 5/10 | Clérigo/Paladino vs. chefe | usos por combate, ações restantes | 1×/combate; não domina a luta |
| Visão | 1/5 | Grupo em masmorra escura | penalidades, tochas | regras aplicadas; Humano não é inviável |
| Perícias | 1/5 | Testes variados | uso da tabela | “Resistência” não confunde com save |
| Doenças | 5 | Doença + Antídoto | remoção | Antídoto remove doença tratada como veneno |

---

## 6. Conclusão

A **v3.5** fecha os achados da v3.4 e mantém o `DESIGN.md` coerente. A Hidra agora tem uma média razoável (`1d6+3` por cabeça, veneno meta 20), mas continua extrema sem armadura; o DESIGN.md reconhece isso. “Ajudar” ganhou a distinção “só 0 PV vivo; mortos exigem *Reviver*”, o que dá nicho ao *Reviver* e reduz a tensão entre os dois. *Reviver* como Ação Menor é forte, mas limitado a 5 PP + 1×/combate.

Restam **dois pontos de calibragem** (Ajudar gratuito/ilimitado para 0 PV; Hidra extrema sem armadura) e **quatro ajustes de clareza** (visão nas raças, “Resistência” vs. “teste de resistência”, Antídoto vs. doenças, XP/orçamento da Hidra).

Nenhum é bloqueio de mesa. A v3.5 está pronta para playtest; os ajustes acima são a próxima camada de polimento.

**Próximo passo sugerido:** preparar uma errata v3.6 com os 3 itens P1 da seção 5.1 e os 4 P2 da 5.2, mantendo o `DESIGN.md` como fonte da verdade. Como minhas permissões de escrita estão em `ask`, não altero o documento sem sua confirmação explícita.

---

*Fim do relatório.*
