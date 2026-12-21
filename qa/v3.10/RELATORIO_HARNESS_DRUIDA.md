# Relatório — Harness v3: ajustes do Druida

> **Data:** 21/12/2026
> **Escopo:** ampliar o harness para modelar e testar os poderes do Druida que ainda faltavam — *Chicote de Espinhos*, *Enredar*, *Convocar Relâmpagos*, *Líder da Matilha* e *Bagas de Vida* — além de políticas de *Forma Selvagem* e variante de auto-cura de *Curar Ferimentos*.
> **Status:** somente harness e QA alterados; nenhuma regra oficial, manual, app ou MCP foi modificado.
> **Artefatos:**
> - Harness: `tests/playtest/v310-balance.test.ts`
> - Resultados: `qa/v3.10/resultados-harness-v3-druida.json`
> - Relatório anterior: `qa/v3.10/RELATORIO_HARNESS_V2.md`
> - `npm test`: 23 arquivos, **200 testes passando** (harness com 3 testes).

---

## 1. O que foi adicionado ao harness

| Poder / regra | Implementação no harness |
| :--- | :--- |
| **Chicote de Espinhos** | Ataque mágico alternativo de 1 PP (`1d3 / 2d3 / 3d3 + Espírito`, perfurante/físico, alcance/modelo sem puxão); entra na escolha automática de ataque do Druida. |
| **Enredar** | Ação Principal, 3 PP, Concentração por 3 turnos; criaturas na área testam Corpo contra `13 + Espírito`; falha aplica *Impedido* por até 2 turnos (e `1d3` de dano perfurante por turno no NP3). *Impedido* agora afeta as rolagens: o alvo ataca com Desvantagem (4d6 menores) e sofre ataques com Vantagem (4d6 maiores). O harness usa a simplificação de área = todos os inimigos vivos e só aciona Enredar em combate com 2+ inimigos. |
| **Convocar Relâmpagos** | Ação Principal, 4 PP, cria tempestade por 3 turnos (Concentração). Nos turnos seguintes, gasta Ação Principal + 1 PP para atingir todos os inimigos vivos com `3d6 / 3d6+2 / 4d6` elétrico (área simplificada). AI só conjura com 3+ inimigos; depois compara o dano total do raio com o melhor ataque único. |
| **Líder da Matilha** | Ação Principal, 2 PP, Concentração 3 turnos; invoca 1/2/3 lobos (`Def 12 + ½ nível`, `PV 6 + 2× nível`, ataque `3d6 + ½ nível`, dano `1d3 + ½ nível`, sem somar Espírito). Comandar todos custa Ação Menor e cada lobo ataca uma vez por turno. AI só invoca se o valor esperado dos lobos superar 1,5× o melhor ataque único — na prática os lobos são fracos contra as Defesas altas, como já apontado no achado B-06. |
| **Bagas de Vida** | Criação: Ação Principal, 2 PP, gera 3/4/5 frutos que curam 1/2/3 PV cada. Consumo: Ação Menor (helpers `castBerries` e `consumeBerry` testados); o harness permite consumir bagas já preparadas em combate, mas a AI não gasta ação principal criando-as durante o duelo. |
| **Concentração** | Efeitos de Druida duram 3 turnos e são perdidos se o conjurador falhar no teste de Espírito (`meta 10 + metade do dano`) ao sofrer dano (a quebra remove lobos/tempestade; para Enredar, alvos mantêm o *Impedido* até o fim do próprio prazo — simplificação documentada). |
| **Forma Selvagem — políticas** | Campo `formPolicy`: `defensive` (padrão: transforma com PV ≤ 50%), `never` e `always` (ofensiva). O harness testa as três e produz experimentos comparativos. |
| **Curar Ferimentos — auto-cura** | Variante de perfil com `canSelf: true` (além do padrão “só aliado”) avaliada em experimento próprio. |

### Testes unitários adicionados (3º bloco do harness)

- *Chicote de Espinhos* aparece como opção de ataque nos três níveis.
- *Enredar*: Goblin falha no teste, fica *Impedido* por 2 turnos, sofre dano periódico no NP3, ataca com Desvantagem e é atacado com Vantagem.
- *Convocar Relâmpagos*: conjuração custa 4 PP, atinge dois alvos, gasta 1 PP por raio e expira após 3 turnos.
- *Líder da Matilha*: NP3 cria 3 lobos, custa 2 PP e o comando causa dano.
- *Bagas de Vida*: NP3 cria 5 frutos; consumir cura 3 PV e reduz para 4.
- Políticas de forma: `never` não transforma com PV baixo; `always` transforma com PV cheio.
- Variante de auto-cura: com `canSelf: true`, o Druida se cura com PV baixo.

---

## 2. Resultados principais — Druida (harness v3)

### 2.1 PvP e PvE — perfil base

| Nível | v3.10 PvP | v3.10 PvE 1v1 | v3.10 PvE (rodadas) | v3.9 corrigida PvP / PvE |
| :---: | ---: | ---: | ---: | :---: |
| 1 | 31,6% | 99,3% | 2,0 | 31,6% / 99,3% |
| 5 | **19,6%** | 32,9% | 6,8 | 23,3% / 36,9% |
| 10 | **23,3%** | 0,2% | 7,3 | 23,2% / 0% |

Comparado ao harness v2 (antes dos novos poderes), o Druida melhorou no Nv 10 (17,4% → **23,3%** no PvP e 0% → 0,2% no PvE) e no Nv 5 PvP (17,9% → **19,6%**), permanecendo no piso do PvP nos três níveis. No Nv 5 PvE ficou em 32,9% (abaixo da média 46,0%).

### 2.2 Experimentos de variantes do Druida (100 duelos por confronto)

| Variante | Nv 1 PvP / PvE | Nv 5 PvP / PvE | Nv 10 PvP / PvE |
| :--- | :---: | :---: | :---: |
| **Base** (sem auto-cura; forma defensiva) | 33,0% / 99,5% | 19,0% / 34,5% | 22,5% / 0,3% |
| **Curar Ferimentos com auto-cura** | **47,3%** / 97,5% | **37,5%** / **59,5%** | **43,0%** / **50,5%** |
| **Forma Selvagem nunca** | 31,4% / 100% | 18,8% / 33,0% | **13,0%** / 0,3% |
| **Forma Selvagem sempre (ofensiva)** | 29,9% / 100% | 21,1% / **42,5%** | **29,0%** / 1,0% |

**Leituras:**
- **Auto-cura é a maior alavanca do Druida:** permitir que *Curar Ferimentos* cure o próprio Druida eleva o PvP de 19,6% para ~37,5% no Nv 5 e de 23,3% para ~43% no Nv 10; no PvE de Nv 10 sobe de 0,2% para **50,5%**. O texto atual diz “aliado tocado”, então o padrão correto é não permitir; qualquer mudança nessa interpretação precisa considerar esse salto gigante.
- **Forma Selvagem tem valor tático:** desligá-la derruba o PvP de Nv 10 de 22,5% para **13,0%**; usá-la sempre sobe para 29,0% no Nv 10 PvP e 42,5% no Nv 5 PvE, ao custo de transformar cedo e abrir mão de conjurar. O comportamento defensivo atual é razoável.
- **Poderes novos ajudaram pouco no 1v1:** *Enredar* só é usado com 2+ inimigos e *Convocar Relâmpagos* com 3+; no 1v1 sobra *Chicote de Espinhos*, que é uma melhoria marginal. Os testes unitários cobrem as mecânicas, mas o impacto em duelo é pequeno.

### 2.3 Grupo — Equipe B (Paladino, Bardo, Druida, Mago) na v3.10

| Encontro | Vitória / rodadas / sobreviventes |
| :--- | :---: |
| Nv 5 — 4× Gigante da Colina | 70,0% / 8,0 / 2,0 |
| Nv 10 — 2× Dragão Ancestral | 97,5% / 7,8 / 3,4 |
| Nv 10 — 4× Dragão Ancestral | 4,0% / 7,7 / 0,1 |
| Nv 10 — 4× Tau | 21,5% / 9,1 / 0,8 |

Os números da Equipe B variaram pouco em relação ao harness v2; o Druida usa melhor *Chicote* e controle/área em encontros com múltiplos inimigos, mas o desempenho do grupo continua puxado por Paladino/Mago.

---

## 3. Conclusão

- O harness agora **cobre o kit completo do Druida** listado para combate: *Chicote*, *Enredar*, *Convocar Relâmpagos*, *Líder da Matilha*, *Bagas de Vida*, *Curar Ferimentos*, *Forma Selvagem* e políticas de transformação/auto-cura.
- **O Druida continua no piso do PvP** (19,6% no Nv 5; 23,3% no Nv 10), mas parte disso é estrutural: em 1v1 sem aliado, cura não funciona, controle/área dependem de múltiplos alvos e a *Forma Selvagem* troca dano por PV temporários.
- **A decisão mais importante antes de qualquer buff** é a interpretação de *Curar Ferimentos*: auto-cura muda o Druida de piso para meio-alto no PvE/PvP (Nv 10 PvE 50,5%), então não deve ser liberada por acidente.
- **Poderes de invocação/controle** estão modelados e testados, mas ainda têm impacto baixo no 1v1; *Líder da Matilha* continua fraco contra Defesas altas (lobos com ataque `3d6 + ½ nível`), confirmando o achado B-06.
- Próximos passos sugeridos: (1) definir explicitamente se *Curar Ferimentos* pode auto-curar; (2) se o objetivo for tornar o Druida viável no PvP 1v1, revisar dano da *Foice*/forma ou custo de *Forma Selvagem*; (3) manter o harness v3 como base para qualquer ajuste de classe seguinte.
