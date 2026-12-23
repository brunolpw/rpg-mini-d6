# Bateria completa v4.0 — PvE, PvP, regras e bordas

> **Status:** bateria de diagnóstico executada sobre o estado atual (v4.0.0: armaduras/escudos recalibrados, teto +5 removido, dano mínimo 1 e ataque base dos inimigos Nv 5+ com +1/+2/+3/+4). **Nenhuma regra foi alterada por esta bateria.**
> **Harness:** `tests/playtest/v400-bateria-completa.test.ts` (93 cenários × 1.000 batalhas cada = 93.000 batalhas determinísticas)
> **Resultados brutos:** `qa/v4.0/resultados-bateria-completa-v400.json`
> **Decisão/registro:** `docs/DESIGN.md` §1.29

## 1. Como a bateria foi montada

- **Perfis-arquétipo** de Nv 1, 5 e 10 com atributos médios de progressão e equipamento intermediário: Tanque, Bruto, Especialista, Conjurador e Suporte. Perfis sem poderes de classe, sem condições/controle e sem Esquiva na simulação de rodadas; o Suporte tem 2 curas de `1d6/2d6/3d6 + Espírito` por combate.
- **Motor:** iniciativa `3d6 + Mente`, ataque `3d6 + atributo`, crítico com dois 6 (acerto automático e `+1d6`), Crítico Caótico `[6,6,6]` (ignora redução), falha crítica com dois 1, proeza `[2,2,2]`–`[5,5,5]` (acerto automático), dano mínimo 1, redução por tipo (Físico / Mágico / Psíquico-Radiante pela metade). Alvo focado no inimigo com menor PV.
- **PvE:** monstros reais do bestiário atual — Nv 1 Goblin + ataque mágico de referência; Nv 5 Gigante da Colina (físico) e Anhangá (mágico); Nv 10 Dragão Ancestral (físico) e Tau (mágico).
- **PvP:** todos os 15 confrontos únicos por nível (incluindo 5 espelhos) e 4 composições 2v2 por nível.
- **Caminho do meio (baliza):**
  - PvE solo: vitória do personagem entre **35–75%** e **3–12 rodadas**.
  - PvE grupo (4 heróis): vitória entre **55–85%** e **3–12 rodadas**.
  - PvP (duelo e equipe): vitória do lado A entre **35–65%** e **3–12 rodadas**.
  - `fora_da_faixa`: vitória <15% ou >85%, ou <2 ou >18 rodadas. `atencao`: fora da faixa central, mas dentro desses limites.
- **Limites do modelo:** ataques básicos, sem poderes ativos/passivos, sem Esquiva (testada à parte em borda), sem controle, cura de poção ou efeitos de condição; PvE solo mede o piso de ataque básico, não a mesa completa. Os números servem para **tendência e comparação**, não como previsão fechada de mesa.

## 2. Regras e cenários de borda

| Verificação | Resultado |
| :--- | :--- |
| Dano mínimo 1 | 30 − 10 = 20; 9 com Res 100 = **1**; 10 elemental com RM 20 = **1**; 10 psíquico com RM 30 (redução 15) = **1**; dano 0 continua **0** |
| Defesa sem teto | Corpo 12 + externo 10 = **32** (teto antigo daria 27); Capa de Dysenai + Proteção de Dysenai somam +10 |
| Mente × armadura de Corpo | Sem armadura de Corpo: Mente 12 + externo 10 = **32**; com armadura de Corpo: volta a Corpo 5 + externo 10 = **25** |
| Crítico / proeza contra Defesa extrema | Ataque attr 18 vs Def 32: 16,2% só por total → **18,98%** com crítico e proeza (+2,78 p.p.). Ataque attr 20 vs Def 34: mesmo 16,2% → 18,98%. Defesa alta reduz muito, mas **não zera** o acerto |
| Esquiva (borda) | Mente 10, Def 20, ataque total 22: **25,9%** de virar erro; ataque total 25: **4,6%**. Consome Reação 1×/rodada |
| Catálogo | 26 armaduras e 15 escudos; maior Defesa de item = **+5**; Tomo Guardião = `defBonus` físico 0, efeito +3 Defesa Mágica |
| Ataques dos inimigos | Nv 5 `2d6 + 7`; Elite `3d6 + 7`; Supremos `3d6 + 6 a 4d6 + 6`; Lendários `4d6 + 10` |
| Dano mínimo 1 em combate | Média de **0,69%** dos acertos na bateria (Nv 1 ≈ 2,1%; Nv 5 e Nv 10 ≈ 0%). **Não é corriqueiro** |
| Timeouts/empates | **0** empates em 93.000 batalhas; nenhum combate atingiu o limite de 100 rodadas |

## 3. Perfis usados (caminho do meio)

| Perfil | PV | Def. Física/Mágica | Res. Física/Mágica | Ataque base | Equipamento |
| :--- | :-: | :-: | :-: | :--- | :--- |
| Nv 1 Tanque | 19 | 21/15 | 3/1 | Espada Curta 1d3+10 | Couro Trabalhado + Escudo Madeira |
| Nv 1 Bruto | 19 | 20/15 | 2/1 | Martelo de Guerra 2d3+11 | Couro Simples |
| Nv 1 Especialista | 15 | 21/15 | 1/1 | Rapieira 1d3+10 | Colete de Couro Leve + Broquel Leve |
| Nv 1 Conjurador | 13 | 15/20 | 1/2 | Rajada Mística 1d3+9 | Túnica do Acólito |
| Nv 1 Suporte | 14 | 16/20 | 1/2 | Chama Sagrada 1d3+9 | Vestes de Linho Consagrado |
| Nv 5 Tanque | 23 | 24/15 | 5/1 | Espada de Guerra 1d3+13 | Cota de Malha + Escudo Torre |
| Nv 5 Bruto | 23 | 22/15 | 4/1 | Machado do Carrasco 3d3+11 | Brúnea |
| Nv 5 Especialista | 18 | 24/15 | 1/1 | Rapieira 1d3+11 | Manto Noturno + Broquel Leve |
| Nv 5 Conjurador | 16 | 15/25 | 1/3 | Rajada Mística 2d3+10 | Manto Arcano + Tomo Guardião |
| Nv 5 Suporte | 17 | 16/23 | 1/2 | Chama Sagrada 2d3+10 | Manto do Estudioso |
| Nv 10 Tanque | 30 | 28/15 | 8/1 | Espada de Guerra 1d3+15 | Placas + Escudo de Batalha |
| Nv 10 Bruto | 30 | 25/15 | 7/1 | Machado de Guerra Rúnico 3d3+14 | Placas |
| Nv 10 Especialista | 24 | 27/15 | 1/1 | Punhal Sombrio 1d3+14 | Traje do Véu + Broquel Leve |
| Nv 10 Conjurador | 21 | 15/29 | 1/3 | Rajada Mística 3d3+12 | Vestimenta do Arquimago + Tomo Guardião |
| Nv 10 Suporte | 22 | 16/25 | 2/3 | Chama Sagrada 2d3+13 | Hábito do Penitente |

## 4. PvE

### 4.1 Solo — personagem × monstro de mesmo nível

Valores: **taxa de vitória (rodadas médias)**; acertos do personagem / do monstro no JSON.

| Perfil | Nv 1 físico | Nv 1 mágico | Nv 5 físico | Nv 5 mágico | Nv 10 físico | Nv 10 mágico |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Tanque | 99,5% (2,1) | 99,3% (2,1) | 37,6% (6,1) | 0,9% (2,5) | 0,0% (4,6) | 0,0% (2,3) |
| Bruto | 99,6% (2,0) | 99,4% (2,0) | 14,3% (4,0) | 1,7% (2,5) | 0,0% (3,1) | 0,0% (2,3) |
| Especialista | 99,4% (2,1) | 99,3% (2,2) | 5,4% (4,8) | 0,1% (2,2) | 0,0% (2,5) | 0,0% (2,2) |
| Conjurador | 97,6% (2,1) | 99,1% (2,1) | 0,1% (1,9) | 24,5% (6,1) | 0,0% (1,8) | 0,0% (3,9) |
| Suporte | 98,9% (2,5) | 99,0% (2,2) | 0,2% (3,6) | 35,2% (6,3) | 0,0% (3,3) | 0,0% (4,4) |

**Leitura:** o PvE solo é binário por construção — no Nv 1 o herói atropela (≈99% em ~2 rodadas); no Nv 5 sobrevivem apenas os perfis com Defesa Física alta contra golpe físico, enquanto conjurador/suporte morrem em ~2 rodadas para o Gigante; no Nv 10 nenhum perfil básico vence sozinho Dragão ou Tau. Isso é esperado para um jogo de grupo: **PvE solo não deve ser a baliza principal** e sim o grupo abaixo.

### 4.2 Grupo (4 heróis: Tanque + Especialista + Conjurador + Suporte)

| Nível | Encontro | Vitória | Rodadas | Acerto grupo/monstro | DPR grupo/monstro | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Nv 1 | Goblin + ataque mágico ref. | **100,0%** | 1,3 | 92,5% / 47,5% | 28,2 / 1,7 | fora (trivial) |
| Nv 5 | Gigante da Colina + Anhangá | **81,6%** | 7,0 | 79,7% / 62,0% | 11,8 / 11,3 | **equilibrado** |
| Nv 10 | Dragão Ancestral + Tau | **0,0%** | 5,6 | 81,8% / 81,6% | 9,1 / 26,3 | **fora (letal)** |
| Nv 1 | Goblin (chefe único) | 100,0% | 1,0 | 93,3% / 87,3% | 18,3 / 1,2 | fora (trivial) |
| Nv 5 | Gigante da Colina (chefe único) | 99,9% | 3,3 | 80,3% / 91,4% | 14,9 / 11,5 | fora (fácil) |
| Nv 10 | Dragão Ancestral (chefe único) | **62,0%** | 8,8 | 80,9% / 81,6% | 11,3 / 14,6 | **equilibrado** |

**Leitura:** o ponto doce do PvE em ataque básico é **Nv 5 com dois monstros (81,6%) e Nv 10 com um chefe único (62,0%)**. Dois Supremos de Nv 10 juntos (Dragão + Tau) são **fora da faixa** (0% em ~5,6 rodadas): o grupo não tem PV/dano básico para 210 PV totais e ~26 de DPR inimigo. Um Nv 5 com chefe único fica fácil demais (99,9%), coerente com “1 monstro = fácil”; não é problema, só referência de piso.

## 5. PvP

### 5.1 Duelos por nível

Cada célula é a chance de vitória do **perfil da linha** contra o da coluna (espelho omitido; espelhos ficaram entre 48,1% e 51,9%):

**Nv 1**

| | Tanque | Bruto | Especialista | Conjurador | Suporte |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Tanque | — | 57,9% | 60,7% | **54,8%** | 56,8% |
| Bruto | 42,1% | — | 50,3% | **93,0%** | **92,8%** |
| Especialista | 39,3% | 49,7% | — | **67,4%** | 62,3% |
| Conjurador | **45,2%** | **7,0%** | **32,6%** | — | 33,5% |
| Suporte | 43,2% | **7,2%** | 37,7% | 66,5% | — |

**Nv 5**

| | Tanque | Bruto | Especialista | Conjurador | Suporte |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Tanque | — | 69,1% | 72,5% | **57,9%** | 61,9% |
| Bruto | 30,9% | — | 48,1% | **81,1%** | **90,3%** |
| Especialista | 27,5% | 51,9% | — | **72,7%** | 65,8% |
| Conjurador | **42,1%** | **18,9%** | **27,3%** | — | 52,8% |
| Suporte | 38,1% | **9,7%** | 34,2% | 47,2% | — |

**Nv 10**

| | Tanque | Bruto | Especialista | Conjurador | Suporte |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Tanque | — | 78,9% | 77,9% | **50,0%** | 51,9% |
| Bruto | 21,1% | — | 53,0% | **60,7%** | 55,8% |
| Especialista | 22,1% | 47,0% | — | **79,0%** | 72,2% |
| Conjurador | **50,0%** | **39,3%** | **21,0%** | — | 61,4% |
| Suporte | 48,1% | 44,2% | 27,8% | 38,6% | — |

**Leitura:** os duelos seguem um padrão de **pedra-papel-tesoura** e são muito rápidos quando um conjurador enfrenta um corpo a corpo (1–2 rodadas, ~91–94% de acerto dos dois lados): o conjurador tem Defesa Física baixa e PV baixo, então morre em 1–2 golpes; em compensação, suas magias também derrubam o alvo rápido. Os espelhos são justos (desvio máximo ~1,9%). Tanque × Conjurador oscila de 54,8% no Nv 1 a 50,0% no Nv 10 — o jogo de iniciativa decide. **Fora da faixa:** 12 de 45 duelos, concentrados em conjurador/suporte contra Bruto/Especialista. **Atenção:** 10 de 45. **Equilibrados:** 23 de 45.

### 5.2 Equipes 2v2

| Nível | Composição | Lado A × Lado B | Vitória A | Rodadas | Status |
| :--- | :--- | :--- | :---: | :---: | :---: |
| Nv 1 | controle | Tanque+Conjurador × Bruto+Especialista | 29,2% | 4,0 | atenção |
| Nv 1 | misto | Tanque+Suporte × Bruto+Conjurador | 39,4% | 3,8 | equilibrado |
| Nv 1 | pressão | Especialista+Conjurador × Tanque+Suporte | 39,7% | 4,7 | equilibrado |
| Nv 1 | espelho | Tanque+Conjurador × Tanque+Conjurador | 49,7% | 5,0 | equilibrado |
| Nv 5 | controle | Tanque+Conjurador × Bruto+Especialista | 29,5% | 7,3 | atenção |
| Nv 5 | misto | Tanque+Suporte × Bruto+Conjurador | 57,8% | 5,7 | equilibrado |
| Nv 5 | pressão | Especialista+Conjurador × Tanque+Suporte | 21,1% | 7,3 | atenção |
| Nv 5 | espelho | Tanque+Conjurador × Tanque+Conjurador | 49,8% | 8,6 | equilibrado |
| Nv 10 | controle | Tanque+Conjurador × Bruto+Especialista | 41,7% | 13,4 | atenção |
| Nv 10 | misto | Tanque+Suporte × Bruto+Conjurador | 78,3% | 8,8 | atenção |
| Nv 10 | pressão | Especialista+Conjurador × Tanque+Suporte | 17,2% | 10,4 | atenção |
| Nv 10 | espelho | Tanque+Conjurador × Tanque+Conjurador | 53,6% | 16,4 | atenção |

**Leitura:** PvP em equipe é bem mais estável que duelos (0 fora da faixa; 5 equilibrados; 7 em atenção), com espelhos ~50% e rodadas de 3,8 a 16,4. Ainda há vantagem de composições com Bruto/Especialista sobre conjuradores, e o Nv 10 espelho passa de 12 rodadas. Nada aqui justifica mexer em números-base sem testar poderes/Esquiva.

## 6. Resumo geral e leitura pelo caminho do meio

| Grupo | Equilibrados | Atenção | Fora da faixa |
| :--- | :---: | :---: | :---: |
| PvE solo (30) | 2 | 1 | 27 |
| PvE grupo 2 monstros (3) | 1 | 0 | 2 |
| PvE grupo chefe único (3) | 1 | 0 | 2 |
| PvP duelos (45) | 23 | 10 | 12 |
| PvP equipes (12) | 5 | 7 | 0 |
| **Total (93)** | **32** | **18** | **43** |

- **Sem empates, sem timeouts, mínimo 1 raro:** 0 empates; média de 0,69% dos acertos no mínimo 1; tempo médio 4,9 rodadas por cenário.
- **PvE:** a baliza do meio aparece em **Nv 5 com dois monstros** (81,6%) e **Nv 10 com um chefe** (62%). O maior alerta é **Nv 10 com dois Supremos (0%)**; a leitura de caminho do meio é **não cortar os monstros de Nv 10 agora**: tratar o par de Supremos como encontro mortal/chefão duplo ou usar um Supremo + adds de menor nível, e testar com poderes/Esquiva antes de qualquer ajuste. Nv 1 é trivial em ataque básico, mas coerente com “1 monstro = fácil”; não é prioridade.
- **PvP:** o duelo básico é **curto e desigual por arquétipo** (conjurador morre em 1–2 golpes para corpos a corpo; 12/45 fora), enquanto **2v2** fica bem mais equilibrado (0 fora). Sem poderes, Esquiva e itens de controle, ainda não é base para alterar dano/HP; se PvP for modo relevante, a próxima bateria deve incluir poderes e reações antes de decidir.
- **Decisões recomendadas (caminho do meio):**
  1. **Não alterar** dano mínimo 1, teto de Defesa removido nem ataques Nv 5+ com base só nesta bateria; as regras de borda passaram e o mínimo 1 segue raro.
  2. **PvE Nv 10:** manter estatísticas e ajustar **composição de encontro** (1 Supremo + adds menores, ou par de Supremos apenas como encontro mortal), não os números-base.
  3. **PvP:** se for competitivo, investir em **poderes/reactions/equipamento** e numa bateria com Esquiva antes de mexer em HP/dano; duelos de conjurador contra corpo a corpo continuam sendo “quem age primeiro”.
  4. **Próxima rodada de QA:** incorporar poderes de classe e Esquiva na simulação de equipes e checar se Nv 10 com dois Supremos sai de 0% e se o PvP 2v2 se mantém na faixa.

## 7. Reprodução

```sh
WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-bateria-completa-v400.json npx vitest run tests/playtest/v400-bateria-completa.test.ts
npm test
npm run build
```
