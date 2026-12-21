# Playtest — Mini-d6 v3.7

> **Objetivo:** validar em mesa os pontos que a matemática não resolve sozinha: Hidra, “Ajudar”, *Reviver*, controle, visão e a distinção Vigor vs. teste de resistência.  
> **Versão testada:** v3.7 (Hidra nova) + variantes opcionais documentadas em `docs/DESIGN.md` (seção 1.9).  
> **Formato sugerido:** 1 mestre + 3–5 jogadores; 2–3 horas; 3–4 cenários por sessão.  
> **Registro:** use `FICHA_REGISTRO.md` e devolva os resultados no modelo `RESULTADOS_MODELO.md`.

---

## 1. O que estamos testando

| Hipótese | O que queremos saber | Cenário |
| :--- | :--- | :--- |
| **H1** | A Hidra de 3 cabeças é um encontro “difícil” contra grupo blindado, não um TPK nem um saco de pancada | C1 |
| **H2** | A Hidra é letal contra grupo sem armadura; o aviso da v3.6 é preciso | C2 |
| **H3** | “Ajudar” padrão torna 0 PV um contratempo heroico; a variante de alta letalidade devolve o risco | C3 |
| **H4** | *Reviver* como Ação Menor (5 PP, 1×/combate) não domina a luta contra chefe | C4 |
| **H5** | Controle com Vantagem de chefe é forte, mas não automático; o chefe perde ≤2 turnos | C5 |
| **H6** | O Gnomo no nível 15 recupera ~18% do PP, não metade | C6 |
| **H7** | O knockdown por teste oposto é tático (~1 a cada 2–3 combates), não automático | C7 |
| **H8** | Visão/escuridão e a distinção Vigor vs. teste de resistência são usáveis em mesa | C8 |

---

## 2. Pacotes de personagem

> **Aviso:** são pacotes de playtest, não builds otimizados. Os valores são médios; ajuste poderes/itens conforme a mesa. O importante é manter as funções: tanque, curandeiro, controlador e atacante.

### Nível 1

| Personagem | C/M/E | PV | PP | Def Fís | Def Mág | Ataque | Dano | Poderes-chave |
| :--- | :---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| Guerreiro | 10/6/4 | 15 | 8 | 21 | 14 | 3d6+10 | 1d3+1+10 | Escudeiro, Postura Defensiva |
| Clérigo | 6/4/10 | 10 | 16 | 16 | 20 | 3d6+10 | 1d3+10 | Curar Ferimentos, Palavra Curativa |
| Mago | 4/6/10 | 8 | 17 | 20 | 20 | 3d6+10 | 1d3+10 | Paralisia, Bola de Fogo, Escudo Arcano |
| Ladino | 6/10/4 | 9 | 8 | 16 | 14 | 3d6+10 | 1d3+1+10+1d3 | Ataque Furtivo, Golpe Oportuno |

### Nível 5

| Personagem | C/M/E | PV | PP | Def Fís | Def Mág | Ataque | Dano | Poderes-chave |
| :--- | :---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| Guerreiro | 12/7/5 | 18 | 11 | 23 | 15 | 3d6+12 | 1d3+1+12 | Escudeiro, Postura Defensiva, Crítico Aprimorado, Mestre de Armas |
| Clérigo | 7/5/12 | 13 | 19 | 17 | 22 | 3d6+12 | 1d3+12 | Curar Ferimentos, Palavra Curativa, Reviver, Arma Espiritual |
| Mago | 5/7/12 | 11 | 20 | 22 | 22 | 3d6+12 | 2d3+12 | Paralisia, Bola de Fogo, Escudo Arcano, Rajada Mística |
| Ladino | 7/12/5 | 12 | 11 | 17 | 15 | 3d6+12 | 1d3+1+12+1d3 | Ataque Furtivo, Golpe Oportuno, Agilidade, Passo das Sombras |

### Nível 6

| Personagem | C/M/E | PV | PP | Def Fís | Def Mág | Ataque | Dano | Poderes-chave |
| :--- | :---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| Guerreiro | 13/8/6 | 20 | 12 | 24 | 16 | 3d6+13 | 1d3+14 | Escudeiro, Postura Defensiva, Crítico Aprimorado, Mestre de Armas |
| Clérigo | 8/6/13 | 14 | 20 | 18 | 23 | 3d6+13 | 1d3+13 | Curar Ferimentos, Palavra Curativa, Reviver, Arma Espiritual |
| Mago | 6/8/13 | 12 | 21 | 23 | 23 | 3d6+13 | 2d3+13 (Rajada) / 2d3+14 (Bola de Fogo) | Paralisia, Bola de Fogo, Escudo Arcano, Rajada Mística |
| Ladino | 8/13/6 | 13 | 12 | 18 | 16 | 3d6+13 | 1d3+14 (+1d3 furtivo) | Ataque Furtivo, Golpe Oportuno, Agilidade, Passo das Sombras |

### Nível 10

| Personagem | C/M/E | PV | PP | Def Fís | Def Mág | Ataque | Dano | Poderes-chave |
| :--- | :---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| Guerreiro | 14/8/6 | 23 | 15 | 25 | 16 | 3d6+14 | 1d3+1+14 | Escudeiro, Postura Defensiva, Crítico Aprimorado, Mestre de Armas, Veterano, Surto de Ação |
| Clérigo | 8/6/14 | 17 | 23 | 18 | 24 | 3d6+14 | 1d3+14 | Curar Ferimentos, Palavra Curativa, Reviver, Arma Espiritual, Coluna de Chamas |
| Mago | 6/8/14 | 15 | 24 | 24 | 24 | 3d6+14 | 3d3+14 | Paralisia, Bola de Fogo, Escudo Arcano, Rajada Mística, Metamorfose |
| Ladino | 8/14/6 | 16 | 15 | 18 | 16 | 3d6+14 | 1d3+1+14+1d3 | Ataque Furtivo, Golpe Oportuno, Agilidade, Passo das Sombras, Golpe de Sorte |

### Nível 15

| Personagem | C/M/E | PV | PP | Def Fís | Def Mág | Ataque | Dano | Poderes-chave |
| :--- | :---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| Guerreiro | 15/9/7 | 26 | 18 | 26 | 17 | 3d6+15 | 1d3+1+15 | Escudeiro, Postura Defensiva, Crítico Aprimorado, Mestre de Armas, Veterano, Surto de Ação |
| Clérigo | 9/7/15 | 20 | 27 | 19 | 25 | 3d6+15 | 1d3+15 | Curar Ferimentos, Palavra Curativa, Reviver, Arma Espiritual, Coluna de Chamas |
| Mago | 7/9/15 | 18 | 28 | 25 | 25 | 3d6+15 | 3d3+15 | Paralisia, Bola de Fogo, Escudo Arcano, Rajada Mística, Metamorfose |
| Ladino | 9/15/7 | 19 | 18 | 19 | 17 | 3d6+15 | 1d3+1+15+1d3 | Ataque Furtivo, Golpe Oportuno, Agilidade, Passo das Sombras, Golpe de Sorte |

---

## 3. Cenários

**Nota de teste:** o bloco da Hidra v3.7 já começa com **1 cabeça** e cresce no ritmo ímpar/par; esta bateria usa a progressão nova. Ver `SIMULACAO_BASELINE.md`, seção 12.  
**Nota de nível:** o nível 6 é o cenário adequado para a Hidra v3.7; a simulação mostra **3,6% de TPK com Fogo** e **12,5% sem Fogo** (blindado), com ~3,7–5,0 rodadas. O nível 5 fica como stress test.

### C1 — Hidra v3.7 (1 cabeça) vs. grupo de nível 6

**Nível:** 6 (grupo) vs. Hidra 6.  
**Grupo:** pacote de nível 6: Guerreiro (Cota +6 Res, escudo +1), Clérigo (Cota +6), Mago (Escudo Arcano), Ladino (Couro +2).  
**Hidra:** 75 PV, Def Fís 19 / Mág 19, Res 9, `Atk: 2d3+2` por cabeça, **começa com 1 cabeça**; no fim de cada rodada, **ímpar cura 10 PV**, **par ganha +1 cabeça** (máx. 5; a primeira rodada é ímpar); Fogo/Ácido **durante a rodada** segura cura/crescimento; veneno meta 20, **1d3+1 turnos** (2–4), 1d3/turno; XP 15/cabeça que ela tinha ao morrer.  
**Mapa:** área aberta 10×10 m; Hidra começa a 6 m.  
**Objetivo:** derrotar a Hidra ou sobreviver 6 rodadas.  
**Medir:** rodadas, dano recebido por PC, cabeças no fim, veneno (turnos), PP gasto, downed, mortes.  
**Critério de aceite:** com Fogo/Ácido: 3–4 rodadas; 0–1 downed; TPK ~4%. Sem Fogo/Ácido: 5–6 rodadas; 1–2 downed; TPK ~13% (blindado). Se o grupo não tiver Fogo/Ácido, avise que é um encontro mais mortal ou use a variante `1d6+2` por cabeça.

### C2 — Hidra v3.7 (1 cabeça) vs. grupo sem armadura

**Nível:** 6 vs. Hidra 6.  
**Grupo:** mesmo pacote, mas sem armadura física (Def Fís = 10+Corpo; Mago mantém Escudo Arcano; Ladino sem couro).  
**Hidra:** igual ao C1 (v3.7: começa com 1 cabeça; cura em ímpar, cresce em par; Fogo/Ácido durante a rodada segura cura/crescimento).  
**Objetivo/medir:** igual ao C1.  
**Critério de aceite:** com Fogo/Ácido: 3–4 rodadas; 0–1 downed; TPK ~9%. Sem Fogo/Ácido: 4–5 rodadas; 2 downed; TPK ~29%. O aviso “letal sem armadura” deve parecer verdadeiro.

### C3 — Ajudar: padrão vs. alta letalidade

**Nível:** 5.  
**Grupo:** 4 PCs vs. 4 goblins (ou 1 ogre + 2 goblins).  
**Rodada 1:** force um PC a cair a 0 PV (o mestre pode direcionar ataques).  
**Padrão:** use “Ajudar” (Ação Principal, contato, automático; 1 PV).  
**Variante:** repita com a variante de alta letalidade. Teste **dificuldade 12 (branda)** e, se der, **dificuldade 15 (mais letal)**; falha = continua a 0 PV.  
**Medir:** ações gastas para reviver, risco de execução, quantas vezes “Ajudar” foi usado, sensação dos jogadores.  
**Critério de aceite:** padrão: 0 PV é contratempo, não morte; dificuldade 12: poucas falhas (Clérigo ~91%); dificuldade 15: mais tensão (Clérigo ~63%); as experiências são distintas.

### C4 — *Reviver* como Ação Menor vs. chefe

**Nível:** 10.  
**Grupo:** Clérigo + 3 PCs.  
**Chefe de teste:** 120 PV, Def Fís 22 / Mág 22, Res 10, `Atk: 3d6+6`, Espírito 17 (Vantagem em resistência contra controle).  
**Condição:** um PC morre (falha nos testes de morte) no meio da luta. O Clérigo usa *Reviver* (Ação Menor, 5 PP, 1×/combate).  
**Medir:** se o Clérigo ainda usa a Ação Principal no mesmo turno; se o chefe continua ameaçador; se o uso de *Reviver* foi decisivo ou trivial.  
**Critério de aceite:** 1 uso por combate; o chefe ainda representa risco; o jogador sente que o custo (5 PP + 1×/combate) foi justo.

### C5 — Controle vs. chefe

**Nível:** 10.  
**Grupo:** Mago (Espírito 14) + 3 PCs.  
**Chefe:** mesmo do C4 (Espírito 17, Def Mág 22, Vantagem contra controle).  
**Ação:** o Mago usa *Paralisia* (2 PP) e, se necessário, *Metamorfose* (5 PP).  
**Medir:** turnos que o chefe perdeu, testes de resistência, dano do grupo durante o controle, se o chefe usou a Vantagem.  
**Critério de aceite:** o chefe perde no máximo 2 turnos; o controle é forte, mas não decide a luta sozinho; o mestre não se sente impotente.

### C6 — Gnomo no nível 15

**Nível:** 15.  
**Personagem:** Gnomo Mago (Espírito 15, PP ~28).  
**Ação:** rodar 3 combates curtos (3–4 rodadas cada). O Gnomo usa a recuperação de 1d6+2 PP 1×/combate.  
**Medir:** PP recuperado por combate, total de magias extras, se o Gnomo ofuscou os outros.  
**Critério de aceite:** recuperação média ~5,5 PP (~18–20% do pool); o Gnomo é forte, mas não infinito.

### C7 — Knockdown do Guerreiro

**Nível:** 5.  
**Grupo:** Guerreiro com *Crítico Aprimorado* NP3 vs. 3 alvos com Corpo 10, Def 17, 30 PV.  
**Ação:** 3 combates curtos; contar críticos e knockdowns.  
**Medir:** knockdowns por combate, se o alvo perdeu ações relevantes, se o jogador achou útil.  
**Critério de aceite:** ~1–2 knockdowns em 3 combates; não é automático; é tático quando acontece.

### C8 — Visão e perícias

**Cena:** masmorra escura com uma tocha; o grupo precisa atravessar uma sala e perceber uma armadilha.  
**Personagens:** Humano, Anão e Elfo no mesmo grupo.  
**Medir:** penalidades aplicadas, se o Humano ficou inviável, se a tocha foi suficiente; e um teste de Vigor vs. um teste de resistência (veneno) para ver se a distinção ficou clara.  
**Critério de aceite:** o Humano tem uma solução (tocha, magia, item); a diferença Vigor/teste de resistência é compreendida sem discussão longa.

---

## 4. Como registrar

Use `FICHA_REGISTRO.md` para cada cenário. O mínimo:

- Rodada, ator, ação, rolagem, resultado, dano, PV/PP, condições.
- No fim: rodadas totais, downed, mortes, revives, PP gasto, impressão dos jogadores (1–5).
- Uma frase de “o que funcionou” e uma de “o que travou”.

---

## 5. O que enviar de volta

1. `FICHA_REGISTRO.md` preenchido (pode ser foto/scan ou texto).
2. `RESULTADOS_MODELO.md` com o resumo por cenário.
3. Impressões dos jogadores: o que pareceu divertido, o que pareceu injusto, o que exigiu decisão de mestre.

Com esses dados, a próxima análise consegue separar **problema de regra** de **problema de mesa** e decidir se alguma variante opcional vira regra padrão.

---

## 6. Roteiro sugerido (2h30)

| Tempo | Bloco | O que fazer |
| :--- | :--- | :--- |
| 0:00–0:15 | Briefing | Explicar o objetivo, escolher os pacotes, marcar variantes |
| 0:15–0:50 | C1 | Hidra 3 cabeças vs. grupo blindado |
| 0:50–1:20 | C3 | Ajudar padrão e, se der, a variante de alta letalidade |
| 1:20–1:50 | C5 | Controle vs. chefe |
| 1:50–2:10 | C4 ou C2 | *Reviver* ou Hidra sem armadura |
| 2:10–2:25 | C8 | Visão/perícias em uma cena rápida |
| 2:25–2:30 | Fechamento | Feedback e resumo |

Se a mesa tiver mais tempo, rode C6 (Gnomo) e C7 (knockdown) em uma segunda sessão.

---

## 7. Expectativas rápidas (para comparar com o resultado)

| Cenário | Rodadas esperadas | Dano esperado | Risco esperado |
| :--- | :---: | :---: | :--- |
| C1 — Hidra nível 6, com Fogo/Ácido | 3–4 | ~4/rodada | 0–1 downed; TPK ~4% |
| C1 — Hidra nível 6, sem Fogo/Ácido | 5–6 | ~8/rodada | 1–2 downed; TPK ~13% |
| C2 — Hidra sem armadura, com Fogo/Ácido | 3–4 | ~8/rodada | 0–1 downed; TPK ~9% |
| C2 — Hidra sem armadura, sem Fogo/Ácido | 4–5 | ~20/rodada | 2 downed; TPK ~29% |
| C3 — Ajudar padrão | 3–4 | — | 0 PV é contratempo |
| C3 — Ajudar alta letalidade | 3–4 | — | teste de Medicina cria tensão |
| C4 — Reviver | 4–6 | — | 1 uso; chefe ainda ameaça |
| C5 — Controle | 4–6 | — | chefe perde ≤2 turnos |
| C6 — Gnomo | 3 combates | — | ~5,5 PP/combate |
| C7 — Knockdown | 3 combates | — | 1–2 knockdowns |
| C8 — Visão/perícias | 1 cena | — | regras usáveis |

**Fonte dos números de C1/C2/C5/C7:** `SIMULACAO_BASELINE.md` (Monte Carlo). A simulação não substitui a mesa; use como expectativa, não como meta.

---

*Bom playtest. O objetivo não é “provar que está certo”, é descobrir onde a mesa trava.*
