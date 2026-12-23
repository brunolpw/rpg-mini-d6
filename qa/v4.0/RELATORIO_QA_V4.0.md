# Relatório de QA — Mini-d6 v4.0

> **Status:** alterações consolidadas como versão **4.0.0**.
> **Escopo:** regras de base (PV/PP Extra, rerrolagem, dano elemental natural e condições), Druida, Clérigo e Draconato.
> **Resultados brutos:** `qa/v4.0/resultados-qa-v400.json`
> **Harness:** `tests/playtest/v400-qa.test.ts` (5 testes; cálculos analíticos e Monte Carlo determinístico).

## 1. Validação automatizada

- `npm test`: **24 arquivos, 214 testes verdes** (inclui unitários, MCP, app e harness histórico v3.10).
- `WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-qa-v400.json npx vitest run tests/playtest/v400-qa.test.ts`: **5 testes verdes**, JSON gravado.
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

### 2.3 Toque Primordial (Druida) — dano médio por uso e por PP

Druida com Espírito 10/12/14; alvo com Defesa Mágica e `Res` do respectivo nível; condição de dano médio `4` no total (`1d3` turnos × `1d3` por turno), já ignorando RM/Res:

| Nível / alvo | Acerto | Toque: dano médio/uso | Toque: dano/PP | Chicote: dano médio/uso | Chicote: dano/PP |
| :--- | :---: | :---: | :---: | :---: | :---: |
| 1 — Goblin | 100% | **14,50** | 7,25 | 9,00 | **9,00** |
| 5 — Gigante da Colina | 90,7% | **10,95** | 5,48 | 7,62 | **7,62** |
| 10 — Dragão Ancestral | 90,8% | **12,67** | 6,34 | 8,59 | **8,59** |

- O Toque agora entrega mais dano **por ação** (~1,3–1,6× o Chicote) e traz condição elemental, Defesa Mágica e escolha de elemento.
- Com **2 PP**, a eficiência por PP fica em cerca de **72–81%** da do Chicote (que custa 1 PP). Ele não domina o Chicote; é uma opção de rajada/controle, não de spam. O custo caiu de 3 para 2 PP após o QA.
- Fogo, Elétrico e Veneno causam dano contínuo natural; Frio (Congelado) não causa dano, mas aplica Desvantagem em todas as rolagens e −2m. Contra alvos com Defesa Física alta, o Toque tem nicho real.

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
- O gatilho continua restrito a efeitos que já pedem teste de Corpo/teste oposto contra empurrão, derrubada ou agarrão; contra monstros que só atacam com dano, não faz nada. Nicho coerente com suporte reativo.

### 3.4 Bagas de Vida

| Grau | Frutos | Cura antiga total | Cura nova total | Cura nova/PP | Palavra Curativa (2 PP) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| NP1 | 3 | 3 | **6** | 3,0 | 2 |
| NP2 | 4 | 8 | **10** | 5,0 | 4,5 |
| NP3 | 5 | 15 | **17,5** | 8,75 | 6 |

- O salto é grande no NP1 (+100%) e moderado no NP3 (+16,7%); o custo de 1 Ação Principal para criar o lote + Ação Menor por fruto segura o uso em combate.
- Lote único, duração até o próximo descanso longo, 1 fruto = 1 ração e despertar aliado a 0 PV como Ação Menor tornam o poder atraente sem gerar estoque infinito.
- Eficiência por PP acima de Palavra Curativa fora de combate, o que é coerente com o Druida preparar recursos antes do confronto.

## 4. Draconato

### 4.1 Sopro antigo × poder natural

Valores médios por uso contra a Defesa Mágica de Goblin (Nv 1), Gigante da Colina (Nv 5) e Dragão Ancestral (Nv 10), já com `Res` descontado. O antigo também tinha +1 Corpo (PV, Defesa Física e testes), removido na v4.0.

| Arquétipo | Nv | Acerto antigo → novo | Dano antigo/uso | Dano novo/uso | Custo novo | Dano/PP | Usos aprox. por pool | Dano máx. aprox. por pool |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Marcial | 1 | 100% → 100% | 4,00 | 3,00 | 3 PP | 1,00 | 5 | 15,0 |
| Marcial | 5 | 90,6% → 83,7% | 2,72 | 2,51 | 4 PP | 0,63 | 5 | 12,6 |
| Marcial | 10 | 90,6% → 84,0% | 3,62 | 3,36 | 5 PP | 0,67 | 5 | 16,8 |
| Conjurador | 1 | 98,2% → 100% | 1,96 | 4,00 | 3 PP | 1,33 | 6 | 24,0 |
| Conjurador | 5 | 37,3% → 90,9% | 0,75 | 2,73 | 4 PP | 0,68 | 6 | 16,4 |
| Conjurador | 10 | 26,1% → 91,0% | 0,78 | 3,64 | 5 PP | 0,73 | 6 | 21,8 |

- **Conjurador (Espírito maior):** ganho enorme — usa o maior entre Corpo/Espírito no ataque e no dano (metade), acertando muito mais. O antigo respiro era quase inútil para ele.
- **Marcial (Corpo maior):** perde um pouco de acerto/dano por uso ao perder o +1 Corpo, mas ganha uso repetível (até ~5 vezes por pool aproximado), Ação Menor (pode atacar normalmente no mesmo turno), sem recarga e sem limite por combate. O dano máximo por pool é bem maior que o uso único antigo, ao custo de PP.
- O cone de 2m **acerta aliados** e cada alvo rola ataque separadamente (crítico individual). Em grupo fechado isso é um custo tático real.
- Sem a resistência elemental, o Draconato fica no formato “+0 atributo + poder extra que sobe com NP”, como o Elfo, porém com poder fixo em vez de escolhido. O poder natural tem bom desempenho, mas o +1 Corpo perdido também tira 1 PV, 1 Defesa Física e +1 em testes de Corpo — o que o QA de dano não mede.

### 4.2 Resistência elemental (avaliada e descartada)

Poder de metade do dano ao elemento escolhido, em termos de PV efetivo:

| Fração do dano recebido que é do elemento | Multiplicador de PV efetivo | Redução do dano total |
| :---: | :---: | :---: |
| 0% | 1,000× | 0% |
| 25% | 1,143× | 12,5% |
| 50% | 1,333× | 25% |
| 75% | 1,600× | 37,5% |
| 100% | 2,000× | 50% |

- Contra inimigos temáticos (Anhangá, Tau, dragões e elementais), a resistência vale muito; em campanhas sem o elemento escolhido, vale zero.
- **Decisão:** a resistência foi **descartada** como regra oficial. O Draconato permanece sem resistência elemental; a tabela acima fica apenas como registro da alternativa avaliada.

## 5. Pontos de atenção para a decisão

1. **Traço do Druida (+1 PP para o grupo por descanso curto)** é o maior candidato a ajuste se o playtest de mesa mostrar inflação de recursos. O resto do kit do Druida ficou coerente.
2. **Toque Primordial (2 PP)** fica a ~72–81% da eficiência por PP do Chicote, mas entrega mais dano por ação, condição e Defesa Mágica. É opção tática, não substitui o Chicote.
3. **Dano natural em condições** torna Em Chamas/Envenenado bem mais confiáveis contra `Res` alta e também fortalece monstros que aplicam essas condições (Cumacanga, Teju-Jagua, Hidra). A bateria não simula os monstros com essas condições em encontro completo; recomendo mesa de teste com foco em fogo/veneno.
4. **Draconato sem +1 Corpo e sem resistência** é uma troca forte para conjuradores e mediana para marciais. A resistência foi avaliada e descartada; se o Draconato marcial ficar abaixo em mesa real, reavaliar o +1 Corpo ou o custo em PP antes de reabrir a resistência.
5. **Alterações consolidadas como v4.0.0.** O relatório e os resultados brutos acompanham o commit.

## 6. Reprodução

```sh
WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v4.0/resultados-qa-v400.json npx vitest run tests/playtest/v400-qa.test.ts
npm test
npm run build
```
