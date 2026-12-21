# Relatório de QA — Mini-d6 v3.3 (reanálise)

> **Documento analisado:** `docs/mini-d6.md` — *Mini-d6 RPG v3.3* (commit `3c26704`)  
> **Documento de design:** `docs/DESIGN.md` — decisões intencionais da v3.3  
> **Data:** 01/12/2026  
> **Tipo:** reanálise após errata v3.3  
> **Escopo:** verificar se os achados da v3.2 foram corrigidos, se o DESIGN.md continua coerente e quais riscos de balanceamento restam.  
> **Método:** diff `3639343..HEAD`, leitura das seções alteradas, recálculo das distribuições e comparação com o relatório da v3.2.  
> **Alterações aplicadas:** nenhuma. Este relatório é somente leitura.

---

## Sumário executivo

1. **A v3.3 fecha quase todos os achados da v3.2.** *Marca do Caçador*, Anão, *Palavras Cortantes*, testes opostos, voo, definição de “chefe”, fallback de loot e veneno da Hidra foram corrigidos. Gnomo, *Reviver*, knockdown e o dano da Hidra receberam correção, mas ainda precisam de ajuste fino (H-01 a H-04).
2. **O DESIGN.md continua coerente com as regras.** A única imprecisão é tratar *Amedrontado* como “teste oposto” quando ele usa uma meta fixa (12 + Espírito da fonte).
3. **O maior risco restante é a Hidra.** O dano subiu para `1d6` por cabeça, mas contra um PC com Cota de Malha (+6 de Resistência) cada cabeça causa **1** de dano (mínimo 1/3); 3 cabeças = **3/rodada**. O orçamento conta a Hidra de 3 cabeças como **3 monstros**, o que não se sustenta.
4. **O *Reviver* ficou sem limite.** Paladino e Clérigo agora têm o mesmo acesso (“mesmo turno ou até 1 rodada, age imediatamente”), mas **não há mais 1×/combate**. No nível 15, um Clérigo com ~30 PP pode reviver **~6 vezes**; um Paladino, **~5**. A morte fica barata.
5. **O Gnomo escalou bem demais.** `1d6 + 1d3` no nível 5, `+2d3` no 10 e `+3d3` no 15. No nível 15, isso é **~9,5 PP** por combate, ~31% de uma reserva de ~30 PP — não é “discreto”.
6. **O knockdown do Crítico Aprimorado está matematicamente fraco.** Meta `12 + metade do nível`: no nível 5 (meta 14), um alvo com Corpo 10 resiste **98,1%** das vezes; o knockdown só aparece em ~1,9% dos críticos (~0,5% dos ataques). No nível 15, o mesmo padrão.
7. **O Anão ficou dentro do orçamento, mas pode ter ficado fraco.** Perdeu a resistência a veneno/ácido; mantém +1 Corpo e Vantagem contra manobras. É situacional; monitore.
8. **A condição *Sangrando* ainda não tem CD.** O “Estancar” usa Mente 12; a condição só diz “teste de Medicina (Mente)”. Padronize.
9. **O controle/resistência segue saudável.** Forte 13 / Suprema 14, com Vantagem de chefe: 48,8%/35,5% de resistência. O controle supremo ainda é forte (64,5% de efeito), mas não é automático.
10. **Nenhum ponto restante é bloqueio de mesa.** A v3.3 está pronta para playtest; os ajustes são de balanceamento e clareza.

---

## 1. O que a v3.3 resolveu

| Achado da v3.2 | Status na v3.3 | Evidência |
| :--- | :---: | :--- |
| H-01 — Hidra fraca | **Parcial** | `Atk: 1d6` por cabeça; veneno com meta 15 e teste repetido. Ainda é reduzida a 1 por armadura (ver H-01) |
| H-02 — *Marca do Caçador* | **Resolvido** | “Termina se atacar outro alvo ou perder a concentração”; segue a regra geral |
| H-03 — knockdown sem CD | **Resolvido** | “Meta 12 + metade do nível do guerreiro”; a CD existe, mas é fácil demais de resistir (H-04) |
| H-04 — Anão/Elfo | **Resolvido** | Anão perdeu a resistência a veneno/ácido; Elfo agora é “poder permanente, melhorável por NP” |
| H-05 — *Palavras Cortantes* | **Resolvido** | “Consome a Reação da rodada. 1× por rodada.” |
| H-06 — veneno da Hidra | **Resolvido** | “Testa Corpo (meta 15) no fim de cada turno para encerrar” |
| H-07 — fallback de loot | **Resolvido** | “Se não houver item do tipo sorteado na raridade, use o de maior raridade abaixo do limite ou role novamente” |
| H-08 — condições sem CD | **Resolvido** | Testes opostos para Agarrado/Impedido; Amedrontado com meta 12 + Espírito da fonte |
| H-09 — voo vs. corpo a corpo | **Resolvido** | “A até 1,5 m, podem ser atacadas corpo a corpo; acima, só à distância/salto/alcance” |
| H-10 — “chefe” indefinido | **Resolvido** | Definição no capítulo de Inimigos e no DESIGN.md 1.3 |
| H-11 — *Reviver* Paladino vs. Clérigo | **Resolvido com ressalva** | Mesmo acesso e ação imediata; mas sem 1×/combate (H-02) |
| H-12 — Gnomo 1d6 PP | **Resolvido com ressalva** | Escala +1d3 nos níveis 5/10/15; pode ter exagerado (H-03) |
| H-13 — terminologia | **Resolvido** | “Meta” substitui “dificuldade” nos saves; “dificuldade” fica para perícias |

---

## 2. O que ainda precisa de atenção

### H-01 — A Hidra continua fraca contra armadura

**Onde:** Hidra (l. 1646–1654); DESIGN.md 1.5; Orçamento de Encontros (l. 1002–1020).

**O que está escrito:** 75 PV, `Def: Fís: 19 / Mág: 19`, `Res: 9`, `Atk: 1d6` por cabeça, 3 cabeças, veneno 1d3/turno com meta 15 e teste repetido, regeneração 10/turno, XP 15/cabeça.

**Problema:** `1d6` por cabeça é melhor que o `1d3` da v3.2, mas ainda é baixo contra PCs com armadura. Com a regra de **dano mínimo 1/3**:

| Alvo | Resistência | Dano por cabeça (1d6, média 3,5) | Dano final por cabeça | 3 cabeças/rodada |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 0 | 3,5 | 3,5 | 10,5 + veneno (~2) = **12,5** |
| Couro Trabalhado | 2 | 3,5 | 1,5 | 4,5 + veneno |
| Cota de Malha | 6 | 3,5 | **1** (mínimo 1/3) | **3** + veneno |
| Placas | 8 | 3,5 | **1** | **3** + veneno |

Um grupo de nível 6 com Cota/Placas recebe **~3 por rodada** da Hidra. O veneno tem meta 15; um PC com Corpo 10 resiste **98,1%** das vezes. O resultado é uma luta longa (75 PV + 10 regeneração) e segura: um “saco de pancada”, não um encontro “muito difícil”.

**Agravante:** o Orçamento de Encontros conta a Hidra de 3 cabeças como **3 monstros**. Três monstros de nível 6 causariam ~40,5/rodada; a Hidra causa ~3 contra um grupo blindado. O orçamento superestima muito a ameaça.

**Recomendação:**

- Subir o dano por cabeça para `1d6 + 3` (média 6,5; contra Res 6, final 2 por cabeça) ou `2d6` (média 7; final 2 por cabeça); `1d6 + 2` ainda fica em 1 contra Cota de Malha. Para 3 por cabeça contra Cota, use `2d6 + 2` (média 9); ou
- Fazer o veneno da Hidra **ignorar armadura** (dano de veneno direto no PV), o que dá sentido ao “veneno das cabeças”; ou
- Contar a Hidra como **1–2 monstros** no orçamento, não 3; ou
- Reduzir o XP de 15/cabeça para 10/cabeça, se ela continuar como está.

**Decisão de design:** se a intenção é atrito longo e seguro, o DESIGN.md deve dizer isso. Hoje ele diz “muito difícil”, o que os números não confirmam contra um grupo blindado.

---

### H-02 — *Reviver* sem limite de uso

**Onde:** Clérigo (l. 509); Paladino (l. 377); DESIGN.md 1.8.

**O que está escrito:**

> **Clérigo:** “Traz de volta à vida aliado morto no mesmo turno ou até 1 rodada depois. O aliado age imediatamente.”
>
> **Paladino:** “Toca um aliado morto no mesmo turno ou até 1 rodada depois. O aliado age imediatamente.”

**Problema:** o antigo “1× por combate” do Clérigo foi removido para igualar o Paladino. Agora ambos podem usar *Reviver* quantas vezes tiverem PP. Com 5 PP por uso:

| Nível | Classe | PP aproximado | Revives por combate |
| :---: | :--- | ---: | ---: |
| 1 | Clérigo | 9–17 | 1–3 |
| 1 | Paladino | 6–14 | 1–2 |
| 15 | Clérigo | ~30 | **~6** |
| 15 | Paladino | ~28 | **~5** |

Isso torna a morte um recurso barato: o Clérigo pode reviver o grupo inteiro várias vezes, e o aliado ainda age imediatamente. A intenção de igualar as classes é boa, mas a falta de limite é um risco.

**Recomendação:** escolha uma:

- **1×/combate para ambos** (o Paladino e o Clérigo têm o mesmo acesso, mas um uso por combate); ou
- **Custo crescente:** 5 PP no primeiro uso, 10 no segundo, 15 no terceiro; ou
- **Limite de 2/combate** para ambos.

---

### H-03 — O Gnomo escala o PP demais no nível 15

**Onde:** Gnomo (l. 261); DESIGN.md 1.4.

**O que está escrito:** “+1 Espírito … 1× por combate, pode recuperar **1d6 PP** … o valor aumenta em **+1d3 nos níveis 5, 10 e 15**.”

**Problema:** a recuperação cresce para `1d6 + 3d3` no nível 15:

| Nível | Recuperação | PP aproximado | % da reserva |
| :---: | :--- | ---: | ---: |
| 1 | 1d6 = 3,5 | 15–17 | ~22% |
| 5 | 1d6 + 1d3 = 5,5 | ~20 | ~28% |
| 10 | 1d6 + 2d3 = 7,5 | ~25 | ~30% |
| 15 | 1d6 + 3d3 = 9,5 | ~30 | **~31%** |

Uma recuperação de ~31% da reserva, uma vez por combate, é significativa — não é “discreto no nível 15”. O Gnomo pode ofuscar o Elfo (que trocou o +1 atributo por um poder) e o Humano nos níveis altos.

**Recomendação:** manter a escala, mas com moderação: `1d6 + 2d3` no nível 15 (7,5, ou seja, o mesmo valor do nível 10) ou `1d6 + 1d3` no 10 e `+1d3` no 15 (1d6+2d3); ou limitar a 1×/dia no nível 15. Medir em playtest.

---

### H-04 — Knockdown do Crítico Aprimorado: CD fácil demais

**Onde:** Guerreiro, *Crítico Aprimorado* (l. 330); DESIGN.md 1.2.

**O que está escrito:** “o alvo testa Corpo (meta 12 + metade do nível do guerreiro, arredondado para baixo) ou fica Caído”.

**Problema:** a CD existe, mas é muito baixa para alvos de Corpo médio:

| Nível do guerreiro | Meta | Corpo do alvo | Chance de resistir | Knockdown no crítico |
| :---: | ---: | ---: | ---: | ---: |
| 5 | 14 | 10 | **98,1%** | 1,9% |
| 15 | 19 | 15 | **98,1%** | 1,9% |
| 5 | 14 | 5 | 74,1% | 25,9% |
| 15 | 19 | 5 | 16,2% | 83,8% |

Contra um alvo de nível igual, o knockdown ocorre em ~1,9% dos críticos, ou ~0,5% dos ataques (com 25,93% de crítico). É um “ribbon”, não um controle confiável. Só funciona contra alvos de Corpo muito baixo.

**Recomendação:** usar **teste oposto** (Corpo do guerreiro vs. Corpo do alvo) ou uma meta mais alta, como `15 + metade do nível` (17 no nível 5; o alvo com Corpo 10 resiste 90,7%, ainda baixo). O teste oposto é o mais justo: ~50% contra alvos iguais.

---

### H-05 — *Amedrontado* não é um teste oposto

**Onde:** Regras de Apoio, “Testes Opostos” (l. 993–1000); Condição *Amedrontado* (l. 703); DESIGN.md 1.8.

**O que está escrito:**

> “Quando duas criaturas se opõem, ambas rolam 3d6 + atributo; o maior vence. Em empate, o defensor vence.
> - **Agarrado:** Corpo contra Corpo.
> - **Impedido:** o atributo indicado pela fonte (Corpo ou Mente).
> - **Amedrontado:** a meta de resistência padrão (12 + Espírito da fonte).”

**Problema:** *Amedrontado* não é um teste oposto; é uma resistência contra meta fixa. A seção se chama “Testes Opostos”, mas o bullet de *Amedrontado* usa outra regra. Isso pode confundir a mesa.

**Recomendação:** renomear a seção para **“Testes Opostos e Resistências”** ou mover *Amedrontado* para um bullet separado (“Resistência: meta 12 + Espírito da fonte”). A condição em si está correta.

---

### H-06 — Anão pode ter ficado fraco

**Onde:** Anão (l. 223–227); DESIGN.md 1.4.

**O que está escrito:** “+1 em Corpo … e **Vantagem em testes de Corpo para resistir a empurrões, derrubadas e agarrões**.”

**Problema:** o Anão perdeu a resistência a veneno/ácido (que era forte) e ficou com +1 atributo + uma Vantagem situacional. É exatamente o budget, mas o trait é mais restrito que o do Humano (1 Vantagem/combate em qualquer teste) e o do Gnomo (1d6+ PP). O Anão pode ser a raça mais fraca em campanhas sem muitas manobras.

**Recomendação:** manter por enquanto, mas medir em playtest. Se ficar fraca, dar um pequeno trait adicional: +1 PV por nível, ou Vantagem contra veneno (sem a metade de dano), ou +1 em testes de resistência contra morte.

---

### H-07 — *Sangrando* ainda sem CD

**Onde:** Condição *Sangrando* (l. 722); Ação Menor “Estancar sangramento” (l. 1042).

**O que está escrito:**

> *Sangrando*: “Até receber qualquer cura mágica ou **teste de Medicina (Mente)**.”
>
> Estancar: “teste de Mente, dificuldade 12.”

**Problema:** a condição não define a CD; a ação “Estancar” define 12. O mestre pode usar 12, mas o texto não conecta os dois.

**Recomendação:** “Até receber cura mágica ou um teste de Medicina (Mente, dificuldade 12) — veja a ação Estancar.” Uma linha resolve.

---

## 3. Análise quantitativa

### 3.1 Hidra vs. armadura

Premissas: grupo de 4 PCs de nível 6, ~20–25 PV, ataque `3d6 + 12` vs. Def 19 (~90,7%), dano ~18 − Res 9 = 9 por acerto; a Hidra tem 75 PV + 10 regeneração = ~85 efetivos.

| Alvo | Dano direto das cabeças/rodada | Dano do grupo/rodada | Rodadas para matar a Hidra | Dano total recebido (com veneno condicional) |
| :--- | ---: | ---: | ---: | ---: |
| Sem armadura | 10,5 | 32,6 | ~2,6 | ~32 |
| Couro (+2) | 4,5 | 32,6 | ~2,6 | ~17 |
| Cota (+6) | 3 | 32,6 | ~2,6 | ~8 |
| Placas (+8) | 3 | 32,6 | ~2,6 | ~8 |

*O veneno (1d3/turno) é condicional: o alvo testa Corpo (meta 15) ao ser atingido e no fim de cada turno. Contra Corpo 10, a resistência é ~98,1%, então o veneno raramente dura.*

**Leitura:** a Hidra é muito sensível à armadura. Contra um grupo blindado, ela causa ~3/rodada e morre em ~3 rodadas; é um speed bump. Contra um grupo sem armadura, causa ~12,5/rodada e é moderada. O orçamento que a conta como 3 monstros não se sustenta em nenhum dos casos.

### 3.2 *Reviver* sem limite

| Nível | Classe | PP aprox. | Usos de 5 PP |
| :---: | :--- | ---: | ---: |
| 1 | Clérigo | 9–17 | 1–3 |
| 1 | Paladino | 6–14 | 1–2 |
| 15 | Clérigo | ~30 | **~6** |
| 15 | Paladino | ~28 | **~5** |

**Leitura:** a morte deixa de ser um risco estrutural e vira um recurso de PP. Em um chefe, o Clérigo pode reviver o grupo várias vezes; o aliado age imediatamente. Isso pode tornar o combate frustrante para o mestre e trivial para o grupo.

### 3.3 Gnomo: recuperação de PP

| Nível | Recuperação | PP aprox. | % |
| :---: | :--- | ---: | ---: |
| 1 | 1d6 = 3,5 | 15–17 | ~22% |
| 5 | 1d6 + 1d3 = 5,5 | ~20 | ~28% |
| 10 | 1d6 + 2d3 = 7,5 | ~25 | ~30% |
| 15 | 1d6 + 3d3 = 9,5 | ~30 | **~31%** |

**Leitura:** a recuperação cresce mais rápido que a reserva; no nível 15, é quase um terço do pool. É forte para um trait racial de 1×/combate.

### 3.4 Knockdown do Guerreiro

| Nível | Meta | Corpo do alvo | Resistência | Knockdown no crítico |
| :---: | ---: | ---: | ---: | ---: |
| 5 | 14 | 10 | 98,1% | 1,9% |
| 15 | 19 | 15 | 98,1% | 1,9% |
| 5 | 14 | 5 | 74,1% | 25,9% |
| 15 | 19 | 5 | 16,2% | 83,8% |

**Leitura:** o knockdown é um ribbon contra alvos iguais; só funciona contra Corpo baixo. Se a intenção é um controle tático, use teste oposto.

### 3.5 Controle/resistência (inalterado)

A tabela da v3.2 continua válida:
- Forte (13 + Espírito): 25,9% de resistência normal; 48,8% com Vantagem de chefe.
- Suprema (14 + Espírito): 16,2% normal; 35,5% com Vantagem.
- Efeito no chefe: 51,2% (Forte) e 64,5% (Suprema). Faixa saudável.

---

## 4. Status consolidado

| Item | Status v3.3 | Observação |
| :--- | :---: | :--- |
| Críticos 7,41% | **Design** | Documentado no DESIGN.md 1.1 |
| Guerreiro 25,93% | **Design** | Documentado no DESIGN.md 1.2 |
| Resistência 9/12/13/14 | **Resolvido** | Chefe com Vantagem; 48,8%/35,5% |
| Controle testa ao ser afetado | **Resolvido** | Todas as fontes de controle |
| Ação Adicional | **Resolvido** | Sem “Ação Bônus” |
| Descanso 2/dia | **Resolvido** | — |
| Economia/loot | **Resolvido** | Tipo vs. raridade; fallback; Capa 1.560 |
| Morte | **Resolvido** | Cura imediata; Medicina; XP para todos |
| Raças | **Resolvido** | Anão dentro do budget; Elfo texto corrigido |
| Poderes iniciais | **Resolvido** | 2 cada; Mago 3 |
| *Marca do Caçador* | **Resolvido** | Concentração padrão |
| *Palavras Cortantes* | **Resolvido** | Consome Reação |
| Testes opostos | **Resolvido** | Regra geral; *Amedrontado* é meta (H-05) |
| Voo | **Resolvido** | 1,5 m para corpo a corpo |
| “Chefe” | **Resolvido** | Definição no capítulo de Inimigos |
| Hidra | **Parcial** | 1d6; ainda fraca vs. armadura (H-01) |
| *Reviver* | **Parcial** | Sem limite de uso (H-02) |
| Gnomo | **Parcial** | Escala até ~9,5 PP (H-03) |
| Knockdown | **Parcial** | CD fácil demais (H-04) |
| *Sangrando* | **Pendente** | Sem CD explícita (H-07) |

---

## 5. Recomendações

### 5.1 Correções P1

1. **Hidra:** subir para `1d6 + 3` ou `2d6` por cabeça (`1d6 + 2` ainda fica em 1 contra Cota); ou fazer o veneno ignorar armadura; ou contar como 1–2 monstros no orçamento (H-01).
2. **Reviver:** 1×/combate para ambos, ou custo crescente (5/10/15 PP), ou limite de 2/combate (H-02).
3. **Gnomo:** limitar a escala a `1d6 + 2d3` no nível 15, ou a 1×/dia (H-03).
4. **Knockdown:** teste oposto (Corpo vs. Corpo) ou meta `15 + metade do nível` (H-04).

### 5.2 Correções P2

5. **Testes Opostos:** renomear para “Testes Opostos e Resistências” ou mover *Amedrontado* para um bullet de resistência (H-05).
6. **Anão:** monitorar; se ficar fraco, dar +1 PV/nível ou Vantagem contra veneno (H-06).
7. **Sangrando:** referenciar a ação Estancar (Mente 12) na condição (H-07).
8. **DESIGN.md:** atualizar a tabela “O que pode parecer bug” para refletir a Hidra `1d6` e a definição de “chefe”; a linha “Hidra 15 XP/cabeça” continua válida como decisão, mas o texto “desafio real” merece uma nota sobre armadura.

### 5.3 Playtest atualizado

| Cenário | Nível | Composição | O que medir | Critério de aceite |
| :--- | :---: | :--- | :--- | :--- |
| Hidra vs. armadura | 6 | 4 PCs com Cota/Placas vs. Hidra 3 cabeças | dano recebido, rodadas | ≥1 PC em risco; luta não é trivial |
| Hidra sem armadura | 6 | 4 PCs sem armadura vs. Hidra 3 cabeças | dano recebido | luta moderada, não letal |
| Reviver spam | 10 | Clérigo + 3 PCs vs. chefe | revives por combate, mortes | ≤2 revives; morte ainda é risco |
| Gnomo nível 15 | 15 | Gnomo Mago vs. 3 combates | PP recuperado, spells extras | recuperação ≤25% do pool |
| Knockdown | 5/15 | Guerreiro vs. alvo Corpo 10 | knockdowns por combate | ≥1 knockdown a cada 2 combates (se for para ser tático) |
| Amedrontado | 5 | Fonte com Espírito 10 vs. PC | resistência | meta 12 + Espírito da fonte aplicada corretamente |
| Anão | 1/15 | Anão vs. Humano/Gnomo, mesma classe | sobrevivência/opções | diferença ≤1 trait equivalente |
| Sangrando | 5 | PC com Sangrando | remoção | Estancar (Mente 12) funciona |

---

## 6. Conclusão

A **v3.3** é a versão mais consistente até agora. Ela endereça quase todos os achados da v3.2: *Marca do Caçador*, Anão, *Palavras Cortantes*, testes opostos, voo, “chefe”, fallback de loot e veneno da Hidra estão resolvidos; Gnomo, *Reviver*, knockdown e o dano da Hidra receberam correção, mas ainda pedem ajuste fino. O `DESIGN.md` acompanha as mudanças e continua sendo a melhor ferramenta de QA do projeto.

Restam **quatro riscos de balanceamento** (Hidra, *Reviver*, Gnomo e knockdown) e **três ajustes de clareza/balanceamento** (Amedrontado como teste oposto, *Sangrando* sem CD e Anão possivelmente fraco):

1. **Hidra** ainda é fraca contra armadura; o orçamento a superestima.
2. ***Reviver*** sem limite pode tornar a morte barata.
3. **Gnomo** escala o PP demais no nível 15.
4. **Knockdown** do Guerreiro é quase sempre resistido.
5. *Amedrontado* não é teste oposto; *Sangrando* sem CD; Anão possivelmente fraco.

Nenhum é bloqueio de mesa. A v3.3 está pronta para playtest; os ajustes acima são a próxima camada de polimento.

**Próximo passo sugerido:** preparar uma errata v3.4 com os 4 itens P1 da seção 5.1 e os 3 P2 da 5.2, mantendo o `DESIGN.md` como fonte da verdade. Como minhas permissões de escrita estão em `ask`, não altero o documento sem sua confirmação explícita.

---

*Fim do relatório.*
