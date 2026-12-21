# Relatório de Balanceamento — Mini-d6 v3.7

> **Data:** 02/12/2026
> **Escopo:** raças, classes, papéis e justiça de mesa.
> **Documento-base:** `docs/mini-d6.md` (v3.7.0) e `docs/DESIGN.md`.
> **Método:** probabilidade exata de 3d6 (216 resultados), críticos/falhas, redução de dano e dano mínimo; comparação “white-room” com monstros padrão do Gerador de Monstros.
> **Status:** análise concluída; **nenhuma regra foi alterada**.

---

## 1. Sumário executivo

**Veredito curto:** o Mini-d6 v3.7 é **jogável e tem nichos claros para as 9 classes**, mas **não é uniformemente justo**. Há três lacunas estruturais, quatro pontos de clareza/balanceamento e uma inconsistência de QA que distorcem a percepção de justiça.

| # | Achado | Severidade | Impacto principal |
| :--- | :--- | :---: | :--- |
| **B-01** | Lacuna de sobrevivência: tanques duram ~4,8 rodadas; Mago/Ladino/Bardo duram ~1,6–1,7 contra uma elite de nível 6 | **P1** | O jogador frágil cai quase todo combate; a “linha de frente” não protege de fato |
| **B-02** | Dano Radiante/Psíquico usa **metade da Resistência** e ignora armadura física; o Clérigo faz mais dano com 1 PP do que o Guerreiro faz de graça | **P1** | Clérigo/Paladino dominam dano e ainda curam; marciais físicos pagam a “taxa de Res” |
| **B-03** | Orçamento racial não é equivalente: Meio-Orc tem uma vida extra automática; Elfo não tem +1 atributo e depende da classe | **P1** | Combos raça × classe têm poder muito diferente (Elfo Mago vs. Elfo Bárbaro) |
| **C-01** | *Crítico Aprimorado* diz “dois 6 ou dois 5”, mas o DESIGN assume 25,93%, que só fecha com “dois dados de face 5 ou 6” | **P1 (clareza)** | O poder central do Guerreiro pode ser lido como 14,81% em vez de 25,93% |
| **C-02** | *Escudo Arcano*: a prosa diz “se usar escudo”, a tabela diz “nem armadura nem escudo” | **P1 (clareza)** | Um Mago de armadura + Escudo Arcano fica com Def 20+ e redução, quebrando o custo da classe |
| **C-03** | “Poderes somam Espírito” é uma regra geral, mas poderes de dano fixo/recorrente/invocado não dizem se somam | **P1 (clareza)** | *Arma Espiritual* pode virar 3d3+Espírito/turno; lobos/pets podem herdar o atributo do dono |
| **C-04** | *Ataque Imprudente* (Vantagem) + *Crítico Aprimorado* = **40,74%** de crítico, não 25,93%; o DESIGN diz “1 em 4” | **P2 (clareza/balanceamento)** | O “1 em 4” só vale sem Vantagem; com Vantagem, é ~1 em 2,5 |
| **Q-01** | O guia de playtest usa PV/PP abaixo da progressão das regras (ex.: Guerreiro nível 6 com 20/12 em vez de ~24/17) | **P1 (QA)** | A simulação da Hidra ficou pessimista; os TPK de 3,6%/12,5% precisam ser revalidados |
| **B-04** | Bardo tem o pior piso de dano e a pior sobrevivência; seu nicho de suporte é redundante com Clérigo/Mago | **P2** | Em campanha de combate, o Bardo depende da boa vontade da mesa |
| **B-05** | Defesa satura em níveis altos: com ataque +18/+21, Def 18 e Def 24 dão quase o mesmo acerto | **P2** | A partir do nível ~8, Defesa deixa de ser um eixo tático; armadura/Res manda |
| **B-06** | Pets e invocações (lobos do Druida, animal do Ranger) não escalam e somem no nível 6+ | **P2** | Poderes de identidade viram decoração |
| **B-07** | Descrições prometem o que a mecânica não entrega: Clérigo “linha de frente” com Def 18; Draconato “escamas espessas” sem armadura natural | **P2 (clareza)** | Expectativa frustrada na mesa |

**O que está justo (e deve ser preservado):**
- Cada classe tem um nicho: Guerreiro = tanque/suporte de ação; Clérigo = cura; Mago = controle; Ladino = perícia/burst; Ranger = dano à distância/exploração; Bardo = social/controle; Druida = flex; Bárbaro = dano/tanque; Paladino = flex sagrado.
- A economia de ações é comum a todos (1 Principal + 1 Menor + movimento + 1 Reação); não há classe com “duas fichas”.
- XP é compartilhado, inclusive com caídos; ninguém perde progressão por ter sido derrubado.
- As raças, com exceção do Elfo, seguem o orçamento “+1 atributo + 1 trait”; a maioria está na mesma faixa.
- O jogo é “swingado” por design; críticos e falhas afetam todos igualmente.

**Não encontrei P0** (regra impossível ou mesa quebrada). As correções de clareza C-01/C-02 são baratas e recomendadas antes de declarar o balanceamento fechado; C-03 precisa de uma decisão (“dano fixo soma Espírito?”). As lacunas B-01/B-02/B-03 pedem playtest, não errata imediata; Q-01 pede recálculo da simulação.

---

## 2. Metodologia e premissas

### 2.0 Como ler as notas (S/A/B/C/D)

As letras **S, A, B, C e D** usadas neste relatório são **apenas uma escala qualitativa de análise**, como um boletim. **Não são termos do Mini-d6**, não aparecem nas regras e não têm efeito mecânico. Servem para comparar raças e classes dentro deste documento.

| Nota | Nome | O que significa |
| :---: | :--- | :--- |
| **S** | **Referência** | A melhor opção do papel. Entrega sem depender de build, item ou tipo de inimigo; é o parâmetro contra o qual as outras são comparadas. |
| **A** | **Forte** | Entrega bem o papel, com pouca dependência de build, item ou tipo de inimigo. |
| **B** | **Adequada** | Entrega o papel de forma funcional, mas não é o foco da classe/raça; funciona melhor com suporte ou composição adequada. |
| **C** | **Condicionada** | Entrega pouco, ou só em condições específicas (campanha social, tipo de inimigo, item, posicionamento). É jogável, mas não é a escolha natural. |
| **D** | **Insuficiente** | Não cobre o papel; a classe/raça evita ou depende de ajuda constante. |

**Importante:** quando uma tabela usar outra escala (por exemplo, “sinergia raça × classe”), ela será escrita com palavras — **Ótima, Boa, Neutra, Fraca** — justamente para não confundir com as notas S/A/B/C/D.

Os códigos **B-01, C-02, R-03, Q-01** etc. são apenas **identificadores de achados** neste relatório; não são notas e não têm relação com a escala acima.

### 2.1 O que foi calculado

- **Acerto:** `3d6 + atributo` contra a Defesa, com:
  - **Sucesso Crítico** (dois 6) = acerto automático + 1d6;
  - **Falha Crítica** (dois 1) = erro automático;
  - **Crítico do Guerreiro** (dois dados de face 5 ou 6) = 25,93%, conforme o DESIGN.
- **Dano:** dados + bônus fixo + atributo, menos a Resistência, com o **mínimo de 1/3** do dano original (mínimo 1).
- **Sobrevivência:** PV / dano esperado por rodada de um monstro padrão, com a Defesa e a Resistência do personagem.
- **Dano por rodada (DPR):** ataque único, alvo único. Não inclui área, controle, posicionamento, cobertura, terreno, itens mágicos além da armadura, nem cura aliada.

### 2.2 Monstros de referência

Médias do **Gerador de Monstros Express** (`docs/mini-d6.md`, ~l. 1291):

| Nível | Ataque | Dano | Defesa | Res |
| :---: | :--- | :--- | :---: | :---: |
| 1 | 3d6 + 8 | 1d6 (3,5) | 10,5 | 1,5 |
| 6 | 3d6 + 14 | 3d6 + 3 (13,5) | 19,5 | 9 |
| 10 | 3d6 + 18 | 4d6 + 4 (18) | 22,5 | 11 |
| 15 | 3d6 + 21 | 4d6 + 6 (20) | 25,5 | 13,5 |

São médias, não blocos específicos. A Hidra (Def 19, Res 9) e o Dragão Ancestral (Def 23, Res 12) estão dentro dessa faixa.

### 2.3 Builds de referência

Usei os pacotes do `qa/playtest-v3.6/GUIA_PLAYTEST.md` para Guerreiro, Clérigo, Mago e Ladino; para as demais classes, projetei o mesmo padrão (primário 13, secundário 8, terciário 6 no nível 6). Armaduras: Guerreiro Cota (6) + escudo; Paladino Cota (6) + escudo; Bárbaro Brúnea (4); Clérigo Cota (6); Ladino Couro (2); Ranger Brúnea (4); Bardo Couro (2); Mago e Druida sem armadura (Escudo Arcano / Pele de Árvore).

### 2.4 Aviso sobre o guia de playtest

O guia usa PV/PP **abaixo** da progressão das regras. Exemplo: Guerreiro nível 6 com **20 PV / 12 PP**; pelas regras (15/8 no nível 1 + 3 níveis pares × 3 médio) seria **~24 PV / 17 PP**. A diferença é de ~25–40% e afeta os TPK da Hidra. Por isso, apresento as duas colunas quando importa.

---

## 3. Raças

### 3.1 Orçamento atual

| Raça | Atributo | Trait | Visão | Valor estimado |
| :--- | :--- | :--- | :--- | :--- |
| **Humano** | +1 livre | 1 Vantagem/combate em qualquer teste | normal | **Alto** |
| **Anão** | +1 Corpo | Vantagem vs. empurrão/derrubada/agarrão | escuro 6 m | **Alto para Corpo; médio para as demais** |
| **Elfo** | +0 | +1 poder ativo nível 1, melhorável por NP | penumbra como claro | **Alto para conjurador; baixo para marcial** |
| **Meio-Orc** | +1 Corpo | 1×/combate, a 0 PV fica com 1 PV | escuro 6 m | **Alto para linha de frente** |
| **Pequenino** | +1 Mente | 1×/combate rerrola ataque/esquiva/resistência falho | penumbra como claro | **Alto** |
| **Gnomo** | +1 Espírito | 1×/combate recupera 1d6 PP (escala) | penumbra como claro | **Alto para conjurador; baixo para marcial** |
| **Draconato** | +1 Corpo | Sopro 1d3 + ½ Corpo em área 2 m, 1×/combate, escala | penumbra como claro | **Alto para linha de frente** |

### 3.2 Análise por raça

**Humano — o baseline flexível.** +1 onde quiser + uma Vantagem por combate em **qualquer** teste. É a raça mais adaptável: pode colocar +1 em Corpo para PV/Defesa ou em Espírito para PP/Defesa Mágica. A Vantagem é boa em ataque, resistência ou perícia; não é tão forte quanto um rerrolar, mas nunca é desperdiçada. **Valor alto.**

**Anão — especialista, não armadilha.** +1 Corpo é ótimo para Bárbaro/Guerreiro/Paladino; a Vantagem contra manobras é situacional, e a visão no escuro é ouro em masmorras. Para Mago/Ladino/Ranger/Bardo, o +1 Corpo rende menos: no Mago é quase só PV (o Escudo Arcano usa Espírito); no Ladino/Ranger/Bardo dá PV e Defesa Física, mas não ataque/dano (eles usam Mente). Fica com sinergia **fraca**, mas ainda jogável. O DESIGN já assume que o Anão é especializado. **OK**.

**Elfo — o melhor conjurador, o pior marcial.** O +1 poder ativo é ~1 NP. Para um Mago, significa **4 poderes no nível 1** (contra 3 do Mago comum); para Druida/Clérigo, é uma opção extra valiosa. Para Bárbaro/Guerreiro/Ladino/Ranger, um poder ativo a mais não compensa o +1 atributo perdido (ataque, dano, Defesa, PV/PP). O Elfo é a única raça sem +1 atributo; isso é intencional no DESIGN, mas cria uma **variação grande por classe**. **Sinergia ótima para Mago; boa para Druida/Clérigo; fraca para marciais.**

**Meio-Orc — a vida extra.** +1 Corpo **e** 1×/combate, ao chegar a 0 PV, fica com 1 PV. É automaticamente melhor que o poder *Duro de Matar* do Guerreiro no NP1 (d6 5–6, 33%) e comparável ao NP2 (50%). Em um sistema letal, “negar uma morte” vale ~7–11 PV efetivos no nível 6, e **escala com o dano do monstro** (negar um golpe de 25 no nível 15 é enorme). É o trait racial mais forte para linha de frente. **Valor alto.**

**Pequenino — o rerrolar subestimado.** +1 Mente + rerrolar um teste de ataque/esquiva/resistência falho. Se usado em um ataque que errou, a chance de acertar no novo teste é a própria chance de acerto (~88% no nível 6), então o valor esperado é ~um acerto extra (~8–10 dano) **ou** negar uma condição. É comparável ao Meio-Orc em impacto, mas menos automático (pode falhar de novo). **Valor alto.**

**Gnomo — o conjurador de recursos.** +1 Espírito (ataque mágico, PP, Defesa Mágica) + 1d6 PP/combate (1d6+1 nos níveis 6–9; 1d6+2 nos 10–15). No nível 6, ~4,5 PP = **uma Bola de Fogo extra por combate**; no nível 15, ~5,5 PP = um poder de 5 PP. Para Mago/Druida/Clérigo, é excelente; para marciais, o +1 Espírito é basicamente Defesa Mágica e 1d6 PP para um poder barato. **Sinergia ótima para conjurador; fraca para marcial.**

**Draconato — dano em área grátis.** +1 Corpo + sopro 1d3 + ½ Corpo em área 2 m, 1×/combate, +1d3 nos níveis 5/10/15. No nível 6, ~2d3+6 = 10 de dano em área, sem PP e sem gastar Ação Menor (é a ação de ataque). No nível 15, ~4d3+7 = 14. É um bom “abre-alas” de combate, mas não define a raça. **Boa para linha de frente; neutra/fraca para conjuradores.** A descrição fala em “escamas espessas”, mas a mecânica não dá armadura natural — ver B-07.

### 3.3 Sinergia raça × classe

Legenda (sinergia, não desempenho): **Ótima** = a raça reforça diretamente o papel principal da classe; **Boa** = reforça bem; **Neutra** = não atrapalha nem ajuda; **Fraca** = o trait rende pouco para essa classe (jogável, mas subótimo).

| Raça | Bárbaro | Guerreiro | Paladino | Mago | Druida | Clérigo | Ladino | Ranger | Bardo |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Humano** | Boa | Boa | Boa | Boa | Boa | Boa | Boa | Boa | Boa |
| **Anão** | Boa | **Ótima** | Boa | Fraca | Neutra | Neutra | Fraca | Fraca | Fraca |
| **Elfo** | Fraca | Fraca | Neutra | **Ótima** | Boa | Boa | Fraca | Fraca | Neutra |
| **Meio-Orc** | **Ótima** | **Ótima** | **Ótima** | Fraca | Neutra | Neutra | Fraca | Fraca | Fraca |
| **Pequenino** | Neutra | Neutra | Neutra | Neutra | Neutra | Neutra | **Ótima** | **Ótima** | Boa |
| **Gnomo** | Fraca | Fraca | Neutra | **Ótima** | **Ótima** | **Ótima** | Fraca | Fraca | Boa |
| **Draconato** | Boa | Boa | Boa | Fraca | Neutra | Neutra | Fraca | Fraca | Fraca |

**Leitura:** a matriz é de **sinergia**, não de viabilidade. Um Anão Mago é jogável (o +1 Corpo vira PV e a visão no escuro ajuda), mas o trait rende menos que o de um Gnomo Mago. Os combos de sinergia **fraca** são os que mais precisam de aviso na mesa: Elfo marcial, Anão conjurador, Meio-Orc conjurador, Gnomo marcial, Draconato conjurador.

**Combos de destaque (sinergia ótima):**
- **Meio-Orc Bárbaro/Guerreiro/Paladino:** PV alto + vida extra + Defesa alta = o tanque que não cai.
- **Elfo Mago:** 4 poderes no nível 1; a maior variedade tática do jogo.
- **Gnomo Mago/Druida/Clérigo:** +1 Espírito + PP extra = mais conjurações e mais acertos.
- **Pequenino Ladino/Ranger:** +1 Mente + rerrolar ataque = o “striker” que não perde o golpe decisivo.
- **Anão Guerreiro:** +1 Corpo + Vantagem contra manobras + visão no escuro = o tanque completo.

### 3.4 Achados e recomendações de raça

| ID | Achado | Recomendação | Prioridade |
| :--- | :--- | :--- | :---: |
| **R-01** | **Meio-Orc** tem uma vida extra automática, melhor que o poder *Duro de Matar* e que escala com o dano do monstro. | Aceitar como identidade “o povo que não morre” **ou** testar uma versão com rolagem (d6 4–6) / 1×/sessão. Não mudar sem playtest. | P2 |
| **R-02** | **Elfo** tem sinergia ótima para conjurador e fraca para marcial; a raça “de mago” é contestada pelo Gnomo. | Deixar explícito no texto: “o Elfo troca o +1 atributo por um poder; ele rende mais em classes conjuradoras”. Opcional: dar +1 Mente/Espírito e remover o poder extra (buffaria; testar). | P2 |
| **R-03** | **Gnomo** pode ser o melhor conjurador (mais PP + Espírito), ofuscando o Elfo. | Monitorar; se o Gnomo dominar, reduzir a recuperação para 1d3 ou 1×/sessão. | P2 |
| **R-04** | **Pequenino** é subestimado: o rerrolar vale ~1 acerto/combate. | Manter; documentar que o rerrolar é uma escolha difícil (ataque vs. resistência). | P3 |
| **R-05** | **Anão** é especialista; não é trap, mas o +1 Corpo rende pouco em conjurador. | Manter; a visão no escuro é o contrapeso em campanhas de masmorra. | P3 |
| **R-06** | **Draconato**: a descrição promete “escamas espessas”, mas não há armadura natural. | Ajustar a descrição para destacar o sopro (ex.: “escamas densas que canalizam a essência elemental”) **ou** dar +1 Resistência Física (buffaria; testar). | P2 (clareza) |
| **R-07** | **Atributos aleatórios**: a soma inicial varia de 18 a 21; o atributo principal pode começar em 9 ou 10. | Oferecer **point buy/array padrão** como opção para mesas que querem starts iguais. Ex.: 10/7/5 + 1 racial. | P2 |
| **R-08** | **Humano** é o único sem visão especial; em campanha de masmorra, isso é um custo real. | Manter (a Versatilidade é o contrapeso), mas avisar o mestre; se o Humano ficar fraco, dar penumbra como claro. | P3 |

---

## 4. Classes

### 4.1 Números-base no nível 6

| Classe | C/M/E | PV guia | PV regras | PP guia | PP regras | Def Fís | Def Mág | Ataque | Dano base |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- | :--- |
| **Bárbaro** | 13/8/6 | 20 | ~24 | 12 | ~16 | 23 | 16 | 3d6+13 | 2d3+2+13 (+Fúria) |
| **Guerreiro** | 13/8/6 | 20 | ~24 | 12 | ~17 | 24 | 16 | 3d6+13 | 1d3+1+13 (+Mestre) |
| **Paladino** | 13/6/8 | 20 | ~24 | 12 | ~18 | 24 | 18 | 3d6+13 | 1d3+1+13 (+Arma Sagrada) |
| **Mago** | 6/8/13 | 12 | ~17 | 21 | ~26 | 23 | 23 | 3d6+13 | 2d3+13 (Rajada) |
| **Druida** | 7/7/13 | 12 | ~17 | 21 | ~24 | 23 | 23 | 3d6+14 | 1d3+5 (Forma) |
| **Clérigo** | 8/6/13 | 14 | ~19 | 20 | ~25 | 18 | 23 | 3d6+13 | 2d3+13 (Chama) |
| **Ladino** | 8/13/6 | 13 | ~18 | 12 | ~17 | 18 | 16 | 3d6+13 | 1d3+1+13+1d3 |
| **Ranger** | 8/13/6 | 13 | ~19 | 12 | ~17 | 18 | 16 | 3d6+15 | 1d3+2+13+2+2 |
| **Bardo** | 6/10/11 | 9 | ~17 | 16 | ~21 | 16 | 21 | 3d6+10 | 1d3+1+10 / Zombaria |

> **Atenção:** a coluna “PV/PP regras” aplica a progressão de nível par (`docs/mini-d6.md` ~l. 1176–1179) sobre os valores do nível 1. A coluna “guia” é a do `GUIA_PLAYTEST.md`. A diferença é grande e explica por que a simulação da Hidra parece mais letal do que as regras sugerem.

### 4.2 Sobrevivência contra uma elite de nível 6

Monstro: ataque +14, dano 3d6+3 (13,5), Def 19,5, Res 9. “Rodadas” = PV / dano esperado por rodada, com Defesa e Resistência.

| Classe | Def Fís | Res | Dano/rodada | Rodadas (guia) | Rodadas (regras) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Guerreiro** | 24 | 6 | 4,96 | 4,0 | **4,8** |
| **Paladino** | 24 | 6 | 4,96 | 4,0 | **4,8** |
| **Bárbaro** | 23 | 6 | 5,83 | 3,4 | 4,1 |
| **Clérigo** | 18 | 6 | 7,22 | 1,9 | 2,6 |
| **Ranger** | 18 | 4 | 9,06 | 1,4 | 2,1 |
| **Druida** | 23 | 1 | 9,52 | 1,3 | 1,8 |
| **Ladino** | 18 | 2 | 10,91 | 1,2 | 1,6 |
| **Mago** | 23 | 0 | 10,26 | 1,2 | 1,7 |
| **Bardo** | 16 | 2 | 10,91 | 0,8 | 1,6 |

**Leitura:** a diferença entre o Guerreiro/Paladino e o Bardo/Mago/Ladino é de **~3×**. Não é só PV: a Defesa e a Resistência se multiplicam. O Mago tem Def 23 (Escudo Arcano), mas **Res 0**; o Ladino tem Res 2; o Bardo tem Def 16. Contra uma elite, quem não tem armadura cai em 2 rodadas.

### 4.3 Dano por rodada (alvo único)

| Classe | At-will | Nova (PP) | Observação |
| :--- | ---: | ---: | :--- |
| **Paladino** | 12,8 | 15,5 | Arma Sagrada + Radiante (½ Res) |
| **Ranger** | 11,4 | 13,2 | Arquearia + Inimigo Favorito; condicional ao tipo |
| **Clérigo** | 11,3 | 13,0 | Chama Sagrada 1 PP + Radiante (½ Res) |
| **Bárbaro** | 11,0 | 11,2 | 2d3+2 + Fúria + Crítico Brutal |
| **Guerreiro** | 8,8 | 12,5 | Arma de 1 mão; com 3d3 sobe para ~11,3 |
| **Druida** | 8,5 | 15,3 | Forma Predador / Convocar Relâmpagos |
| **Ladino** | 8,2 | 16,4 | Furtivo + Golpe Oportuno; burst alto, PP curto |
| **Mago** | 7,3 | 8,2 | Rajada 1 PP; o valor real é controle/área |
| **Bardo** | 3,4 | ~4,9–7,8 | Físico fraco; Zombaria 1 PP melhora, mas ainda é o piso |

> **Guerreiro — dois modos:** o 8,8 é o build com escudo/Postura Defensiva. Com *Ataque Imprudente* (Vantagem, −1/−2 Def), o DPR sobe para **~10,1–12,9** e o crítico para **40,74%** (4d6, dois 5/6), não 25,93%. O custo é a Defesa. A escolha é real, mas o DESIGN deve deixar claro que 25,93% é o número **sem Vantagem**.

**Leitura:** o **Clérigo** empata com os melhores danos de alvo único usando uma magia de **1 PP** — enquanto o Guerreiro usa ataque físico e o Bárbaro usa Fúria. O **Paladino** lidera com Arma Sagrada (3 PP/3 turnos) e Radiante. O **Bardo** tem o pior piso; com Zombaria, chega perto do Mago, mas continua abaixo.

> **Caveat:** o dano do Paladino/Clérigo depende de **Radiante = ½ Resistência**. Contra um alvo sem armadura, a vantagem desaparece; contra um alvo de Res 9–13, é enorme. Ver 5.2.

### 4.4 Matriz de papéis

Legenda (ver definição completa em 2.0): **S** = **Referência**; **A** = **Forte**; **B** = **Adequada**; **C** = **Condicionada**; **D** = **Insuficiente**. São notas deste relatório, não termos do jogo.

| Classe | Tanque | Dano | Suporte | Controle | Utilidade |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Bárbaro** | A | A | D | D | C |
| **Guerreiro** | **S** | B | B | B | C |
| **Paladino** | A | A | A | B | B |
| **Mago** | D | A (área) | C | **S** | A |
| **Druida** | B | B | A | A | A |
| **Clérigo** | C | A | **S** | B | B |
| **Ladino** | D | A (burst) | C | B | **S** |
| **Ranger** | C | A (distância) | C | B | A |
| **Bardo** | D | D | A | A | **S** |

**Leitura:** cada classe tem pelo menos uma nota **Referência** ou **Forte** em um papel. O problema não é a falta de nicho; é a **magnitude**: o Bardo é **Insuficiente** em dois pilares de combate e **Forte** em dois de suporte, então depende de a campanha valorizar social/controle. O Clérigo é **Referência** em suporte e **Forte** em dano, mas **Condicionado** em tanque — o que contradiz a descrição “linha de frente”.

### 4.5 Análise por classe

**Bárbaro — dano e resistência.** O pacote `2d3+2 + Corpo + Fúria + Crítico Brutal` é o melhor dano físico de linha de frente, e *Inabalável* + *Fúria* dão Resistência que escala. Não tem utilidade fora de combate; é o “puro”. **Justo no nicho.** O único risco é o Bárbaro ser um Guerreiro com menos defesa e mais dano; a escolha é real.

**Guerreiro — o tanque de verdade.** Def 24, Res 6, *Baluarte* (+1 Res), *Duro de Matar*, *Escudeiro*, *Provocar*, *Golpe do Comandante*. É a única **Referência** em tanque e o melhor suporte de ação (concede Ação Principal a um aliado). O dano de arma de 1 mão é baixo, mas com arma de duas mãos sobe para ~11,3. **A tensão escudo vs. duas mãos é saudável.** Com *Ataque Imprudente* (Vantagem, −1/−2 Def), o DPR sobe para **~10,1–12,9**, mas o crítico vai a **40,74%** (4d6, dois 5/6) — acima do “1 em 4” do DESIGN. O problema é o texto do crítico (C-01): o jogador pode achar que é 14,81% em vez de 25,93%; e o DESIGN não deixa claro que 25,93% é sem Vantagem.

**Paladino — o flex sagrado.** Def 24, Res 6, cura, *Reviver*, auras, *Sacrifício*, *Voto de Justiça* (+3 contra mortos-vivos/demônios/dragões) e dano Radiante. É **Forte** em tanque, dano e suporte; não é **Referência**, mas não é **Insuficiente**. Em campanhas com muitos mortos-vivos/demônios/dragões, é a melhor classe; em campanhas de bestas, o *Voto* fica morto. **Versatilidade alta, dependente de campanha.** Monitorar (P2).

**Mago — o controlador.** 3 poderes no nível 1, o maior PP, *Escudo Arcano*, *Paralisia*, *Sono*, *Metamorfose*, *Contramágica*, *Invisibilidade*. É a **Referência** em controle e **Forte** em área. O dano de alvo único é o mais baixo dos conjuradores (Rajada 1 PP + Res cheia), mas o controle compensa. *Escudo Arcano* dá Def 23 no nível 6, mas **Res 0**; contra uma elite, cai em ~1,7 rodada. O Mago é um “glass cannon” de verdade: se o controle falhar, ele cai. **Justo no nicho, mas frágil.** O texto do *Escudo Arcano* precisa deixar claro que armadura também cancela (C-02).

**Druida — o flex da natureza.** *Pele de Árvore* dá Def 23 e +1/+2 Resistência; *Forma Selvagem* dá PV temporários e ataque; *Curar Ferimentos*, *Bagas de Vida*, *Enredar*, *Convocar Relâmpagos*, *Líder da Matilha*. É **Adequada** em tanque, **Adequada** em dano, **Forte** em suporte/controle/utilidade. Não é **Referência**, mas não é **Insuficiente**. **Pode ser o melhor “quinto jogador”**, mas os lobos não escalam (B-06). Monitorar.

**Clérigo — o curador que também bate.** *Curar Ferimentos* (Espírito+2d6), *Palavra Curativa*, *Reviver*, *Discípulo da Vida* (+3 cura), *Paz*, *Anjo da Guarda*. É a **Referência** em suporte. Mas *Chama Sagrada* (1 PP, Radiante, ½ Res) faz **11,3 DPR** no nível 6 — mais que o Guerreiro (8,8) e praticamente empatado com o Bárbaro (11,0) — e ele ainda cura. A descrição “linha de frente” não combina com Def 18 e ~19 PV: ele é um suporte de **linha média**, forte contra magia (Def Mág 23) e fraco contra corpo a corpo. **Dois ajustes de clareza/balanceamento:** (1) mudar a descrição para “suporte resistente”; (2) testar *Chama Sagrada* a 2 PP ou Radiante com Res cheia.

**Ladino — perícia e burst.** *Ataque Furtivo* (+1d3, 1 de dano no erro), *Golpe Oportuno*, *Agilidade*, *Passo das Sombras*, *Dedos Leves*, *Língua de Prata*, *Gíria de Ladrão*. É a **Referência** em utilidade e **Forte** em burst (16,4 na nova). Mas Def 18, Res 2, ~18 PV: cai em ~1,6 rodada. O Ladino precisa de posicionamento e do tanque adjacente; se a mesa não oferece isso, ele sofre. **Justo no nicho, mas o piso de sobrevivência é baixo.**

**Ranger — o atirador.** *Arquearia* (+3 ataque/dano), *Inimigo Favorito* (+2/+3 vs. tipo), *Caçador de Colossos* (+1d6/2d6), *Marca do Caçador*, *Tiro Imobilizante*, *Mestre das Feras*. É **Forte** em dano à distância e **Forte** em exploração. O problema é a **Def Mág 16** (Espírito -2): contra um chefe conjurador, ele é atingido ~93% e não tem armadura mágica. O pet não escala. **Bom dano, defesa mágica frágil.** Monitorar (P2).

**Bardo — o social/controlador.** *Inspiração Bárdica*, *Palavras Cortantes*, *Zombaria Viciosa*, *Sono*, *Distorção Sonora*, *Padrão Hipnótico*, *Invisibilidade*, *Sugestão*, *Acalmar Emoções*. É a **Referência** em social, **Forte** em suporte/controle. Mas Def 16, Res 2, ~17 PV; o pior piso de dano físico (3,4) e a pior sobrevivência (1,6 rodada). Com Zombaria (1 PP), o dano sobe para ~4,9–7,8, ainda abaixo dos outros. **O Bardo é a classe mais dependente de campanha e de party.** Ver B-04.

### 4.6 Achados e recomendações de classe

| ID | Achado | Onde | Recomendação | Prioridade |
| :--- | :--- | :--- | :--- | :---: |
| **C-01** | Crítico do Guerreiro: “dois 6 ou dois 5” não fecha com 25,93%. | `mini-d6.md` ~l. 344; `DESIGN.md` ~l. 15 | Trocar por “**dois dados de face 5 ou 6**” ou “**qualquer par de 5 ou 6**”. | **P1 (clareza)** |
| **C-02** | *Escudo Arcano*: prosa fala só em escudo; tabela fala em armadura **e** escudo. | `mini-d6.md` ~l. 414 | Uniformizar: “enquanto não usar armadura física **nem** escudo”. | **P1 (clareza)** |
| **C-03** | “Poderes somam Espírito” é ambíguo para dano fixo/recorrente/invocado. | `mini-d6.md` ~l. 662; poderes como *Arma Espiritual* ~l. 526, *Líder da Matilha* ~l. 467, *Mestre das Feras* ~l. 598 | Adicionar coluna “Soma Espírito?” ou regra: “dano direto soma; criaturas invocadas e efeitos com dano fixo usam apenas o valor listado”. | **P1 (clareza)** |
| **C-04** | *Ataque Imprudente* + *Crítico Aprimorado*: 40,74% de crítico com Vantagem, não 25,93%; o DESIGN diz “1 em 4”. | `mini-d6.md` ~l. 314 e ~l. 344; `DESIGN.md` ~l. 15–26 | Documentar que 25,93% é sem Vantagem; ou limitar a expansão a Vantagem; ou trocar Vantagem por +2 no ataque. | **P2 (clareza/balanceamento)** |
| **B-01** | Lacuna de sobrevivência de ~3× entre tanques e Mago/Ladino/Bardo. | Defesa = 10 + Corpo/Espírito; Mente só defende à distância (Esquiva) | Testar **Esquiva reativa contra qualquer ataque físico** (gasta a Reação), ou um passivo defensivo para Mente. | **P1 (playtest)** |
| **B-02** | Radiante/Psíquico = ½ Res + ignora armadura; *Chama Sagrada* 1 PP é o melhor dano por PP. | `mini-d6.md` ~l. 711–712, 910, 520 | Testar *Chama Sagrada* a 2 PP **ou** Radiante/Psíquico com Res cheia (só ignora armadura). | **P1 (playtest)** |
| **B-03** | Orçamento racial desigual; Meio-Orc tem sinergia ótima, Elfo tem sinergia fraca em marcial. | Raças ~l. 213–283 | Playtest Meio-Orc vs. Elfo no mesmo papel; decidir se o Meio-Orc é “a raça durona” ou se o trait vira rolagem. | **P1 (playtest)** |
| **B-04** | Bardo é **Insuficiente** em dano e sobrevivência; suporte redundante com Clérigo/Mago. | Bardo ~l. 609–643 | Opções: (a) declarar “classe de social/controle, não de dano”; (b) dar Def = 10 + Mente com armadura leve; (c) aumentar Inspiração para 3–4 usos/dia. Testar uma por vez. | **P2** |
| **B-05** | Defesa satura em níveis altos (Def 18 vs. 24 quase igual contra +18/+21). | Fórmula de Defesa ~l. 884/888 | Opcional: Defesa = 10 + atributo + metade do nível; ou reduzir o ataque dos monstros lendários. Testar no nível 10–15. | **P2** |
| **B-06** | Lobos do Druida e pet do Ranger não escalam. | ~l. 467 e ~l. 598 | Dar PV/ataque/Defesa por nível (como *Forma Selvagem*) ou declarar que são utilidade, não combate. | **P2** |
| **B-07** | Clérigo “linha de frente” vs. Def 18; Draconato “escamas” sem armadura. | ~l. 493 e ~l. 277 | Ajustar as descrições para o que a mecânica entrega. | **P2 (clareza)** |
| **B-08** | Paladino é A em tudo; *Voto de Justiça* +3 é ótimo contra grande parte do bestiário. | ~l. 378 | Monitorar; se dominar, reduzir para +2 ou limitar a 1 tipo por combate. | **P2** |
| **B-09** | Mago tem 3 poderes + maior PP + Escudo Arcano; no nível 1–6 é o mais completo. | ~l. 410–414 | Monitorar; se necessário, *Escudo Arcano* conta como armadura para o limite de Defesa (+5) ou não soma com escudo. | **P2** |

---

## 5. Interações sistêmicas

### 5.1 Defesa vs. ataque: a janela útil de 3d6

Chance de acerto (%) com crítico automático e falha crítica:

| Defesa | vs. +8 (nível 1) | vs. +14 (nível 6) | vs. +18 (nível 10) | vs. +21 (nível 15) |
| ---: | ---: | ---: | ---: | ---: |
| 14 | 91,2 | 92,6 | 92,6 | 92,6 |
| 16 | 82,4 | 92,6 | 92,6 | 92,6 |
| 18 | 62,5 | 92,6 | 92,6 | 92,6 |
| 20 | 37,5 | 91,2 | 92,6 | 92,6 |
| 22 | 17,6 | 82,4 | 92,6 | 92,6 |
| 24 | 8,8 | 62,5 | 91,2 | 92,6 |
| 26 | 7,4 | 37,5 | 82,4 | 92,6 |

**Leitura:**
- **Nível 1:** a janela é enorme (Def 16 = 82%; Def 22 = 18%). O tanque é muito mais difícil de acertar.
- **Nível 6:** a janela ainda existe (Def 18 = 93%; Def 24 = 63%).
- **Nível 10:** a janela colapsa (Def 18 = 93%; Def 24 = 91%). **Defesa deixa de importar**; só Resistência e PV seguem.
- **Nível 15:** todos são acertados ~93% (o teto é 92,6% por causa da falha crítica). A Defesa é decorativa.

Isso explica por que o Mago com *Escudo Arcano* (Def 23) ainda cai: no nível 10, 23 e 18 dão o mesmo acerto. O tanque de verdade é quem tem **Resistência + PV**, não quem tem Defesa. **Recomendação:** se a mesa quer que Defesa continue sendo um eixo no nível 10–15, testar `Defesa = 10 + atributo + metade do nível` (ou reduzir o ataque dos monstros lendários em 2–3). É uma mudança grande; testar antes.

### 5.2 Tipos de dano: Radiante/Psíquico e a meia Resistência

Regra atual: Radiante e Psíquico **ignoram armadura física e usam metade da Resistência** (`mini-d6.md` ~l. 711–712, 910). Dano efetivo contra Res 9/11/13,5:

| Dano bruto | Físico (Res 9) | Radiante (½ Res) | Vantagem |
| ---: | ---: | ---: | ---: |
| 15 | 6 | 10,5 | +75% |
| 18 | 9 | 13,5 | +50% |
| 21 | 12 | 16,5 | +38% |
| 25 | 16 | 20,5 | +28% |

**Quem ganha:** Clérigo (*Chama Sagrada*, *Raio Guiador*, *Martelo da Fé*, *Coluna de Chamas*), Paladino (*Destruição Divina*, *Lança de Luz*, *Arma Sagrada*), Bardo (*Zombaria Viciosa*). **Quem paga:** Bárbaro, Guerreiro, Ranger, Ladino (dano físico), Mago/Druida (elemental/necromântico, Res cheia).

O caso mais claro é **Chama Sagrada (Clérigo, 1 PP)** vs. **Rajada Mística (Mago, 1 PP)**: mesmos dados (1d3/2d3/3d3), mesmo alcance (6 m), mas Chama é Radiante (½ Res) e Rajada é mágica comum (Res cheia). **Chama é estritamente melhor pelo mesmo custo.** E **Lança de Luz (Paladino, 3 PP)** tem os mesmos dados de Chama, mas custa 3× e só ganha o cego no NP3. Há uma inversão de custo/benefício.

**Recomendação:** testar uma das duas:
- **(a)** *Chama Sagrada* custa **2 PP** (alinha com outros 2d3) e **Lança de Luz** custa **2 PP**; ou
- **(b)** Radiante/Psíquico **ignora armadura, mas usa Res cheia** (não ½).

A opção (a) é cirúrgica; a (b) é sistêmica e afeta Paladino/Bardo também. A (b) preserva a fantasia “ignora armadura” sem dobrar o benefício.

### 5.3 Poderes: “soma Espírito?” é uma fonte de outliers

A regra geral (`~l. 662`) diz que o efeito dos poderes “geralmente” soma Espírito, “salvo casos onde a tabela indica outro cálculo”. Isso é vago para:

| Poder | Texto | Se somar Espírito | Se não somar |
| :--- | :--- | :--- | :--- |
| **Arma Espiritual** (Clérigo, 3 PP) | “Dano 3d3 por turno” por 3 turnos | 3d3+Espírito/turno (~19,5 no nível 6) × 3 = **~58** por 3 PP | 3d3/turno (~6) × 3 = 18; fraco |
| **Líder da Matilha** (Druida, 2 PP) | “Ataque 1d3, Defesa 12, 6 PV” | 1d3+Espírito por lobo (3 lobos = ~45/turno) | 1d3 por lobo (3 lobos = ~6/turno) |
| **Mestre das Feras** (Ranger, passiva) | “Animal causa 2d3 dano” | 2d3+Espírito/mente (~17) | 2d3 (~4) |
| **Chama Sagrada/Rajada** | “Causa 2d3” | 2d3+Espírito (~17) | 2d3 (~4) |

**Recomendação:** adicionar uma coluna **“Soma atributo?”** nas tabelas de poderes, ou uma regra curta:
> “Poderes de dano direto somam Espírito. Criaturas invocadas, armas espirituais e efeitos com dano fixo usam apenas o valor listado, salvo indicação contrária.”

Isso evita que *Arma Espiritual* vire o melhor poder de dano do jogo por engano e que os lobos do Druida herdem o Espírito do dono. **P1 (clareza/balanceamento).**

### 5.4 Economia de ações

- **Guerreiro — Golpe do Comandante (3 PP):** concede 1 Ação Principal a um aliado. É a habilidade de suporte mais forte do jogo: pode dar uma *Bola de Fogo* extra ao Mago ou um *Golpe Oportuno* ao Ladino. Como o Guerreiro abre mão do próprio ataque, é neutro em ações, mas converte o turno dele no turno do aliado mais forte. **Design bom, mas monitorar** em grupos otimizados.
- **Ladino — Agilidade (4 PP):** 2 Ações Principais + *Golpe Oportuno* (Ação Menor) = até 3 ataques no turno. Com Furtivo, é o maior burst do jogo (16,4+). Custa 6 PP; o Ladino tem ~19 PP (regras), então 3 usos. **Justo pelo custo.**
- **Clérigo/Paladino — Reviver (5 PP, Ação Menor, 1×/combate):** traz um aliado morto de volta e ele age imediatamente. É o poder mais “anti-TPK” do jogo; o DESIGN diz intencional. **OK.**
- **Bardo — Palavras Cortantes (Reação, 1×/rodada):** reduz 1d6+2 de dano de um aliado. É a melhor defesa reativa contra um golpe grande; o custo é a Reação. **OK.**
- **Pets (Druida/Ranger):** comandam com 1 Ação Menor e agem no turno do dono. Em níveis baixos, são ação extra; em níveis altos, não escalam. **B-06.**

### 5.5 Progressão de PV/PP vs. guia de playtest

| Personagem | Nível 1 (guia) | Nível 6 (guia) | Nível 6 (regras) | Delta |
| :--- | :---: | :---: | :---: | :---: |
| Guerreiro | 15 PV / 8 PP | 20 / 12 | ~24 / ~17 | +4 / +5 |
| Clérigo | 10 / 16 | 14 / 20 | ~19 / ~25 | +5 / +5 |
| Mago | 8 / 17 | 12 / 21 | ~17 / ~26 | +5 / +5 |
| Ladino | 9 / 8 | 13 / 12 | ~18 / ~17 | +5 / +5 |

No nível 15, a diferença chega a **~10 PV e ~11 PP** por personagem, porque são 7 níveis pares (2,4,6,8,10,12,14) × 3 médio = +21, enquanto o guia adiciona ~+10–13.

**Impacto:** a party de nível 6 da simulação da Hidra tem ~20 PV a menos e ~20 PP a menos no total. Isso torna a luta mais letal do que as regras sugerem. **Não reexecutei a simulação original; recomendo revalidar a seção 12 do `SIMULACAO_BASELINE.md` com os valores corretos.** A conclusão “v3.7 é lançável” pode continuar válida, mas os TPK de 3,6%/12,5% são um limite superior, não a média das regras.

### 5.6 Economia de itens

- **Varinha Cristal (100 PO):** +1 Espírito = +1 ataque mágico, +1 dano, +1 PP máximo, +1 Defesa Mágica. É o melhor item de 100 PO para um conjurador.
- **Brúnea (80 PO):** +4 Resistência Física. Para um tanque, é o melhor item de 80 PO.
- **Couro Trabalhado (45 PO):** +2 Resistência. Acessível no nível 1.
- **Placas (260 PO):** +8 Resistência. Chega no nível 5–6; é o salto de sobrevivência do tanque.

O conjurador tem o item que mais o beneficia por 100 PO; o tanque precisa de 260 PO para o salto grande. Isso torna os conjuradores mais “prontos” no nível 1–4, e os tanques mais fortes no nível 5+. **É uma curva aceitável**, mas o mestre deve dar loot/PO suficiente para o tanque comprar Placas no nível 5–6; caso contrário, o tanque fica defasado. **P3.**

### 5.7 Atributos aleatórios

A criação rola Mm (1 ou 2) por atributo, então a soma inicial varia de **18 a 21** (base 15 + 3 a 6). Com classe e raça, o atributo principal pode começar em **9 ou 10**. A diferença de 1 ponto é ~5% de acerto e 1 de dano/Defesa/PV; não é enorme, mas é permanente até o nível 3. Para mesas que querem starts iguais, oferecer **array padrão** (ex.: 10/7/5 antes de raça/classe) ou point buy. **P2.**

---

## 6. Justiça de mesa

### 6.1 Composição de grupo

O orçamento de encontros assume 4 personagens e uma party balanceada. Recomendação de papéis:

| Papel | Classes que cobrem bem | Observação |
| :--- | :--- | :--- |
| **Tanque/linha de frente** | Guerreiro, Bárbaro, Paladino | O Guerreiro é a **Referência**; o Paladino é o mais versátil. |
| **Cura/suporte** | Clérigo, Druida, Paladino, Bardo | O Clérigo é a **Referência**; o Bardo é suporte/controle, não cura principal. |
| **Controle** | Mago, Bardo, Druida | O Mago é a **Referência**; o Bardo é o segundo melhor. |
| **Dano** | Bárbaro, Ladino, Ranger, Paladino | O Bárbaro é o melhor consistente; o Ladino é burst; o Ranger é à distância. |
| **Utilidade/perícia** | Ladino, Ranger, Bardo | O Ladino é a **Referência** em perícia; o Bardo é a **Referência** em social. |

**Combinações saudáveis:** Guerreiro + Clérigo + Mago + Ladino (o clássico); Bárbaro + Druida + Ranger + Bardo (mais frágil, mas com cura/controle/exploração); Paladino + Clérigo + Mago + Ranger (muito seguro, pouco burst).

**Combinações que sofrem:** 4 Bárbaros (sem cura/controle); 4 Bardos (sem tanque/dano); 4 Magos (sem cura/linha de frente); 4 Ladinos (sem cura/tanque). O mestre deve avisar ou ajustar o orçamento.

### 6.2 Spotlight por pilar

- **Combate:** tanques, dano e controle têm seu momento em toda luta.
- **Social:** Bardo, Ladino e Humano brilham; o Mago com *Sábio* e o Clérigo com *Voz Divina* também.
- **Exploração:** Ranger, Druida, Ladino e Anão (visão no escuro) brilham; o Humano é o mais fraco à noite.
- **Mistério/arcano:** Mago, Clérigo e Druida.

Se a campanha é só “masmorra e combate”, o Bardo e o Ranger perdem parte do nicho. Se é só “corte e intriga”, o Bárbaro e o Guerreiro perdem. **A justiça de mesa depende de a campanha oferecer os três pilares**, não só de os números serem iguais.

### 6.3 Variedade de encontros

Para cada classe ter seu momento:
- Alterne monstros **físicos** (Def alta, Res física) e **mágicos** (Def Mág, dano elemental/psíquico).
- Use **Res 0–4** (para o Ladino/Ranger brilharem) e **Res 9–13** (para o Clérigo/Paladino Radiante e o Guerreiro Veterano).
- Use **grupos** (o Mago/AoE brilha) e **chefes únicos** (o Guerreiro/controle brilha).
- Use **anti-magia** (Beholder) para o Mago, **imunidade a veneno** para o Ladino, **voo** para o Ranger, **medo** para o Paladino/Clérigo.
- O orçamento de encontros é uma referência; o mestre pode ajustar ±1 categoria.

---

## 7. Recomendações priorizadas

### P1 — antes de declarar o balanceamento fechado

| ID | Onde | Mudança mínima | Impacto esperado | Risco |
| :--- | :--- | :--- | :--- | :--- |
| **C-01** | Guerreiro, *Crítico Aprimorado* (~l. 344) | “Crítico com **dois dados de face 5 ou 6**” | Alinha o texto aos 25,93% do DESIGN; evita leitura de 14,81% | Nenhum (só clareza) |
| **C-02** | Mago, *Escudo Arcano* (~l. 414) | “Enquanto não usar **armadura física nem escudo**…” | Impede Mago de armadura + Escudo Arcano (Def 20+ e Res) | Nenhum (só clareza) |
| **C-03** | Poderes (~l. 662) | Coluna “Soma Espírito?” ou regra curta para dano fixo/invocado | Evita *Arma Espiritual* 3d3+Espírito/turno e lobos com o atributo do dono | Médio (mexe em vários poderes; testar) |
| **B-01** | Defesa/Esquiva (~l. 918) | Testar **Esquiva reativa contra qualquer ataque físico** (gasta Reação) | Fecha a lacuna de 3×; dá a Mente uma defesa | Médio (muda o paradigma; playtest) |
| **B-02** | *Chama Sagrada* (~l. 520) / Radiante (~l. 910) | Testar Chama a **2 PP** ou Radiante com **Res cheia** | Reduz o domínio do Clérigo/Paladino no dano | Médio (afeta 3 classes) |
| **B-03** | Raças (~l. 213–283) | Playtest Meio-Orc vs. Elfo no mesmo papel | Decide se o Meio-Orc é “a raça durona” ou se o trait vira rolagem | Baixo (só teste) |
| **Q-01** | `GUIA_PLAYTEST.md` | Recalcular PV/PP com a progressão das regras; revalidar a seção 12 | TPK da Hidra mais realista | Nenhum (QA) |

### P2 — monitorar / ajustar em versão futura

| ID | Onde | Mudança sugerida |
| :--- | :--- | :--- |
| **B-04** | Bardo | Declarar o papel “social/controle”; ou dar Def = 10 + Mente com armadura leve; ou +1 uso de Inspiração |
| **B-05** | Defesa em níveis 10–15 | Opcional: `Def = 10 + atributo + ½ nível` ou reduzir ataque lendário |
| **B-06** | Lobos do Druida / pet do Ranger | Escalar PV/ataque/Defesa por nível, como *Forma Selvagem* |
| **B-07** | Clérigo / Draconato | Ajustar descrições: “suporte resistente”; “escamas que canalizam o sopro” |
| **B-08** | Paladino | Monitorar *Voto de Justiça* +3; se dominar, +2 ou 1 tipo/combate |
| **B-09** | Mago | Monitorar *Escudo Arcano*; se necessário, contar como armadura no limite +5 |
| **C-04** | Guerreiro | Documentar que 25,93% é sem Vantagem; ou limitar a expansão de crítico a Vantagem; ou *Ataque Imprudente* dá +2 no ataque em vez de Vantagem |
| **R-01** | Meio-Orc | Aceitar como identidade ou testar d6 4–6 / 1×/sessão |
| **R-02** | Elfo | Explicitar “rende mais em conjurador”; opcional +1 Mente/Espírito sem poder |
| **R-03** | Gnomo | Monitorar; se dominar, 1d3 PP ou 1×/sessão |
| **R-06** | Draconato | Ajustar descrição ou +1 Resistência Física (testar) |
| **R-07** | Atributos | Oferecer point buy/array padrão |

### P3 — polish

- R-04 (Pequenino): documentar o dilema do rerrolar.
- R-05 (Anão): manter; a visão no escuro é o contrapeso.
- R-08 (Humano): avisar o mestre sobre campanhas de masmorra.
- 5.6 (itens): garantir Placas acessíveis no nível 5–6.

---

## 8. Plano de playtest de balanceamento

Objetivo: medir o que a matemática não captura (posicionamento, controle, diversão, spotlight).

| Cenário | Party | Inimigo | Métricas | Critério de sucesso |
| :--- | :--- | :--- | :--- | :--- |
| **B1 — Sobrevivência** | Guerreiro, Clérigo, Mago, Ladino (nível 6) | 2 elites nível 6 | Rodadas, downed, TPK, **quem** cai | Nenhum personagem cai em >50% dos combates; o tanque absorve ≥1 ataque por rodada |
| **B2 — Bardo vs. Clérigo** | Mesma party, troca Clérigo por Bardo | 3 encontros nível 6 | DPR, cura, controle, downed, “momentos de destaque” | O Bardo contribui em ≥1 rodada de controle/debuff por combate; não é o primeiro a cair sempre |
| **B3 — Mago vs. Guerreiro** | Mago e Guerreiro vs. 1 monstro físico e 1 mágico | 2 encontros | Rodadas até cair, dano evitado, controle | O Mago sobrevive ≥2 rodadas com controle; o Guerreiro sobrevive ≥4 sem cura |
| **B4 — Raças** | Meio-Orc Guerreiro vs. Elfo Guerreiro | 3 elites nível 6 | PV efetivos, DPR, clutch (vida extra vs. poder extra) | Diferença de sobrevivência ≤1 rodada ou compensada por dano/controle |
| **B5 — Crítico** | Guerreiro com crítico 14,81% vs. 25,93% | 3 combates | DPR, “sensação” de crítico | 25,93% deve parecer ~1 em 4; 14,81% deve parecer raro |
| **B6 — Chama Sagrada** | Clérigo com Chama 1 PP vs. 2 PP | 3 combates | DPR do Clérigo vs. Guerreiro/Bárbaro | O Clérigo não deve superar o dano do Guerreiro em >20% |
| **B7 — Nível alto** | Party nível 10 e 15 | Monstro lendário | Acerto dos jogadores, acerto do monstro, Defesa relevante | Defesa deve mudar a chance de acerto em ≥15 pontos entre tanque e conjurador |
| **B8 — Tipos de dano** | Party sem Radiante/Psíquico | Monstro Res 9–13 | TTK, dano efetivo | TTK ≤6 rodadas; se >8, a “taxa de Res” está alta demais |

**Registro:** usar `qa/playtest-v3.6/FICHA_REGISTRO.md` e `RESULTADOS_MODELO.md`; anotar rodadas, downed, TPK, dano por personagem e impressões.

---

## 9. Conclusão

**O Mini-d6 v3.7 é injusto?** Não no sentido de “quebrado”. Todas as classes têm um nicho e uma party balanceada funciona. Mas **não é igualitário**:

1. **Sobrevivência:** tanques duram ~4,8 rodadas; Mago/Ladino/Bardo duram ~1,6–1,7 contra uma elite de nível 6. A causa é estrutural: Defesa só usa Corpo/Espírito, e Mente só defende à distância. **Esse é o maior problema de justiça.**
2. **Dano:** Radiante/Psíquico com ½ Res faz o Clérigo/Paladino serem top de dano **e** suporte; o Guerreiro/Bárbaro/Ranger pagam a taxa de Res cheia. O caso mais claro é *Chama Sagrada* (1 PP) > *Rajada Mística* (1 PP) e > *Lança de Luz* (3 PP).
3. **Raças:** Meio-Orc tem uma vida extra automática; Elfo não tem +1 atributo e depende da classe. O orçamento “+1 atributo + 1 trait” não é equivalente na prática.

**O que fazer agora:**
- **Barato e recomendado:** corrigir C-01 (crítico do Guerreiro) e C-02 (Escudo Arcano) — são clareza, não mudam o poder pretendido.
- **Antes de fechar o balanceamento:** decidir C-03 (“soma Espírito?”), porque ele muda o dano de vários poderes; e rodar B1/B2/B4 para medir a lacuna de sobrevivência e o Bardo.
- **Revalidar a Hidra:** a seção 12 do `SIMULACAO_BASELINE.md` usou PV/PP abaixo das regras; os TPK são um limite superior. Recalcular com os valores corretos antes de citar “3,6%/12,5%” como número oficial.
- **Não commitar nada sem sua confirmação.** As correções de clareza podem ser aplicadas em uma errata v3.7.1; as mudanças de balanceamento (B-01/B-02/B-04) devem entrar como variantes opcionais de playtest, não como regra padrão.

**Veredito final:** **v3.7 é lançável como está**, com a ressalva de que “justo para todos” ainda não está demonstrado. As duas correções de clareza simples (C-01/C-02) são de baixo risco e alto retorno; as três lacunas estruturais são reais, mas pedem playtest antes de mexer no equilíbrio.

---

## Anexo A — Fórmulas e premissas

- **Acerto:** `P(3d6 + A ≥ D)`, com crítico automático em dois 6 (ou dois dados de face 5–6 para o Guerreiro) e falha automática em dois 1.
- **Dano efetivo:** `max(dano − Res, max(1, floor(dano/3)))`.
- **Crítico:** +1d6 no dano original; Triplo 6 maximiza e dobra os dados e ignora reduções (não modelado no DPR médio; o efeito é raro e aumenta a variância).
- **PV/PP de nível:** nível 1 pela fórmula da classe; +1d3+1 (PV e PP) por nível par, com média 3.
- **Não modelado:** controle (Paralisia, Sono, Metamorfose), posicionamento, cobertura, terreno, itens mágicos além da armadura, cura aliada, ações de suporte (Golpe do Comandante, Inspiração), variância de iniciativa. Os números são “white-room”; a mesa pode mudar a ordem, mas não a direção.

## Anexo B — Arquivos consultados

- `docs/mini-d6.md` — regras v3.7 (raças ~l. 213–283; classes ~l. 285–644; combate ~l. 848–1021; progressão ~l. 1166–1211; bestiário ~l. 1213–1818; itens ~l. 1820–1963).
- `docs/DESIGN.md` — decisões intencionais (raças 1.4; Hidra 1.5; ajustes v3.7 1.8).
- `qa/playtest-v3.6/GUIA_PLAYTEST.md` — pacotes de nível 1–15.
- `qa/playtest-v3.6/SIMULACAO_BASELINE.md` — seção 12 (Hidra v3.7).
- `qa/fase-2/analise-02/RELATORIO_REVISAO_V3.1.md` — histórico da análise de raças.
- `qa/fase-7/analise-07/RELATORIO_REVISAO_V3.6.md` — revisão anterior.

---

*Fim do relatório.*
