# Relatório de QA — Mini-d6 v3.6 (reanálise)

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.6* (commit `da15f67`)  
> **Documento de design:** `docs/DESIGN.md` — decisões intencionais da v3.6  
> **Data:** 02/12/2026  
> **Tipo:** reanálise após errata v3.6  
> **Escopo:** verificar se os achados da v3.5 foram corrigidos, se o DESIGN.md continua coerente e se restou algum risco relevante.  
> **Método:** diff `9b1c030..HEAD`, leitura das seções alteradas e comparação com o relatório da v3.5.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura.

---

## Sumário executivo

1. **A v3.6 é uma passada de clareza e documentação, não de redesign.** Ela fecha os achados da v3.5: visão nas descrições das raças, “Resistência” renomeada para **Vigor**, aviso de letalidade da Hidra, orçamento da Hidra como decisão do mestre e Antídoto cobrindo doenças.
2. **O DESIGN.md agora documenta explicitamente as escolhas que pareciam bugs:** “Ajudar” automático para 0 PV é “contratempo heroico”; Humano sem visão especial é contrapeso da Versatilidade; a Hidra mantém 15 XP/cabeça e o orçamento de encontro fica a cargo do mestre.
3. **Não há mais P0/P1 de regra.** Os pontos restantes são **escolhas de design** (Ajudar heroico, Hidra extrema sem armadura, *Reviver* Ação Menor) ou **clareza menor** (Vigor vs. teste de resistência, orçamento da Hidra).
4. **A Hidra continua swingada, mas agora com aviso visível.** Com armadura +4 a +6, causa ~6–7,5/rodada; sem armadura, ~19,5/rodada. O DESIGN.md e o bloco da criatura dizem isso explicitamente.
5. **“Ajudar” continua gratuito e ilimitado para 0 PV.** O DESIGN.md assume o tom heroico (“0 PV é contratempo, não falha permanente”). Se a mesa quiser alta letalidade, o ajuste é opcional, não uma correção.
6. **“Vigor” resolve a colisão com “teste de resistência”.** A perícia de Corpo agora se chama Vigor; a rolagem de resistência continua “teste de resistência”. Ainda vale uma frase dizendo quando usar cada uma.
7. **Visão racial está nas descrições das raças.** O Humano é “normal”; o DESIGN.md diz que a Versatilidade é o contrapeso. A tabela de apoio e as raças estão consistentes.
8. **Antídoto agora remove doenças tratadas como veneno.** A regra de doenças e o item estão alinhados.
9. **O orçamento da Hidra virou decisão do mestre.** A orientação (“3 cabeças = 3; 5 = 5; contra Cota/Placas, uma categoria abaixo”) é clara o suficiente para uma mesa leve.
10. **Nenhum ponto é bloqueio de mesa.** A v3.6 está pronta para playtest; o que resta é calibragem opcional e uma ou duas frases de clareza.

---

## 1. O que a v3.6 resolveu

| Achado da v3.5 | Status na v3.6 | Evidência |
| :--- | :---: | :--- |
| H-01 — Hidra extrema sem armadura | **Documentado** | “Aviso: a Hidra é letal contra grupos sem armadura; use com cautela” no bloco e no DESIGN.md |
| H-02 — Ajudar gratuito/ilimitado | **Design** | DESIGN.md: “0 PV é um contratempo heroico, não uma falha permanente; Ajudar é a rede de segurança” |
| H-03 — *Reviver* Ação Menor | **Design** | Mantido; 5 PP + 1×/combate documentados |
| H-04 — Visão fora das raças | **Resolvido** | Cada raça agora tem uma linha “Visão: …” |
| H-05 — “Resistência” vs. “teste de resistência” | **Resolvido** | Perícia renomeada para **Vigor** |
| H-06 — Hidra XP/orçamento | **Documentado** | Orçamento “o mestre decide” com orientação (3=3; 5=5; Cota/Placas uma abaixo) |
| H-07 — Antídoto vs. doenças | **Resolvido** | “Remove ‘Envenenado’ ou uma doença tratada como veneno” |
| Humano sem visão | **Design** | DESIGN.md: “A Versatilidade é o contrapeso” |
| Ajudar automático | **Design** | DESIGN.md: “Tom heroico; 0 PV é contratempo, não morte permanente” |
| Hidra 15 XP/cabeça | **Design** | DESIGN.md: “Cada cabeça aumenta o desafio; o orçamento fica a cargo do mestre” |

---

## 2. O que ainda merece atenção

### H-01 — Hidra: o aviso está visível, mas o extremo continua

**Onde:** Hidra (l. 1708–1710); DESIGN.md 1.5; Orçamento (l. 1078–1080).

**O que está escrito:** `Atk: 1d6 + 3` por cabeça; veneno meta 20; “Aviso: a Hidra é letal contra grupos sem armadura; use com cautela. Contra grupos com Cota/Placas, ela é um encontro de atrito.”

**Comentário:** o aviso resolve o problema de comunicação. Os números continuam os mesmos da v3.5:

| Alvo | Resistência | Dano por cabeça (1d6+3, média 6,5) | 3 cabeças/rodada |
| :--- | ---: | ---: | ---: |
| Sem armadura | 0 | 6,5 | **19,5** + veneno |
| Couro | 2 | 4,5 | 13,5 + veneno |
| Cota | 6 | **2** (mínimo 1/3) | **6** + veneno |
| Placas | 8 | **2** | **6** + veneno |

**Recomendação:** manter como está. O DESIGN.md já reconhece o extremo. Se quiser uma variante mais estável, use `1d6+2` (média 5,5; sem armadura, 16,5) ou dê aos PCs sem armadura uma forma de cobertura/escudo. Não é uma correção obrigatória.

---

### H-02 — Ajudar: design heroico, não bug

**Onde:** Movimentação e Ação (l. 1094–1098); DESIGN.md 1.8.

**O que está escrito:** “Ação Principal, contato, automático; o aliado a 0 PV (ainda vivo) volta com 1 PV, não age na rodada e age na seguinte com metade do deslocamento. Sem limite de uso. Não funciona em quem já morreu; para isso, use *Reviver*. 0 PV é um **contratempo heroico**, não uma falha permanente; Ajudar é a rede de segurança.”

**Comentário:** o DESIGN.md assumiu a escolha. Não é mais uma pendência de balanceamento; é um pilar de tom. A consequência é que o mini-jogo de morte (3 sucessos/3 falhas) só importa se nenhum aliado puder gastar uma Ação Principal. Para campanhas de alta letalidade, isso é um descompasso.

**Recomendação opcional:** oferecer uma variante no DESIGN.md:

> **Alta letalidade (opcional):** “Ajudar” exige um teste de Medicina (Mente, dificuldade 12); se falhar, o aliado continua a 0 PV e o helper perde a ação. Use junto com Dano Massivo.

Isso preserva a regra padrão heroica e dá uma opção para mesas que querem mais risco.

---

### H-03 — *Reviver* como Ação Menor

**Onde:** Paladino (l. 377); Clérigo (l. 509); DESIGN.md 1.8.

**O que está escrito:** “Ação Menor. … O aliado age imediatamente. 1× por combate.”

**Comentário:** o Paladino/Clérigo pode reviver um morto e ainda usar a Ação Principal no mesmo turno. O limite é 5 PP + 1×/combate. É forte, mas documentado. Monitore em playtest; se dominar, volte para Ação Principal ou 6 PP.

**Recomendação:** nenhuma mudança agora; apenas medir.

**H-04 (Visão) e H-07 (Antídoto) estão resolvidos** e não precisam de seção própria; ver a tabela da seção 1.

---

### H-05 — Perícias: “Vigor” ainda se sobrepõe ao teste de resistência

**Onde:** Perícias (l. 812–830).

**O que está escrito:** “Vigor | Corpo | veneno, fadiga, sopro”; a seção de combate ainda usa “teste de resistência” para veneno/sopro.

**Comentário:** a renomeação resolve a colisão de nome, mas a sobreposição funcional continua: “Vigor” e “teste de resistência” cobrem os mesmos tipos de situação (veneno, fadiga, sopro). A diferença é que o teste de resistência é uma rolagem de atributo contra uma meta, enquanto a perícia é uma referência de contexto. A mesa pode usar as duas para a mesma coisa.

**Recomendação:** uma frase no DESIGN.md: “Use **teste de resistência** quando o efeito tem uma meta (veneno, magia, sopro); use **Vigor** para esforço físico prolongado (correr, escalar, nadar, suportar fadiga) quando não houver uma meta de efeito.” Isso separa os usos.

---

### H-06 — Hidra: orçamento “o mestre decide” é flexível, mas perde precisão

**Onde:** Orçamento de Encontros (l. 1078–1080); DESIGN.md 1.5.

**O que está escrito:** “A Hidra é um caso à parte: como a dificuldade cresce com o número de cabeças, o mestre decide o orçamento conforme as cabeças e a armadura do grupo (3 cabeças costumam valer 3; 5, 5; contra Cota/Placas, conte uma categoria abaixo).”

**Comentário:** a orientação é clara e suficiente para uma mesa leve. O custo é que o orçamento deixa de ser uma regra objetiva e vira julgamento do mestre. Para um sistema “plug-and-play”, isso é aceitável, mas vale um exemplo numérico no DESIGN.md (por exemplo, “grupo de nível 6 com Cota: 3 cabeças = médio; sem armadura: 3 cabeças = difícil”).

**Recomendação:** adicionar um exemplo de 2 linhas. Não é bloqueio.

---

## 3. Análise quantitativa

### 3.1 Hidra vs. armadura (inalterado)

Premissas: grupo de 4 PCs de nível 6, ~20–25 PV, ataque `3d6 + 12` vs. Def 19 (~90,7%), dano ~18 − Res 9 = 9 por acerto; Hidra 75 PV + 10 regeneração = ~85 efetivos.

| Alvo | Dano direto das cabeças/rodada | Dano do grupo/rodada | Rodadas para matar a Hidra | Dano total recebido |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 19,5 | 32,6 | ~2,6 | ~51 |
| Couro (+2) | 13,5 | 32,6 | ~2,6 | ~35 |
| Cota (+6) | 6 | 32,6 | ~2,6 | ~16 |
| Placas (+8) | 6 | 32,6 | ~2,6 | ~16 |

*Valores de dano direto; o veneno (1d3/turno, meta 20) é condicional.*

**Leitura:** a média com armadura +4 a +6 é ~6–7,5/rodada; o extremo sem armadura é ~19,5/rodada. O aviso da v3.6 cobre o caso. A Hidra é um encontro de alto risco contra grupos leves e de atrito contra grupos blindados.

### 3.2 Veneno da Hidra (meta 20, inalterado)

| Corpo do alvo | Chance de resistir | Chance de ficar Envenenado |
| ---: | ---: | ---: |
| 5 | 9,3% | 90,7% |
| 10 | 62,5% | 37,5% |
| 15 | 98,1% | 1,9% |

**Leitura:** meta 20 é justa. O veneno é forte contra Corpo baixo e quase inofensivo contra Corpo alto. Bom.

### 3.3 Ajudar vs. *Reviver* (inalterado)

| Método | Custo | Limite | Alvo | Ação do aliado | PV |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Ajudar | 1 Ação Principal | Nenhum | 0 PV vivo | Não age na rodada; próxima com metade do deslocamento | 1 |
| *Reviver* | 5 PP + 1 Ação Menor | 1×/combate | morto ou 0 PV | Age imediatamente | 1 (ou mais) |
| Cura | Poção/magia | Recurso | 0 PV ou ferido | Age imediatamente | PV da cura |

**Leitura:** o *Reviver* tem nicho claro (mortos e ação imediata); “Ajudar” é a rede de segurança para 0 PV. O DESIGN.md assumiu o tom heroico. Para alta letalidade, use a variante opcional (teste de Medicina).

---

## 4. Status consolidado

| Item | Status v3.6 | Observação |
| :--- | :---: | :--- |
| Críticos 7,41% | **Design** | Documentado no DESIGN.md 1.1 |
| Guerreiro 25,93% | **Design** | Documentado no DESIGN.md 1.2 |
| Resistência 9/12/13/14 | **Resolvido** | Chefe com Vantagem; 48,8%/35,5% |
| Controle testa ao ser afetado | **Resolvido** | Todas as fontes |
| Ação Adicional | **Resolvido** | Sem “Ação Bônus” |
| Descanso 2/dia | **Resolvido** | — |
| Economia/loot | **Resolvido** | Tipo vs. raridade; fallback; Capa 1.560 |
| Morte | **Resolvido** | Cura imediata; Medicina; XP para todos |
| Raças | **Resolvido** | Visão nas descrições; Anão/Gnomo documentados |
| Poderes iniciais | **Resolvido** | 2 cada; Mago 3 |
| *Marca do Caçador* | **Resolvido** | Concentração padrão |
| *Palavras Cortantes* | **Resolvido** | Consome Reação |
| Testes opostos | **Resolvido** | Regra geral; *Amedrontado* é meta |
| Voo | **Resolvido** | 1,5 m para corpo a corpo |
| “Chefe” | **Resolvido** | Definição no capítulo de Inimigos |
| *Reviver* | **Design** | Ação Menor; 1×/combate; monitorar |
| Gnomo | **Resolvido** | 1d6+2 no nível 15 |
| Knockdown | **Resolvido** | Teste oposto |
| *Sangrando* | **Resolvido** | Dificuldade 12 |
| Hidra | **Design** | 1d6+3; meta 20; aviso visível; orçamento do mestre |
| Ajudar | **Design** | Heroico; 0 PV é contratempo; variante opcional |
| Visão/Escuridão | **Resolvido** | Raças com linha “Visão” |
| Perícias | **Resolvido** | “Vigor” no lugar de “Resistência” |
| Doenças | **Resolvido** | Antídoto cobre doenças tratadas como veneno |

---

## 5. Recomendações

### 5.1 Opcionais (P2)

1. **Ajudar:** oferecer a variante “alta letalidade” (teste de Medicina, Mente 12) no DESIGN.md (H-02).
2. **Perícias:** uma frase separando **Vigor** (esforço físico) de **teste de resistência** (efeito com meta) (H-05).
3. **Hidra:** um exemplo numérico de orçamento no DESIGN.md (“grupo de nível 6 com Cota: 3 cabeças = médio; sem armadura: difícil”) (H-06).
4. **Hidra:** se quiser reduzir o extremo, `1d6+2` por cabeça; caso contrário, manter o aviso (H-01).

### 5.2 Playtest atualizado

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Hidra vs. armadura | 6 | 4 PCs com Cota/Placas vs. Hidra 3 cabeças | dano recebido, rodadas | luta de atrito; ≥1 PC em risco |
| Hidra sem armadura | 6 | 4 PCs sem armadura vs. Hidra 3 cabeças | dano recebido, mortes | luta letal; aviso aplicado |
| Veneno da Hidra | 6 | PC com Corpo 10 vs. Hidra | duração do veneno | ≤3 turnos; não a luta inteira |
| Ajudar spam | 5 | 4 PCs vs. 4 monstros | revives por combate | ≤2 “Ajudar” por combate; morte ainda é risco |
| Ajudar alta letalidade | 5 | Variante com teste de Medicina | falhas, mortes | teste aplicado; morte é risco real |
| Reviver Ação Menor | 5/10 | Clérigo/Paladino vs. chefe | usos por combate, ações restantes | 1×/combate; não domina a luta |
| Visão | 1/5 | Grupo em masmorra escura | penalidades, tochas | regras aplicadas; Humano não é inviável |
| Perícias | 1/5 | Testes variados | uso da tabela | Vigor vs. teste de resistência claro |

---

## 6. Conclusão

A **v3.6** é uma passada de clareza e documentação. Ela fecha os achados da v3.5: visão nas raças, “Vigor”, aviso da Hidra, orçamento da Hidra como decisão do mestre e Antídoto cobrindo doenças. O `DESIGN.md` agora documenta explicitamente as escolhas que antes pareciam bugs: “Ajudar” heroico, Humano sem visão especial, Hidra com 15 XP/cabeça.

Não há mais **P0/P1 de regra**. O que resta são **escolhas de design** (Ajudar heroico, Hidra extrema, *Reviver* Ação Menor) e **clareza menor** (Vigor vs. teste de resistência, exemplo de orçamento da Hidra). Nenhum é bloqueio de mesa.

A v3.6 está pronta para playtest. Se a mesa quiser alta letalidade, a variante opcional de “Ajudar” (teste de Medicina) e o Dano Massivo já cobrem o caso.

**Próximo passo sugerido:** nenhuma errata obrigatória. Se quiser, preparo uma variante opcional de “Ajudar” e um exemplo numérico de orçamento da Hidra para o DESIGN.md — mas só altero o documento com sua confirmação explícita.

---

*Fim do relatório.*
