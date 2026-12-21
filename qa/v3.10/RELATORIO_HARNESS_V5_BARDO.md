# Relatório — Harness v5: controle do Bardo e ajustes ainda na v3.10

> **Data:** 21/12/2026
> **Escopo:** aplicar oficialmente apenas *Zombaria Viciosa* `1d3+2 / 2d3+2 / 3d3+3` e ampliar o harness para medir o controle oficial do Bardo, incluindo PvP de equipe 4v4.
> **Decisões mantidas:** Radiante/Psíquico continuam usando metade da Resistência Mágica; *Forma Selvagem* não soma Corpo; *Curar Ferimentos* não cura o próprio conjurador; demais regras da v3.10 inalteradas.
> **Status:** regra oficial da Zombaria aplicada ainda na **v3.10.0** (sem bump de versão) e documentação/app/MCP/testes sincronizados.
> **Artefatos:**
> - Regra oficial: `docs/mini-d6.md`, `docs/DESIGN.md`
> - Harness: `tests/playtest/v310-balance.test.ts`
> - Resultados: `qa/v3.10/resultados-harness-v5-bardo.json`
> - Relatório anterior: `qa/v3.10/RELATORIO_HARNESS_V4_PROPOSTA.md`
> - `npm test`: 23 arquivos, **203 testes passando** (harness com 5 testes)
> - `npm run build`: concluído.

---

## 1. Aplicação oficial na v3.10

| Item | Alteração |
| :--- | :--- |
| **Zombaria Viciosa** | Dano passa a `1d3+2` (NP1) / `2d3+2` (NP2) / `3d3+3` (NP3); mantém custo 1 PP e Desvantagem no próximo ataque. |
| **Radiante/Psíquico** | Mantida a regra de metade da Resistência Mágica (não foi adotada a RM cheia testada na proposta anterior). |
| **Forma Selvagem** | Mantida sem somar Corpo ao dano. |
| **Curar Ferimentos** | Mantida a restrição de cura apenas em aliados. |
| **Versão** | Mantida `3.10.0` em `package.json`, `package-lock.json`, manual, README, app, prompts, MCP e testes. |

`docs/DESIGN.md` ganhou a seção **1.21 Ajustes complementares da v3.10** e a entrada correspondente no changelog **v3.10**. O MCP foi regenerado (`npm run mcp:data`).

---

## 2. O que entrou no harness v5

### 2.1 Controle oficial do Bardo

| Poder | Modelagem no harness |
| :--- | :--- |
| **Zombaria Viciosa** | Além do dano, o acerto aplica **Desvantagem no próximo ataque** do alvo (consumida na próxima rolagem de ataque; cancelada por Vantagem conforme regra geral de Vantagem/Desvantagem). A IA valoriza o dano evitado ao escolher o ataque. |
| **Acorde Ressonante** | Ao acertar, o alvo testa **Corpo contra `12 + Espírito`**; se falhar, sofre `-2` de Resistência Física até o fim do próximo turno dele. A redução efetiva é usada em todo cálculo de dano físico e a penalidade expira no fim do turno do alvo. |
| **Distorção Sonora** | Custa **2 PP**, alvo testa **Espírito contra `12 + Espírito`**; se falhar fica **Atordoado** por 1/2/2 turnos (NP1/NP2/NP3, máximo 2), com novo teste no fim de cada turno. Atordoado perde Ação e Reação. Aplica intervalo mínimo de 1 turno do alvo e imunidade de 1 turno ao passar no teste. No NP3 causa também `1d3 + Espírito` sônico. |
| **IA do Bardo** | Compara o valor esperado de Distorção Sonora (dano evitado do inimigo + dano sônico do NP3) com o melhor ataque; usa controle quando vale mais que atacar. |

### 2.2 PvP de equipe 4v4

- Novo confronto **Equipe A (Guerreiro, Clérigo, Mago, Ladino) × Equipe B (Paladino, Bardo, Druida, Mago)** por nível, com **500 duelos** por nível.
- Mede vitória de cada equipe, rodadas e sobreviventes médios; a IA do Bardo usa cura menor, Inspiração, Zombaria/Acorde e Distorção também em grupo.

### 2.3 Testes novos (5º bloco do harness)

- v3.10 + ajustes do Bardo mantém RM pela metade, Forma sem Corpo e valores oficiais da Zombaria.
- Clérigo e Paladino NP3 não perdem dano em relação à v3.10.
- Zombaria aplica Desvantagem e consome no ataque seguinte do alvo.
- Acorde aplica `-2 RF`, altera redução efetiva e expira no fim do turno do alvo.
- Distorção: Atordoado, perda de turnos, imunidade/intervalo de 1 turno e dano sônico no NP3; IA escolhe controle contra alvo perigoso.
- PvP de equipe tem 3 resultados por cenário (Nv 1/5/10).

### 2.4 Limitações ainda fora do modelo

- **Encantador:** o manual não define uma meta numérica para o teste de Mente do 1º turno; não foi modelado para não inventar regra.
- **Invisibilidade, Sono, Padrão Hipnótico, Sugestão, Truque de Palco, Contracanto, Melodia Revigorante e Onda Trovejante (posicionamento/empurrão):** continuam fora do harness ou sem efeito de posição; o controle modelado cobre o núcleo do PvP (Zombaria, Acorde e Distorção).
- O harness segue sendo white-room, sem posicionamento/cobertura e com perfis de referência sem auditoria estrita de orçamento de NP.

---

## 3. Resultados — Bardo no PvP 1v1

### 3.1 Comparação principal (300 duelos por confronto)

| Nível | v3.10 (harness v5) | **v3.10 + ajustes do Bardo** | Δ | Posição na tabela (v3.10 + Bardo) |
| :---: | :---: | :---: | :---: | :--- |
| 1 | 27,2% | **29,6%** | +2,4 p.p. | 8º de 9 (à frente só do Clérigo 23,9%) |
| 5 | 29,0% | **33,9%** | +4,9 p.p. | 7º de 9 (à frente de Druida 20,0% e Ranger 27,4%) |
| 10 | 45,2% | **48,2%** | +3,0 p.p. | 6º de 9 (à frente de Druida 19,0%, Ranger 23,5% e Bárbaro 28,8%) |

### 3.2 Efeito de modelar o controle (referência histórica)

No harness v4 (antes de modelar o controle), o Bardo v3.10 tinha **28,1% / 14,5% / 19,2%** no PvP Nv 1/5/10. Com o modelo de controle do harness v5 (ainda sem o `+2/+2/+3`), o Bardo v3.10 já vai para **27,2% / 29,0% / 45,2%**. Ou seja, o principal salto vem de **medir o controle existente** — Distorção Sonora, Desvantagem da Zombaria e `-2 RF` do Acorde —, não de dano novo. O `+2/+2/+3` aplicado na v3.10 soma ganhos adicionais de `+2,4 / +4,9 / +3,0 p.p.`.

### 3.3 Demais classes no PvP com ajustes do Bardo (deltas frente à v3.10)

| Classe | Nv 1 | Nv 5 | Nv 10 |
| :--- | :---: | :---: | :---: |
| Bárbaro | 72,0% (−0,3) | 54,2% (−1,5) | 28,8% (−0,8) |
| Guerreiro | 73,7% (−2,8) | 64,9% (−1,4) | 50,6% (+1,1) |
| Paladino | 70,1% (−0,4) | 64,8% (+1,3) | 86,8% (−0,4) |
| Mago | 42,3% (+0,6) | 49,9% (−1,4) | 57,9% (−1,1) |
| Druida | 30,8% (−0,8) | 20,0% (+0,4) | 19,0% (−0,3) |
| Clérigo | 23,9% (+1,3) | 62,1% (+0,8) | 73,5% (−0,5) |
| Ladino | 73,1% (−0,3) | 72,8% (+0,9) | 61,7% (−0,2) |
| Ranger | 34,5% (+0,3) | 27,4% (−4,0) | 23,5% (−1,0) |
| **Bardo** | **29,6% (+2,4)** | **33,9% (+4,9)** | **48,2% (+3,0)** |

- **Top 3 (v3.10 + ajustes do Bardo):** Nv 1 — Guerreiro 73,7%, Ladino 73,1%, Bárbaro 72,0%; Nv 5 — Ladino 72,8%, Guerreiro 64,9%, Paladino 64,8%; Nv 10 — Paladino 86,8%, Clérigo 73,5%, Ladino 61,7%.
- **Piso (v3.10 + ajustes do Bardo):** Clérigo 23,9% no Nv 1; Druida 20,0% no Nv 5; Druida 19,0% no Nv 10.
- **Spread:** 0,498 no Nv 1; 0,529 no Nv 5; 0,678 no Nv 10.

---

## 4. Resultados — Bardo no PvE 1v1

| Nível | v3.10 | **v3.10 + ajustes do Bardo** | Observação |
| :---: | :---: | :---: | :--- |
| 1 | 99,6% | **98,8%** | Continua trivial contra monstros de Nv 1 (variação de amostragem). |
| 5 | 1,0% | **1,4%** | Gigante da Colina 1,0%, Anhangá 1,8%. |
| 10 | 0% | **0%** | Dragão, Tau e Supremos: 0%. |

**Leitura:** o controle do Bardo compra turnos e melhora o PvP, mas **não resolve o PvE**: contra monstros de alta Defesa/Resistência e PV alto, o dano baixo do Bardo (Rapieira/Zombaria) continua insuficiente, e stun não mata. O Bardo permanece no piso do PvE nos Nv 5/10.

---

## 5. Resultados — PvP de equipe 4v4 (500 duelos por nível)

| Nível | v3.10 Equipe A / B | **v3.10 + Bardo Equipe A / B** | Sobreviventes médios (A / B) | Rodadas |
| :---: | :---: | :---: | :---: | :---: |
| 1 | 67,2% / 32,8% | **49,8% / 50,2%** | 1,5 / 1,4 | 3,1 |
| 5 | 57,0% / 43,0% | **55,4% / 44,6%** | 1,7 / 1,3 | 3,4 |
| 10 | 34,8% / 65,2% | **34,0% / 66,0%** | 0,9 / 2,0 | 4,0 |

- A Equipe B (com Bardo) ganha competitividade no Nv 1 (`32,8% → 50,2%`) e mantém paridade prática no Nv 5 (`44,6%`), enquanto no Nv 10 a Equipe B já era forte (66,0%).
- O ganho de equipe no Nv 1 é bem maior que o ganho isolado do Bardo no 1v1; em combate de grupo, a Desvantagem da Zombaria e o Atordoado da Distorção protegem aliados e geram foco de tempo, enquanto o `+2` fixo da Zombaria ajuda a fechar alvos.
- A Equipe A inclui Clérigo/Mago/Ladino/Guerreiro; a Equipe B inclui Paladino/Druida/Mago/Bardo. O resultado de equipe mistura o efeito do Bardo com o Paladino e o Druida do mesmo grupo, então não deve ser lido como contribuição isolada do Bardo.

---

## 6. Conclusão

1. **O Bardo estava sub-representado no harness:** só de modelar o controle oficial (Distorção, Desvantagem da Zombaria, `-2 RF` do Acorde) os números de PvP sobem de 14,5% para 29,0% no Nv 5 e de 19,2% para 45,2% no Nv 10, mesmo antes do ajuste de dano. A tese de “controlador de campo” se confirmou nos números.
2. **Os ajustes do Bardo aplicados na v3.10 com `1d3+2 / 2d3+2 / 3d3+3` são moderados e coerentes:** levam o Bardo a 29,6% / 33,9% / 48,2% no PvP 1v1 e ajudam a Equipe B no PvP de grupo, sem tocar nas demais classes nem reabrir RM/Forma Selvagem.
3. **O Bardo ainda não é um combatente de PvE:** o piso no PvE (1,4% no Nv 5; 0% no Nv 10) permanece; isso é esperado para um controlador/suporte em duelo solo contra monstros de alta resistência.
4. **Ainda há controle fora do harness** (*Encantador*, *Invisibilidade*, *Sono*, *Padrão Hipnótico*, *Sugestão*, *Truque de Palco*, posicionamento/empurrão). Se o objetivo for continuar refinando o Bardo, a próxima discussão deve ser sobre quais desses efeitos entram no modelo — sem aumentar dano bruto de novo.

---

## 7. Validação

- `npx vitest run tests/playtest/v310-balance.test.ts` → **5 testes passando**.
- `WRITE_PLAYTEST_RESULTS=1 PLAYTEST_OUTPUT=qa/v3.10/resultados-harness-v5-bardo.json npx vitest run tests/playtest/v310-balance.test.ts` → resultados gravados.
- `npm test` → 23 arquivos, **203 testes passando**.
- `npm run build` → MCP regenerado, TypeScript e build Vite concluídos.
