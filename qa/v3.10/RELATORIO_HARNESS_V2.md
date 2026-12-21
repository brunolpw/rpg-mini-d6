# Relatório — Correções do Harness (v2)

> **Data:** 20/12/2026
> **Escopo:** aplicar todas as correções recomendadas ao harness de simulação antes de qualquer novo ajuste de classe/regra: condicionais, duração, economia de ações, cura, controle, área, suporte e composição de grupo.
> **Status:** harness corrigido e testado; **nenhuma regra oficial, código do app, manual ou MCP foi alterado nesta etapa**.
> **Artefatos:**
> - Harness: `tests/playtest/v310-balance.test.ts`
> - Resultados: `qa/v3.10/resultados-harness-v2.json`
> - Testes: `npm test` — 23 arquivos, **199 testes passando**; novo bloco de mecânicas no harness também passa.

---

## 1. O que foi corrigido no harness

| Grupo | Correção aplicada |
| :--- | :--- |
| **H0 — Paladino** | *Arma Sagrada* deixou de ser bônus/Radiante permanente. Agora é **Ação Menor, 3 PP, duração de 3 turnos**, com +1/+2/+3 de ataque e dano; a conversão de todo o dano da arma para Radiante só vale enquanto o efeito estiver ativo. *Aura de Fé* é aplicada a si e aos aliados vivos do grupo. *Impor Mãos* só cura aliados (não a si mesmo, conforme “tocando um aliado”). |
| **H0 — Druida** | *Forma Selvagem* deixou de ser automática. O Druida permanece na forma normal usando *Foice* e, por heurística, só transforma quando está com **PV ≤ 50%** (recurso defensivo; consome Ação Principal; respeita cooldown de 1 turno). *Curar Ferimentos* só cura aliados (não a si mesmo, conforme “aliado tocado”). |
| **H0 — Ladino** | *Ataque Furtivo* deixou de ser aplicado sempre em PvE 1v1. Ficou condicional: **desligado em duelos 1v1 sem aliado/Vantagem** (PvP e PvE solo) e **ligado em grupo** quando existe outro aliado vivo. O erro de +1d3 fixo no perfil foi removido. |
| **H1 — Ladino** | Passou a modelar *Golpe Oportuno* (ataque adicional de Ação Menor, sem Ataque Furtivo, custo 2/1/1 PP e +1 de ataque no NP3), *Agilidade* (2 Ações Principais por rodada, custo 4/3/3 PP) e *Esquiva Sobrenatural* (Reação 1×/rodada, metade do dano físico por 2 PP; no NP3, dano a 0 1×/combate). |
| **H1 — Bardo** | Novas opções de ataque: *Acorde Ressonante* (`1d6 / 1d6+1 / 2d6` sônico) e *Onda Trovejante* em área (`1d6 / 1d6+1 / 2d6`). Suporte: *Palavra Curativa* (Ação Menor, cura aliado), *Palavras Cortantes* (Reação que reduz o dano de um aliado em `1d3 / 1d6 / 1d6+2`) e *Inspiração Bárdica* (Ação Menor, +`1d3 / 1d3+1 / 1d6` no próximo ataque de um aliado). |
| **H1 — Druida / Clérigo / Paladino** | Cura básica modelada: *Curar Ferimentos* do Druida (`Espírito + 1d3/2d3/3d3`), *Curar Ferimentos* do Clérigo (`Espírito + 1d6/2d6/3d6`) e *Impor Mãos* do Paladino (`Espírito + 1d3/2d3/3d3`), todas com custo de 2 PP. |
| **H1 — Mago / Clérigo** | Controle: *Paralisia* do Mago (2 PP, teste de Espírito do alvo contra `12 + Espírito` do conjurador, até 2 turnos de paralisia, uma tentativa por combate). Área: *Bola de Fogo* do Mago e *Onda de Trovão* do Clérigo, com uma rolagem de ataque e dano contra todos os inimigos vivos quando há 2+ alvos. |
| **H1 — Ranger** | Companheiro (Mestre das Feras) permaneceu e agora sofre reações normais de defesa do alvo. |
| **H2 — Grupo e contexto** | Nova **Equipe B (Paladino, Bardo, Druida, Mago)** além da Equipe A (Guerreiro, Clérigo, Mago, Ladino), totalizando 30 encontros por cenário (1×, 2× e 4× por monstro, dois monstros em Nv 5/10). Aura de Fé do Paladino é recalculada a cada ação e cai se ele cair. Reações (Bardo/Ladino) resetam **1× por rodada** (corrigido bug de reset a cada turno). |

### Limitações que permanecem

- Perfis são **kits de referência completos** (poderes no rank correspondente ao nível), sem auditoria estrita de orçamento de NP — mesma convenção dos relatórios anteriores; representam um **teto de kit**, não uma build otimizada.
- Não foram modelados: posicionamento/mapa, cobertura, terreno, condições, concentração com teste de dano, efeitos contínuos (veneno/fogo), habilidades especiais dos monstros, itens consumíveis/poções além das curas de classe, e poderes de utilidade/social.
- Ações em área assumem que todos os inimigos vivos estão na área; controle simplificado (Paralisia com cap de 2 turnos e uma tentativa por combate; sem imunidade/reaplicação).

---

## 2. Resultados — PvP round-robin (300 duelos por par)

### Médias por classe — v3.10 final

| Classe | Nv 1 | Nv 5 | Nv 10 |
| :--- | ---: | ---: | ---: |
| Bárbaro | 72,4% | 60,0% | 38,1% |
| Guerreiro | **76,7%** | 72,0% | 56,6% |
| Paladino | 70,5% | 63,4% | **87,3%** |
| Mago | 41,7% | 52,0% | 59,4% |
| Druida | 31,6% | 17,9% | 17,4% |
| Clérigo | 22,6% | 62,0% | 75,7% |
| Ladino | 73,4% | **72,5%** | 65,3% |
| Ranger | 33,0% | 36,0% | 29,4% |
| Bardo | 28,1% | 14,2% | 20,9% |

| Métrica | v3.9 corrigida (Nv 1/5/10) | v3.10 final (Nv 1/5/10) |
| :--- | :---: | :---: |
| `spread` (maior − menor) | 0,615 / 0,600 / 0,638 | **0,540 / 0,582 / 0,698** |
| Rodadas médias | 2,8 / 3,3 / 3,7 | 3,3 / 3,3 / 3,7 |

### Comparação com o harness anterior (v1)

| Classe / Nv 10 | Harness v1 | Harness v2 | Leitura |
| :--- | ---: | ---: | :--- |
| Paladino | 92,6% | 87,3% | Cai um pouco, mas **continua outlier** |
| Ladino | 10,8% | **65,3%** | Deixa de ser piso; vira top 3 |
| Druida | 33,0% | 17,4% | Cai ao remover transformação forçada e cura própria |
| Bardo | 36,5% | 20,9% | Cai relativamente quando os demais ganham reações/ações |
| Clérigo | 69,9% | 75,7% | Sobe com cura/área modeladas |
| Mago | 43,0% | 59,4% | Sobe com Paralisia e padrão de escolha de ação |

---

## 3. Resultados — PvE 1v1 e grupo

### PvE 1v1 — vitória média

| Nível | v3.9 corrigida | v3.10 final |
| :---: | ---: | ---: |
| 1 | 99,6% | 99,6% |
| 5 | 50,6% | 45,6% |
| 10 | 1,6% | **13,2%** |

Por classe na v3.10 final:

| Classe | Nv 5 | Nv 10 |
| :--- | ---: | ---: |
| Bárbaro | 55,4% | 7,0% |
| Guerreiro | 52,1% | 24,1% |
| Paladino | 72,0% | 22,5% |
| Mago | 19,4% | 0% |
| Druida | 29,3% | 0% |
| Clérigo | 91,9% | 49,2% |
| Ladino | 74,9% | 14,5% |
| Ranger | 14,1% | 1,7% |
| Bardo | 1,0% | 0% |

### PvE em grupo — encontros-chave (vitória / rodadas / sobreviventes)

| Nível e encontro | v3.10 Equipe A | v3.10 Equipe B (suporte) |
| :--- | :---: | :---: |
| Nv 5 — 4× Gigante da Colina | 99,0% / 4,6 / 3,5 | 73,0% / 8,0 / 2,2 |
| Nv 5 — 4× Anhangá | 89,0% / 4,4 / 2,7 | 95,5% / 5,5 / 3,3 |
| Nv 10 — 1× Dragão Ancestral | 100% / 2,9 / 4,0 | 100% / 3,9 / 3,9 |
| Nv 10 — 2× Dragão Ancestral | 100% / 5,1 / 3,7 | 97,5% / 7,7 / 3,4 |
| Nv 10 — 4× Dragão Ancestral | **49,0%** / 12,3 / 1,3 | 4,0% / 7,8 / 0,1 |
| Nv 10 — 2× Tau | 98,5% / 5,5 / 3,5 | 99,0% / 6,9 / 3,7 |
| Nv 10 — 4× Tau | 2,0% / 6,0 / 0,1 | **29,0%** / 9,1 / 0,9 |

**Leitura:** ao modelar área, cura e ações extras, o grupo com kits completos passa a vencer com folga encontros que antes pareciam letais — inclusive 2× Dragão de Nv 10 e o 4× Gigante de Nv 5. O 4× Dragão continua sendo um teste duro no grupo base (49%) e quase TPK na Equipe B (4%), enquanto o 4× Tau é mais favorável à Equipe B (29%). Isso mostra que as conclusões antigas de “Nv 5 trivializado pelo cenário A” e “Nv 10 impossível” eram, em boa parte, **artefato de harness sem cura/área/reações**.

---

## 4. Reavaliação das classes citadas

### Paladino

- **Persiste como problema no Nv 10:** 87,3% no PvP, contra 75,7% do Clérigo e 65,3% do Ladino; `spread` de 0,698. No Nv 1 (70,5%) e Nv 5 (63,4%) deixou de ser outlier após a correção de *Impor Mãos* (não pode curar a si mesmo), *Arma Sagrada* ativável e duração.
- Continua muito forte no PvE (72,0% no Nv 5 e 22,5% no Nv 10).
- **Conclusão:** o problema de Nv 10 é real e não foi causado só pelo harness. Ainda assim, como *Arma Sagrada* dura 3 turnos, pode ser reaplicada como Ação Menor por 3 PP e cobre quase todo combate; *Aura de Fé* NP3 dá +3 DefM a si e aos aliados. Próximo passo: revisar a interação **Arma Sagrada NP3 Radiante + Aura de Fé + atributos** (e não apenas a ativação).

### Ladino

- **Mudou de piso para top 3:** 73,4% / 72,5% / 65,3% no PvP v3.10 (antes 33,9% / 20,9% / 10,8% no harness v1). No PvE: 74,9% no Nv 5 e 14,5% no Nv 10 (antes 1,8% e 0%).
- Motivo: *Golpe Oportuno*, *Agilidade* e *Esquiva Sobrenatural* são muito relevantes; mesmo **sem Ataque Furtivo em 1v1**, o Ladino vence pela combinação de ação extra + ataque extra + redução de dano físico. Em grupo, o Ataque Furtivo volta a ficar ativo quando há aliado vivo.
- **Conclusão:** a “fraqueza do Ladino” era artefato de harness. Agora o risco é o oposto: verificar se o custo em PP e a ação de *Golpe Oportuno*/*Agilidade* estão sendo bem aplicados em mesa (é um burst alto, mas custa 6 PP por rodada no Nv 1, 4 PP no Nv 5/10). Próximo passo: auditoria de NP/builds e teste de mesa, não buff.

### Bardo

- **Continua no piso:** 28,1% / 14,2% / 20,9% no PvP v3.10; PvE de Nv 5 em **1,0%** e Nv 10 em 0%. Mesmo com *Acorde Ressonante*, *Onda Trovejante*, *Zombaria Viciosa*, *Lâmina Dançante*, cura e reação modeladas.
- **Explicação:** em 1v1 o Bardo não tem aliados para *Palavra Curativa*, *Palavras Cortantes* ou *Inspiração Bárdica*; sobram apenas os ataques, com dados baixos e atributos frágeis. Em grupo (Equipe B) o suporte funciona, mas o desempenho do time é puxado por Paladino/Mago.
- **Conclusão:** o piso de dano/sobrevivência em combate solo é real, mas parte do valor da classe só aparece em grupo. Antes de buffar, testar composições com Bardo e medir contribuição marginal (com/sem Bardo); ainda assim, o Bardo precisa de algo que o torne relevante fora do suporte puro (dano ou defesa).

### Druida

- **Continua baixo:** 31,6% / 17,9% / 17,4% no PvP v3.10; PvE Nv 5 em 29,3% e Nv 10 em 0%.
- **Explicação:** a transformação deixou de ser forçada (bom), mas a *Forma Selvagem* não soma Espírito no dano e só é usada como defesa quando PV cai a 50%; *Curar Ferimentos* não pode curar a si mesmo (texto “aliado tocado”), então em 1v1 o Druida não tem sustentação própria. Seu kit modelado (Foice + cura em aliado + forma defensiva) fica sem controle/área (Enredar/Convocar Relâmpagos não modelados) e sem o dano de formas contra alvos com RF.
- **Conclusão:** o piso em 1v1 persiste e é parcialmente estrutural (classe híbrida de suporte), mas o harness ainda não modela as principais ferramentas de controle/área/aliado da classe. Próximo passo: incluir *Enredar*, *Convocar Relâmpagos* e *Líder da Matilha* (e decidir se *Curar Ferimentos* pode ser autoaplicado) antes de concluir sobre buffs.

---

## 5. Conclusão e próximos passos

1. **Paladino Nv 10** continua outlier mesmo com ativação/duração corrigidas → agora é um problema real de regra/build, não de harness.
2. **Ladino** não é mais classe fraca; com o kit completo é top 3 no PvP e forte no PvE de Nv 5. Reavaliar balanceamento caso o objetivo seja conter burst.
3. **Bardo** e **Druida** seguem fracos em 1v1/PvE solo; Bardo só existe como suporte e Druida depende de aliados/controle não modelado.
4. **Grupo:** com cura/área/reações, encontros de Nv 5 e o 2× Dragão de Nv 10 ficam bem mais fáceis que o estimado no harness v1; o 4× Dragão ainda é o teste extremo.
5. **Nova rodada necessária:** auditar builds com orçamento real de NP e modelar controle/área restantes do Druida (e Bardo) antes de decidir qualquer nerf/buff definitivo.
