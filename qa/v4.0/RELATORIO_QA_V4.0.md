# Relatório de QA — Mini-d6 v4.0

> **Status:** alterações aplicadas como versão **4.0.0**, incluindo os ajustes pós-QA (Defesa por Mente, Esquiva como Reação, teste no Toque Primordial e Draconato a 3 PP fixos).
> **Escopo:** regras de base (PV/PP Extra, rerrolagem, dano elemental natural e condições), Druida, Clérigo e Draconato.
> **Resultados brutos:** `qa/v4.0/resultados-qa-v400.json`
> **Harness:** `tests/playtest/v400-qa.test.ts` (7 testes; cálculos analíticos e Monte Carlo determinístico).

## 1. Validação automatizada

- `npm test`: **24 arquivos, 218 testes verdes**.
- `WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-qa-v400.json npx vitest run tests/playtest/v400-qa.test.ts`: **7 testes verdes**, JSON gravado.
- `npm run build`: validado ao final da bateria.

## 2. Condições e dano natural

### 2.1 Flecha de Fogo (Ranger) — Em Chamas

Dano total médio de queimadura por aplicação, comparando a regra antiga (dano mágico reduzido por `Res`, com Ação para apagar) com a nova (dano natural ignorando RM/Res, duração fixa):

| Alvo | Res | NP1 antigo → novo | NP2 antigo → novo | NP3 antigo → novo |
| :--- | :---: | :---: | :---: | :---: |
| Goblin | 3 | 1 → **2** | 2 → **4** | 2 → **8** |
| Gigante da Colina | 8 | 1 → **2** | 2 → **4** | 2 → **8** |
| Dragão Ancestral | 11 | 1 → **2** | 2 → **4** | 2 → **8** |

- A regra antiga ficava no piso mínimo de 1/turno contra alvos de `Res` alta; a nova escala de verdade e não depende de Ação para apagar.
- O ganho é relevante para o Ranger, que estava no piso de PvP/PvE no harness v3.10; ainda é um buff modesto e localizado.

### 2.2 Lâmina Venenosa (Ladino) — Envenenado

Comparação entre o teste de Corpo repetido no fim de cada turno (antigo, Mente do Ladino 9) e a duração fixa nova:

| Alvo | Corpo | Chance de passar no teste antigo | Turnos envenenado antigo (média) | Novo NP1 | Novo NP2 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Goblin | 8 | 26,0% | 3,85 | 2 | 2,5 |
| Gigante da Colina | 12 | 74,4% | 1,34 | 2 | 2,5 |
| Dragão Ancestral | 18 | 100% | 1,00 | 2 | 2,5 |

- A nova regra **não é um buff cego**: contra alvos de Corpo baixo o veneno antigo podia durar mais; contra alvos de Corpo alto a duração nova é mais confiável e previsível.
- No NP3, o dano de `1d3` por turno agora é natural e ignora RM/Res. O Ladino já era top 3 no PvP v3.10; a mudança é pequena no perfil padrão (que não usa Lâmina Venenosa), mas merece atenção em mesas de foco em veneno.

### 2.3 Toque Primordial (Druida) — 2 PP, condição com teste de Corpo

Druida com Espírito 10/12/14; alvo com Defesa Mágica, `Res` e Corpo do respectivo nível; a condição só entra se o alvo falhar no teste de **Corpo (meta 12 + Espírito)**:

| Nível / alvo | Acerto | Falha do alvo no teste | Dano médio/uso (Toque) | Dano/PP (Toque) | Dano médio/uso (Chicote) | Dano/PP (Chicote) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 — Goblin (Corpo 8) | 100% | 83,5% | **13,84** | 6,92 | 9,00 | **9,00** |
| 5 — Gigante da Colina (Corpo 12) | 90,7% | 62,9% | **9,54** | 4,77 | 7,62 | **7,62** |
| 10 — Dragão Ancestral (Corpo 18) | 90,8% | 16,2% | **9,66** | 4,83 | 8,59 | **8,59** |

- O teste de Corpo reduziu bem o poder: a condição deixou de ser garantida, e contra alvos de Corpo alto (Dragão) só entra em ~16% dos acertos.
- O Toque ainda entrega mais dano **por ação** que o Chicote (1,1–1,5×), mas a eficiência por PP caiu para ~56–77% da do Chicote. Com 2 PP e o teste, ficou uma opção tática de controle/rajada, sem dominar o Chicote.
- Fogo, Elétrico e Veneno causam dano contínuo natural quando a condição entra; Frio (Congelado) não causa dano, mas aplica Desvantagem em todas as rolagens e −2m.

## 3. Druida

### 3.1 Traço — +1 PP por descanso curto

Grupo de 4 personagens, 2 descansos curtos por dia:

| Nível | PP máximo aproximado do Druida | PP Extra/membro/dia | PP Extra/grupo/dia | Ganho relativo no pool |
| :---: | :---: | :---: | :---: | :---: |
| 1 | 20 | +2 | +8 | ~10% |
| 5 | 25 | +2 | +8 | ~8% |
| 10 | 31,5 | +2 | +8 | ~6,35% |

- É o efeito mais forte da revisão do Druida: dá recursos a **todo o grupo** sem gasto e fora de combate. O limite de 2 descansos curtos/dia e de PP máximo (excedente vira PP Extra, sem acumular da mesma fonte) contém o abuso, mas ainda é um ganho global relevante.
- Ponto para avaliar em playtest de mesa: se o grupo abusar de descansos curtos, considerar limitar a 1×/dia ou apenas ao Druida.

### 3.2 Bênção da Terra

| Grau | PP | PV Extra médio | Efeito extra |
| :---: | :---: | :---: | :--- |
| NP1 | 2 | 2 | — |
| NP2 | 2 | 3 | — |
| NP3 | 2 | 4,5 | remove Envenenado |

- 2 PP, Ação Menor, alcance 9m, 1×/combate; alvo a 0 PV é inválido; pode ser usado antes da iniciativa consumindo a Ação Menor do primeiro turno.
- Comparação: *Palavra Curativa* (2 PP, Ação Menor, 9m) cura 2 / 4,5 / 6 PV médios. A Bênção dá menos PV, mas é temp PV pré-aplicável (mitiga dano antes de cair) e retira Envenenado no NP3.
- Sem concentração e com duração até consumir: bom poder defensivo, sem sinais de abuso.

### 3.3 Raízes Guardiãs

Probabilidade de passar em um teste de Corpo (normal × Vantagem × rerrolar após falha):

| Corpo | Meta | Normal | Vantagem | Rerrolar após falha | Ganho (Vantagem) | Ganho (rerrolar) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 6 | 12 | 95,2% | 98,8% | 99,8% | +3,6 p.p. | +4,5 p.p. |
| 6 | 15 | 74,1% | 89,3% | 93,3% | +15,2 p.p. | +19,2 p.p. |
| 8 | 15 | 90,6% | 97,1% | 99,1% | +6,6 p.p. | +8,6 p.p. |
| 10 | 18 | 84,1% | 94,4% | 97,5% | +10,3 p.p. | +13,4 p.p. |

- É onde a reação de 2 PP/rodada tem mais valor: nos casos de falha próxima da média (74% → 93%). Em testes já fáceis, o ganho é pequeno.
- O gatilho continua restrito a efeitos que já pedem teste de Corpo/teste oposto contra empurrão, derrubada ou agarrão; contra monstros que só atacam com dano, não faz nada.

### 3.4 Bagas de Vida

| Grau | Frutos | Cura antiga total | Cura nova total | Cura nova/PP | Palavra Curativa (2 PP) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| NP1 | 3 | 3 | **6** | 3,0 | 2 |
| NP2 | 4 | 8 | **10** | 5,0 | 4,5 |
| NP3 | 5 | 15 | **17,5** | 8,75 | 6 |

- O salto é grande no NP1 (+100%) e moderado no NP3 (+16,7%); o custo de 1 Ação Principal para criar o lote + Ação Menor por fruto segura o uso em combate.
- Lote único, duração até o próximo descanso longo, 1 fruto = 1 ração e despertar aliado a 0 PV como Ação Menor tornam o poder atraente sem gerar estoque infinito.

## 4. Draconato — Sopro Elemental a 3 PP fixos

Valores médios por uso contra a Defesa Mágica de Goblin (Nv 1), Gigante da Colina (Nv 5) e Dragão Ancestral (Nv 10), já com `Res` descontado. O antigo também tinha +1 Corpo (PV, Defesa Física e testes), removido na v4.0.

| Arquétipo | Nv | Acerto antigo → novo | Dano antigo/uso | Dano novo/uso | Custo novo | Dano/PP | Usos aprox. por pool | Dano máx. aprox. por pool |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Marcial | 1 | 100% → 100% | 4,00 | 3,00 | 3 PP | 1,00 | 5 | 15,0 |
| Marcial | 5 | 90,6% → 83,7% | 2,72 | 2,51 | 3 PP | 0,84 | 6 | 15,07 |
| Marcial | 10 | 90,6% → 84,0% | 3,62 | 3,36 | 3 PP | 1,12 | 8 | 26,87 |
| Conjurador | 1 | 98,2% → 100% | 1,96 | 4,00 | 3 PP | 1,33 | 6 | 24,0 |
| Conjurador | 5 | 37,3% → 90,9% | 0,75 | 2,73 | 3 PP | 0,91 | 8 | 21,82 |
| Conjurador | 10 | 26,1% → 91,0% | 0,78 | 3,64 | 3 PP | 1,21 | 10 | 36,4 |

- **Conjurador (Espírito maior):** ganho enorme — usa o maior entre Corpo/Espírito no ataque e no dano (metade), acertando muito mais. O antigo sopro era quase inútil para ele.
- **Marcial (Corpo maior):** perde um pouco de acerto/dano por uso ao perder o +1 Corpo, mas ganha uso repetível, Ação Menor (pode atacar normalmente no mesmo turno), sem recarga e sem limite por combate, agora a 3 PP fixos.
- **Efeito do custo fixo em 3 PP:** a eficiência por PP sobe 33% no Grau 2 e 67% no Grau 3 em relação a 3/4/5 PP; ajuda marciais ao longo da evolução e deixa o sopro ainda mais barato para conjuradores. Monitorar o teto de dano por pool (`26,9–36,4` aprox. em Nv 10).
- O cone de 2m **acerta aliados** e cada alvo rola ataque separadamente (crítico individual). Em grupo fechado isso é um custo tático real.
- Sem resistência elemental (decisão final), o Draconato fica no formato “+0 atributo + poder natural que sobe com NP”; o +1 Corpo perdido também tira 1 PV, 1 Defesa Física e +1 em testes de Corpo.

### 4.1 Resistência elemental (avaliada e descartada)

Poder de metade do dano ao elemento escolhido, em termos de PV efetivo:

| Fração do dano recebido que é do elemento | Multiplicador de PV efetivo | Redução do dano total |
| :---: | :---: | :---: |
| 0% | 1,000× | 0% |
| 25% | 1,143× | 12,5% |
| 50% | 1,333× | 25% |
| 75% | 1,600× | 37,5% |
| 100% | 2,000× | 50% |

- Contra inimigos temáticos (Anhangá, Tau, dragões e elementais), a resistência vale muito; em campanhas sem o elemento escolhido, vale zero.
- **Decisão:** a resistência foi **descartada** como regra oficial. O Draconato permanece sem resistência elemental; a tabela fica apenas como registro da alternativa avaliada.

## 5. Frequência do piso de 1/3 (v3.8 → v4.0)

Métrica: porcentagem de acertos em que `dano original - redução < mínimo de 1/3` (o piso é forçado pela redução). Valores ilustrativos com dados reais de ataque dos monstros indicados.

| Cenário físico | Redução v3.8 → v3.9 → v3.10/v4.0 | Piso v3.8 → v3.9 → v3.10/v4.0 |
| :--- | :---: | :---: |
| Nv 1 leve — Corpo 6, sem armadura vs 1d6 | 0 → 1 → 3 | 0% → 16,7% → **50,0%** |
| Nv 1 pesado — Corpo 8, Couro Trabalhado (Res 2) vs 1d6 | 2 → 4 → 6 | 33,3% → 66,7% → **100%** |
| Nv 5 leve — Corpo 8, sem armadura vs 2d6+6 | 0 → 2 → 4 | 0% → 0% → **0%** |
| Nv 5 pesado — Corpo 10, Cota (Res 6) vs 2d6+6 | 6 → 8 → 11 | 0% → 16,7% → **83,3%** |
| Nv 10 leve — Corpo 10, sem armadura vs 4d6+3 | 0 → 2 → 5 | 0% → 0% → **0%** |
| Nv 10 pesado — Corpo 12, Placas (Res 8) vs 4d6+3 | 8 → 11 → 14 | 2,7% → 33,6% → **76,1%** |

| Cenário mágico | Redução v3.8 → v3.9 → v3.10/v4.0 | Piso v3.8 → v3.9 → v3.10/v4.0 |
| :--- | :---: | :---: |
| Nv 5 — Espírito 12 vs 2d6+5 elemental | 0 → 3 → 6 | 0% → 0% → **2,8%** |
| Nv 10 — Espírito 14 vs 4d6+3 elemental | 0 → 3 → 7 | 0% → 0% → **1,2%** |

Leitura:

- O grande salto do piso veio da **v3.10** (`floor(atributo ÷ 2)`), não da v4.0: a v4.0 mantém exatamente as mesmas reduções gerais.
- Com armadura pesada contra ataques físicos de monstros do mesmo nível, o piso é **muito frequente** (76–100%) já na v3.10. Em alvos leves ou contra dano mágico sem itens, é raro/zero.
- Isso confirma a preocupação do agente para o baseline v3.10, mas não é um efeito novo da v4.0. Se o objetivo for combate mais fluido e piso raro, a revisão deve ser própria (por exemplo, reavaliar `÷2` natural, armaduras ou dados de ataque dos monstros) e medida em harness completo de rodadas.

## 6. Impacto da Defesa por Mente e dos poderes defensivos

### 6.1 Atributo de defesa por classe

| Classe | Atributo principal | Defesa Física usa |
| :--- | :---: | :---: |
| Bárbaro, Guerreiro, Paladino | Corpo | Corpo |
| Mago, Druida, Clérigo | Espírito | Corpo |
| Ladino, Ranger, Bardo | Mente | **Mente** |

- Mago/Druida/Clérigo **não** ganham Defesa Física por Mente; Pele de Árvore e Escudo Arcano continuam com as fórmulas atuais.
- Para usar Mente, não pode usar armadura de Corpo; se usar, a base volta a ser Corpo. Escudos e armaduras de Mente/Espírito continuam permitidos.
- O teto externo de +5 vale para todos os casos; escudo entra nesse teto.

### 6.2 Exemplos de Defesa Física (antes → depois)

| Exemplo | Antes | Depois | Δ |
| :--- | :---: | :---: | :---: |
| Ladino — Mente 10, Corpo 5, sem equipamento | 15 | **20** | +5 |
| Ladino — Mente 10, Corpo 5, armadura Mente (+1) e broquel (+1) | 17 | **22** | +5 |
| Bardo — Mente 9, Corpo 4, armadura Mente (+1) e broquel (+1) | 16 | **21** | +5 |
| Ranger — Mente 10, Corpo 6, armadura Mente (+1) e broquel (+1) | 18 | **22** | +4 |
| Mago — Mente 10, Corpo 5 | 15 | 15 | 0 |
| Bárbaro — Corpo 10, Mente 5 | 20 | 20 | 0 |

- **Restrição de armadura:** o mesmo Ladino Mente 10/Corpo 5 com Brúnea (armadura de Corpo, Res 4) cai para Defesa Física **15** (usa Corpo), mantendo a resistência da armadura. Sem armadura ou com armadura de Mente, fica em 20.
- **Teto de item:** Ladino Mente 10 + Manto dos Ventos (+2) + Broquel Leve (+1) = Defesa Física **23**, mas custa 255 PO (acima dos 100 PO iniciais) e o teto externo continua +5.
- **Impacto nas classes de Mente:** ganho de +4/+5 em exemplos com Mente alta; é o principal ponto de balanceamento a testar em confrontos completos, porque Ladino e Bardo já estavam fortes no PvP v3.10.

### 6.3 Esquiva como Reação (1×/rodada)

Chance de `3d6 + Mente` superar a Defesa Física atual e, assim, substituí-la contra um ataque físico visível:

| Cenário | Chance de superar a Defesa |
| :--- | :---: |
| Ladino Mente 10, Defesa 20 | 49,6% |
| Ladino Mente 10, Defesa 22 (com itens) | 26,0% |
| Ladino Mente 10 usando armadura de Corpo (Defesa 15) | 95,2% |
| Bardo Mente 8, Defesa 18 | 49,8% |

- A Esquiva consome a Reação da rodada e concorre com Golpe de Oportunidade, Esquiva Sobrenatural, Palavras Cortantes, Contracanto, Contramágica, Raízes Guardiãs, Indomável, Sacrifício etc. Não acumula com Esquiva Sobrenatural (ambas usam Reação).
- **Interação a monitorar:** um personagem de Mente alta com armadura de Corpo tem Defesa passiva baixa, mas ainda pode usar a Reação Esquiva com Mente; no exemplo, 95,2% de chance de superar 15. Ele troca a Defesa passiva alta por redução de armadura, mas ganha uma esquiva forte por rodada. Não é quebrado automaticamente, mas deve entrar no teste de mesa.
- **Poderes/itens defensivos:** Pele de Árvore e Escudo Arcano não mudam; bônus de Pele Grossa, Baluarte, Escudeiro, Postura Defensiva, Bênção da Guarda etc. continuam limitados ao teto externo de +5. Manto dos Ventos (+2 Def e Vantagem em Esquiva) e Lâminas Gêmeas (+1 em testes de Esquiva) ficam mais valiosos com a Esquiva-Reação.

## 7. Pontos de atenção para a decisão

1. **Piso de 1/3:** o problema é real em armaduras pesadas contra ataques físicos, mas vem da v3.10 (`÷2` natural), não da v4.0. Se o grupo quiser atacar isso, fazer uma revisão própria com harness de rodadas; não misturar com o fechamento da v4.0.
2. **Mente na Defesa Física:** a regra por classe resolve o Mago e dá +4/+5 de Defesa Física para Ladino/Ranger/Bardo. O ganho é grande; validar em confrontos completos de classe, principalmente Ladino e Bardo, e acompanhar a combinação armadura de Corpo + Esquiva-Reação.
3. **Toque Primordial:** com 2 PP e teste de Corpo, a condição deixou de ser garantida e o poder ficou controlado; contra alvos de Corpo alto a condição é rara. Está justo como opção tática.
4. **Draconato:** 3 PP fixos aumentam a eficiência nos graus 2/3; ajuda marciais ao longo do tempo e deixa conjuradores ainda mais confortáveis. Continua sem resistência e sem +1 Corpo; monitorar o dano máximo por pool (`~26,9–36,4` no Nv 10).
5. **Traço do Druida (+1 PP para o grupo por descanso curto):** continua sendo o maior candidato a ajuste se a mesa inflar recursos com muitos descansos curtos.
6. **Dano natural em condições:** continua fortalecendo fogo/veneno contra `Res` alta também em monstros (Cumacanga, Teju-Jagua, Hidra); recomendo teste de mesa com foco nesses elementos.

## 8. Reprodução

```sh
WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-qa-v400.json npx vitest run tests/playtest/v400-qa.test.ts
npm test
npm run build
```
