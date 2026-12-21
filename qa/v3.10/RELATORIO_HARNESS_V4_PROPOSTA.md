# Relatório — Harness v4: proposta para dano Radiante/Psíquico com RM normal, Zombaria e Forma Selvagem

> **Data:** 21/12/2026
> **Escopo:** executar uma bateria completa no harness considerando:
> - dano **Radiante** e **Psíquico** usando **RM normal** (como os demais danos mágicos, sem redução pela metade) — cenário proposto `v3.11`;
> - **Bardo:** *Zombaria Viciosa* com dano `1d3+2 / 2d3+2 / 3d3+3`;
> - **Druida:** *Forma Selvagem* somando o **Corpo** ao dano do ataque da forma.
>
> **Status:** somente harness/testes e QA alterados. Nenhuma regra oficial, manual, app ou MCP foi modificado — as regras oficiais continuam com a redução pela metade para Radiante/Psíquico e com os valores atuais de Bardo/Druida.
> **Artefatos:**
> - Harness: `tests/playtest/v310-balance.test.ts`
> - Resultados: `qa/v3.10/resultados-harness-v4-proposta.json`
> - Relatório anterior: `qa/v3.10/RELATORIO_HARNESS_DRUIDA.md`
> - `npm test`: 23 arquivos, **201 testes passando** (harness com 4 testes).

---

## 1. O que foi modelado no harness

| Alteração | Implementação no harness |
| :--- | :--- |
| **RM normal para Radiante/Psíquico** | Novo campo `specialMagicDiv` em `ScenarioRules`: `2` para v3.9/v3.10 (metade da RM) e `1` para `v3.11` (RM cheia). A redução agora passa por `damageReductionFor`, usada em `applyDamage`, `estimateAttackDamage` e `expectedFinalDamage`. Afeta *Chama Sagrada* (Clérigo), *Arma Sagrada NP3* radiante (Paladino) e *Zombaria Viciosa* (Bardo), além de qualquer ataque Radiante/Psíquico. |
| **Zombaria Viciosa +2/+2/+3** | Novo campo `zombariaFixedByRank` (`[2, 2, 3]` em v3.11; `[0, 0, 0]` em v3.9/v3.10). `applyScenarioAlternateAttack` aplica o bônus fixo ao ataque alternativo do Bardo em `buildPc` e nos snapshots. |
| **Forma Selvagem soma Corpo ao dano** | Novo campo `formAddsCorpo`: quando verdadeiro, `transformActor` cria o ataque da forma com `usesAttr: 'explicit-corpo'`, somando o Corpo ativo da forma ao dano. O teste de ataque continua usando `3d6 + Corpo da forma + ½ nível`, e o bônus de nível continua no ataque, dano e Defesa. |
| **Cenário `v3.11`** | Terceiro cenário da bateria, com regras v3.10 + as três mudanças acima; `v3.9` e `v3.10` permanecem como referências históricas (mesmos resultados anteriores). |

### Testes unitários adicionados (4º bloco do harness)

- `damageReductionFor`/`applyDamage`: Radiante e Psíquico usam metade da RM em v3.10 e RM cheia em v3.11; Elemental não muda; dano caótico ignora redução.
- Clérigo e Paladino NP3 perdem dano estimado com Radiante sob RM cheia nos três níveis.
- Bardo: *Zombaria Viciosa* recebe `+2/+2/+3` por faixa e mantém dados `1d3/2d3/3d3` e tipo psíquico.
- Druida: forma em v3.11 tem `attackAttributeBonus = Corpo da forma` (`6/11/15` em Nv 1/5/10), `rollRawDamage` mínimo inclui o Corpo e o dano estimado sobe frente a v3.10; snapshots mostram `1d3+6`, `1d3+15` e `2d3+22` (contra `1d3+0`, `1d3+4`, `2d3+7` em v3.10).

---

## 2. Resultados — PvP (1v1, 300 duelos por confronto)

### 2.1 Média por classe

| Classe | Nv 1 v3.10 → v3.11 | Nv 5 v3.10 → v3.11 | Nv 10 v3.10 → v3.11 |
| :--- | :---: | :---: | :---: |
| Bárbaro | 72,4% → 72,0% | 60,0% → 59,6% | 37,7% → 35,5% |
| Guerreiro | 76,7% → 75,9% | 72,0% → 70,9% | 56,3% → 55,4% |
| Paladino | 70,5% → 72,8% | 63,4% → 66,8% | 87,2% → 88,5% |
| Mago | 41,7% → 40,5% | 51,3% → 49,5% | 59,0% → 58,8% |
| Druida | 31,6% → 32,7% | 19,6% → 21,5% | **23,3% → 43,9%** |
| Clérigo | 22,6% → 19,0% | 61,3% → 59,5% | **74,0% → 65,3%** |
| Ladino | 73,4% → 73,5% | 72,5% → 73,7% | 65,3% → 66,0% |
| Ranger | 33,0% → 34,0% | 35,3% → 32,9% | 28,3% → 21,8% |
| Bardo | 28,1% → 29,8% | 14,5% → 15,6% | 19,2% → 15,0% |

- **Top 3 / piso v3.11:** Nv 1 — Guerreiro 75,9%, Ladino 73,5%, Paladino 72,8% / pior Clérigo 19,0%. Nv 5 — Ladino 73,7%, Guerreiro 70,9%, Paladino 66,8% / pior Bardo 15,6%. Nv 10 — Paladino 88,5%, Ladino 66,0%, Clérigo 65,3% / pior Bardo 15,0%, seguido de Ranger 21,8%.
- **Spread:** Nv 1 0,540 → 0,569; Nv 5 0,580 → 0,581; Nv 10 0,680 → 0,735 (o Nv 10 fica mais concentrado no topo por Paladino e Druida, mas o piso continua baixo).
- **Druida:** salto grande apenas no Nv 10 (+20,6 p.p.), puxado pela Forma Selvagem somando Corpo; no Nv 5 o ganho é pequeno (+1,9 p.p.) e no Nv 1 praticamente nulo (+1,1 p.p.).
- **Clérigo:** perde em todos os níveis, com queda mais forte no Nv 10 (−8,7 p.p.), pela *Chama Sagrada* radiante enfrentando RM cheia.
- **Bardo:** ganhos pequenos em Nv 1/5 e queda no Nv 10 (−4,2 p.p.), parcialmente porque passou a enfrentar o Druida fortalecido (Bardo vs Druida caiu de 56,3% para 15,7%).
- **Paladino:** sobe em média no PvP Nv 1/5 (principalmente por não depender de dano radiante nesses níveis e por enfrentar um Clérigo mais fraco), mas no Nv 10 o *Arma Sagrada* radiante sofre com a RM cheia; no PvE Nv 10 isso derruba o desempenho de 22,5% para 3,1%.

> **Ruído de Monte Carlo:** cada cenário usa o próprio `id` na semente, então diferenças pequenas (≈1–3 p.p.) incluem variância de amostragem; as leituras fortes são as mudanças grandes e coerentes com as regras alteradas.

---

## 3. Resultados — PvE 1v1 (400 duelos por confronto)

| Classe | Nv 1 v3.10 → v3.11 | Nv 5 v3.10 → v3.11 | Nv 10 v3.10 → v3.11 |
| :--- | :---: | :---: | :---: |
| **Média geral** | 99,6% → 99,6% | 46,0% → 45,2% | **13,2% → 7,0%** |
| Bárbaro | 99,8% → 99,8% | 55,4% → 54,2% | 7,0% → 6,0% |
| Guerreiro | 99,5% → 99,9% | 52,1% → 51,8% | 24,1% → 25,7% |
| Paladino | 99,8% → 99,8% | 72,0% → 70,3% | **22,5% → 3,1%** |
| Mago | 99,4% → 99,5% | 19,4% → 18,7% | 0% → 0% |
| Druida | 99,3% → 99,4% | **32,9% → 48,8%** | **0,2% → 9,4%** |
| Clérigo | 99,4% → 98,5% | **91,9% → 71,9%** | **49,2% → 2,4%** |
| Ladino | 100% → 100% | 74,9% → 76,6% | 14,5% → 15,2% |
| Ranger | 99,4% → 99,4% | 14,1% → 12,7% | 1,7% → 1,5% |
| Bardo | 99,6% → 99,9% | 1,0% → 1,7% | 0% → 0% |

**Destaques por confronto:**
- **Druida Nv 5:** Gigante da Colina 8,0% → 27,5%; Anhangá 57,8% → 70,0%.
- **Druida Nv 10:** Dragão Ancestral 0% → 0,8%; Tau 0% → 3,3%; Supremo físico 0,3% → 21,5%; Supremo mágico 0,3% → 12,0%.
- **Clérigo Nv 10:** Dragão Ancestral 46,5% → 0,5%; Tau 21,5% → 0,3%; Supremo físico 81,5% → 6,3%; Supremo mágico 47,3% → 2,3%.
- **Paladino Nv 10:** Dragão Ancestral 18,8% → 0%; Supremo físico 70,0% → 12,5%.
- **Bardo:** continua no piso do PvE em Nv 5 (1,7%) e Nv 10 (0%) — o ajuste de *Zombaria* não é suficiente para virar os encontros contra criaturas de Defesa Mágica/Resistência altas (a IA do Bardo prefere *Rapieira* no PvE).

---

## 4. Análise por mecânica

### 4.1 Radiante/Psíquico com RM normal

> **Nota sobre o DPR:** o DPR do harness mede o ataque padrão em `resolveOneAttack`, sem ativar transformação nem *Arma Sagrada*; por isso o DPR de Druida/Paladino não reflete a forma/buff e o Bardo contra o monstro físico padrão continua escolhendo *Rapieira*. O efeito das mudanças é avaliado pelos duelos completos (PvP/PvE), pelos experimentos do Druida e pelos testes unitários.

- **Clérigo** é o mais afetado porque *Chama Sagrada* é radiante em todos os níveis. O DPR médio contra o monstro físico de referência caiu:
  - Nv 1: 10,48 → 8,63 (−17,7%);
  - Nv 5: 11,03 → 7,52 (−31,8%);
  - Nv 10: 12,90 → 7,57 (−41,3%).
  No PvE de Nv 10, a resistência das criaturas é 11: antes a RM efetiva era `floor(11/2) = 5`; agora é 11. Isso leva o Clérigo de 49,2% para 2,4% de vitória média.
- **Paladino NP3** tem *Arma Sagrada* com `typeOverride: 'radiante'`, então o golpe básico passa a enfrentar RM cheia. No PvE Nv 10 o Paladino despenca de 22,5% para 3,1% (por exemplo, Dragão Ancestral 18,8% → 0%); o DPR estático não mostra isso porque o cálculo de DPR do harness não ativa *Arma Sagrada*, mas o combate completo (`executeTurn`) ativa.
- **Bardo** usa *Zombaria* psíquica; a RM cheia aumenta a redução contra ele exatamente como contra Clérigo/Paladino.
- **Druida** não usa ataque Radiante/Psíquico no perfil, então a mudança de RM não o nerfa diretamente; ele se beneficia indiretamente ao enfrentar Clérigo/Paladino com ataques radiantes mais fracos.

### 4.2 Bardo — Zombaria Viciosa `1d3+2 / 2d3+2 / 3d3+3`

- O bônus fixo novo compensa parcialmente a troca de RM pela metade para RM cheia:
  - contra RM baixa (3–4), a redução extra é 2 e o bônus fixo de +2/+2/+3 deixa o dano aproximadamente igual (ou +1 no NP3);
  - contra RM alta (5–7), a redução extra é 3–4, então o dano ainda fica 1–2 pontos menor que na v3.10.
- **A IA só escolhe Zombaria em PvP contra alvos de Defesa Mágica baixa e resistência física alta** (Bárbaro e Guerreiro em Nv 1; Bárbaro, Guerreiro e Ranger em Nv 5; Bárbaro, Guerreiro, Ladino e Ranger em Nv 10). Em PvE nenhum alvo faz a *Zombaria* superar a *Rapieira* nos níveis testados. No Nv 1 da v3.10, *Acorde Ressonante* superava *Zombaria* contra Bárbaro/Guerreiro; com o `+2` fixo, *Zombaria* passa a ser a escolha nesses alvos.
- Resultado: o Bardo continua no piso do PvE (1,7% em Nv 5; 0% em Nv 10) e, no PvP, o pequeno ganho de Nv 1/5 não compensa a perda de Nv 10 contra o Druida fortalecido. O ajuste de Zombaria, isoladamente, não resolve o Bardo no harness.

### 4.3 Druida — Forma Selvagem somando Corpo ao dano

- Dano da forma com o bônus de nível atual e o novo Corpo:
  - Nv 1 (Forma Ágil, Corpo 6): `1d3+0` → `1d3+6`;
  - Nv 5 (Forma Predador, Corpo 11): `1d3+4` → `1d3+15`;
  - Nv 10 (Forma Robusta, Corpo 15): `2d3+7` → `2d3+22`.
- Isso é um aumento muito grande, sobretudo no Nv 10, e explica o salto de PvP (23,3% → 43,9%) e de PvE Nv 5 (32,9% → 48,8%). No Nv 1 o impacto é pequeno porque a forma tem pouco PV temporário e a luta termina antes de a transformação pesar; no Nv 5 PvP o ganho é contido pelas Defesas altas dos adversários.
- Experimentos do Druida (100 duelos por confronto, cenário v3.11):

| Variante | Nv 1 PvP / PvE | Nv 5 PvP / PvE | Nv 10 PvP / PvE |
| :--- | :---: | :---: | :---: |
| **Base** (forma defensiva) | 34,4% / 100% | 23,2% / 49,0% | 45,3% / 7,8% |
| **Curar Ferimentos com auto-cura** | 45,5% / 99,5% | 33,9% / 70,5% | 48,0% / 58,0% |
| **Forma Selvagem nunca** | 32,0% / 99,5% | 18,1% / 31,0% | 13,0% / 0% |
| **Forma Selvagem sempre (ofensiva)** | 31,0% / 99,0% | 25,0% / 59,5% | 57,3% / 25,0% |

- Comparação com v3.10 (base 33,0/99,5; 19,0/34,5; 22,5/0,3): o ganho no Nv 10 vem da forma (`formNever` continua em 13,0%), e a política ofensiva chega a 57,3% PvP / 25,0% PvE. A auto-cura continua sendo outra alavanca enorme (58,0% PvE no Nv 10) — as duas combinadas precisam ser avaliadas com cuidado.

---

## 5. Equipe B (Paladino, Bardo, Druida, Mago) e Equipe A

| Encontro (v3.10 → v3.11) | Vitória | Rodadas | Sobreviventes |
| :--- | :---: | :---: | :---: |
| Nv 5 Equipe B — 4× Gigante da Colina | 70,0% → 70,0% | 8,0 → 7,5 | 2,0 → 2,1 |
| Nv 5 Equipe B — 4× Anhangá | 97,0% → 95,0% | 5,3 → 5,1 | 3,4 → 3,3 |
| Nv 10 Equipe B — 2× Dragão Ancestral | 97,5% → 93,5% | 7,8 → 8,9 | 3,4 → 3,1 |
| Nv 10 Equipe B — 4× Dragão Ancestral | 4,0% → 2,5% | 7,7 → 7,9 | 0,1 → 0,1 |
| Nv 10 Equipe B — 4× Tau | 21,5% → 15,5% | 9,1 → 8,6 | 0,8 → 0,5 |
| Nv 10 Equipe A — 4× Dragão Ancestral | 49,0% → 41,5% | 12,3 → 12,3 | 1,3 → 1,1 |

- A Equipe B não melhora no Nv 10 apesar do Druida mais forte: o Paladino perde eficiência porque *Arma Sagrada* NP3 vira radiante e passa a enfrentar RM cheia. A Equipe A, com Clérigo, também cai contra dragões.
- No Nv 5 os encontros da Equipe B ficam estáveis (4× Gigante 70%; 4× Anhangá 95–97%).

---

## 6. Conclusão e pontos de atenção

1. **A mudança de Radiante/Psíquico para RM normal tem custo alto em PvE:** Clérigo Nv 10 cai de 49,2% para 2,4% e Paladino Nv 10 de 22,5% para 3,1%; a média geral do PvE Nv 10 cai de 13,2% para 7,0%. *Chama Sagrada* e *Arma Sagrada NP3* radiante precisam ser reavaliadas se essa regra for adotada.
2. **A Forma Selvagem somando Corpo é uma alavanca muito forte no Nv 10:** o Druida sai do piso do PvP (23,3% → 43,9%), sobe o PvE Nv 5 de 32,9% para 48,8% e o Nv 10 de 0,2% para 9,4%; o dano da Forma Robusta passa de `2d3+7` para `2d3+22`. Se a intenção for apenas dar identidade à forma, o valor provavelmente precisa ser escalado (por exemplo, apenas parte do Corpo ou outro limite), decisão que fica para o dono do projeto.
3. **O ajuste de Zombaria do Bardo é quase neutro frente à RM cheia:** o bônus fixo compensa a redução extra apenas contra RM baixa e não tira o Bardo do piso do PvE; contra RM alta o dano psíquico ainda fica menor que na v3.10.
4. **Interações em grupo:** o Druida melhorou, mas a perda radiante do Paladino/Clérigo fez a Equipe B e a Equipe A caírem nos encontros de Nv 10; qualquer pacote final deve considerar o impacto conjunto, não apenas o 1v1.
5. **Interpretação de cura:** a variante de auto-cura de *Curar Ferimentos* continua separada e não foi ativada; combinada com a forma nova, ela eleva o Druida a 48,0% PvP / 58,0% PvE no Nv 10.

---

## 7. Validação

- `npx vitest run tests/playtest/v310-balance.test.ts` → 4 testes passando.
- `WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v3.10/resultados-harness-v4-proposta.json npx vitest run tests/playtest/v310-balance.test.ts` → resultados gravados.
- `npm test` → 23 arquivos, **201 testes passando**.
- `v3.9` e `v3.10` permaneceram idênticos aos resultados anteriores (mesmos números do harness v3), confirmando que o novo cenário não alterou as referências históricas.
