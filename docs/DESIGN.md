# Notas de Design — Mini-d6

Este documento registra decisões **intencionais** do sistema. Elas não são erros de balanceamento; são escolhas de design. Consulte este arquivo antes de propor mudanças ou novas erratas.

> **Versão de referência:** Mini-d6 v4.0
> **Documento de regras:** `docs/mini-d6.md`
> **Changelog:** `CHANGELOG.md` (raiz do projeto)

**Regra do changelog:** toda alteração de regra, balanceamento ou conteúdo
que entre numa versão precisa de uma entrada no `CHANGELOG.md`, na seção da
versão, antes do fechamento dela — o que mudou e por quê, em linguagem de
mesa. O Mini-d6 é um RPG de mesa e o app é um auxiliar: mudança só de app
entra como "App (auxiliar)" e não altera a versão das regras. Este DESIGN
guarda as decisões e o histórico detalhado; o changelog é o resumo por versão.

---

## 1. Pilares

### 1.1 Críticos são automáticos e frequentes

- Um **Sucesso Crítico** ocorre em **7,41%** das rolagens de 3d6 (`[6,6,x]`), acerta automaticamente e causa **+1d6** de dano.
- O **Guerreiro** com *Crítico Aprimorado* chega a **25,93%** de crítico (dois dados de face 5 ou 6).
- O jogo é intencionalmente **“swingado”** nos extremos. A curva de sino governa os resultados normais; os críticos existem para criar momentos memoráveis.
- **Triplo 6** é sempre Crítico Caótico; **Triplo 1** é sempre Desastre Caótico.
- **Proeza Menor** (triplos 2–5) concede **sucesso automático** no teste, mesmo que o total não alcance a dificuldade, além do efeito épico. É rara (1,85%) e deve ser comemorada.

### 1.2 O Guerreiro é a classe do crítico

- *Crítico Aprimorado* é a identidade da classe: **1 em 4 ataques** é crítico automático (25,93% sem Vantagem).
- Com Vantagem (4d6), a chance sobe para **40,74%** (dois dados de face 5 ou 6 entre os três mantidos).
- NP1: crítico com dois dados de face 5 ou 6.
- NP2: +1 de dano no crítico.
- NP3: +2 de dano no crítico (substitui o +1) e o alvo faz teste oposto de Corpo (`3d6 + Corpo` contra o seu `3d6 + Corpo`); se perder, fica Caído.
- A frequência **não escala** com o nível; o poder não vira 50%.

### 1.3 Resistência e controle

- A meta de resistência é **padrão**:

| Potência do efeito | Meta de resistência |
| :--- | :-: |
| Fraca (1 PP) | 9 + Espírito |
| Padrão (2 PP) | 12 + Espírito |
| Forte (3–4 PP) | 13 + Espírito |
| Suprema (5+ PP) | 14 + Espírito |

- O mestre pode ajustar a meta em até **±2** conforme a cena.
- **Chefes** têm **Vantagem** em testes de resistência contra controle. **Não há passe automático**: o chefe rola os dados.
- Controle dura no máximo **2 turnos** em criaturas de elite ou superiores.
- Todo controle testa **ao ser afetado** e no **fim de cada turno** do alvo.
- **Chefe:** criatura nomeada, com papel de chefe de arco, ou qualquer criatura que o mestre designe. Normalmente é Elite (6–8), Suprema (9–10) ou Lendária (11–15).

### 1.4 Orçamento racial

O orçamento base é **+1 atributo + 1 trait médio**. As exceções são intencionais:

| Raça | Atributo | Trait |
| :--- | :-: | :--- |
| **Humano** | +1 livre | 1 Vantagem/combate |
| **Anão** | +1 Corpo | Vantagem vs. empurrão/derrubada/agarrão |
| **Elfo** | +0 | +1 poder ativo na criação (melhorável por NP, sem NP extra) |
| **Meio-Orc** | +1 Corpo | 1×/combate fica com 1 PV |
| **Pequenino** | +1 Mente | 1×/combate rerrola ataque/esquiva/resistência e fica com o melhor resultado |
| **Gnomo** | +1 Espírito | 1×/combate recupera 1d6 PP (1d6+1 nos níveis 6–9; 1d6+2 nos 10–15) |
| **Draconato** | +0 | poder natural *Sopro Elemental* fixo (Grau 1; Grau 2/3 custam NP; 3 PP fixos) |

- O **Humano** é o baseline flexível: +1 atributo livre + uma Vantagem por combate.
- O **Elfo** troca o +1 atributo por um poder ativo extra **permanente**, escolhido da classe, melhorável por NP; ele não recebe NP extra por nível.
- O **Gnomo** recupera 1d6 PP 1×/combate; a recuperação sobe para 1d6+1 nos níveis 6–9 e 1d6+2 nos níveis 10–15.
- O **Draconato** (v4.0) também fica com +0 atributo: troca o antigo +1 Corpo por um **poder natural fixo** (*Sopro Elemental*, Ação Menor, cone de 2m que acerta aliados), que começa no Grau 1 e sobe de grau gastando NP como um poder normal. Não ocupa slot, não pode ser aprendido e não funciona em *Forma Selvagem*. **Não tem resistência elemental** por decisão de design: a resistência de metade ao elemento escolhido foi avaliada no QA e descartada; o sopro é o diferencial compensatório frente ao poder escolhido do Elfo.
- **Sorte Inata (Pequenino):** a rerrolagem não substitui obrigatoriamente a original; o Pequenino fica sempre com o melhor dos dois resultados. Ordem de qualidade: Crítico Caótico > Sucesso Crítico > sucesso normal > falha normal > Falha Crítica > Desastre Caótico; no mesmo tipo, vale o maior total. O uso é gasto mesmo ao manter a original. Assim, uma Falha Crítica na rerrolagem nunca piora uma falha normal, e uma Falha Crítica original pode ser rerrolada para uma falha normal ou melhor.

### 1.5 Hidra

- A Hidra é um **monstro comum, mas muito difícil** — não é um chefe nomeado.
- **XP: 15 por cabeça que a Hidra tinha ao morrer** é intencional: cada cabeça é um ataque extra e um problema de regeneração. Se ela chegar a 3 cabeças, vale 45 XP por jogador; a 5, 75.
- Estatísticas atuais: **75 PV**, `Def: Fís: 19 / Mág: 19`, `Res: 9`, **Atk: 2d3 + 2 por cabeça**.
- **Ritmo:** começa com **1 cabeça**. No fim de cada rodada, se a rodada for **ímpar** (a primeira rodada do combate é ímpar), recupera **10 PV**; se for **par**, ganha **1 cabeça** (máx. 5). Fogo ou Ácido **durante a rodada** segura a cura e o crescimento **no fim daquela rodada**.
- **Veneno das cabeças:** uma vez por turno, se ao menos uma cabeça acertar, o alvo testa Corpo (meta 20). Se falhar, fica Envenenado por **1d3 + 1 turnos** (2–4), sem teste adicional (**sobrepõe a condição Envenenado**); sofre 1d3/turno.
- A dificuldade vem do **ritmo de fôlego/pressão**: a party tem 4–6 rodadas para matar antes de a Hidra chegar a 5 cabeças. Sem Fogo/Ácido, ela escala rápido; com Fogo/Ácido, o combate fica difícil, mas justo.
- **Orçamento:** a Hidra não é estática; o mestre decide o orçamento conforme as cabeças que ela alcançar. Como referência: 3 cabeças = difícil para nível 6; 5 cabeças = mortal; para nível 5, mesmo 3 cabeças é mortal.
- **Aviso:** a Hidra cresce a cada duas rodadas; Fogo ou Ácido seguram a cura e o crescimento. Sem Fogo/Ácido, ela pode virar um encontro mortal.

### 1.6 Economia

- **Loot comum:** `1d6 × (nível de desafio)²` PO para o grupo.
- **Loot de chefe:** `1d6 × (nível de desafio)² × nº de jogadores` PO.
- **Itens:** o 1d6 define o **tipo** (arma, armadura, escudo, foco, consumível); a **raridade** (Comum/Incomum/Raro/Muito raro/Lendário) é limitada pelo nível do monstro.
- **Capa de Dysenai:** **1.560 PO**, alinhada aos outros itens Dysenai de armadura/capa.
- **Poções:** Cura 10 PO (`2d3+2` PV); Poder 15 PO (`2d3+2` PP).
- **Elixires:** 35 PO.
- **Consumir poção/elixir:** Ação Menor.
- **Venda:** metade do preço de compra, arredondado para baixo.
- **Dinheiro inicial:** 100 PO é orçamento de criação de personagem, não riqueza acumulada.

### 1.7 Terminologia

- **“Ação Adicional”** substitui **“Ação Bônus”**. Não é um banco de ações; é uma ação extra concedida no mesmo turno, uma vez por rodada, que não se acumula com *Surto de Ação* ou *Agilidade*.
- **“Meta de resistência”** substitui “CD” no texto do manual.

### 1.8 Ajustes finais da v3.7

**Progressão:** XP para todos os presentes, inclusive caídos; o nível 15 é o máximo da tabela, mas a mesa pode continuar com +35 a cada dois níveis; marcos e XP por missão (fácil 2–5, média 5–10, difícil 10–20).

**Classes:**
- *Palavras Cortantes*: Reação, 1× por rodada.
- *Ataque Furtivo*: se errar, 1 de dano (não 1d3).
- *Assassino*: crítico só se acertar o alvo surpreso.
- *Marca do Caçador*: concentração padrão, 1 alvo; termina ao atacar outro alvo ou perder a concentração.
- *Forma Selvagem*: + metade do nível no ataque, dano e Defesa.
- *Pele de Árvore*: maior entre `10 + Corpo + escudo` e `10 + Espírito`; sem armadura de Corpo.
- *Paz*: n1 rígida, n2 permite suporte, n3 +2 Defesa após quebrar.
- *Reviver*: Ação Menor; Paladino e Clérigo com o mesmo acesso (“mesmo turno ou até 1 rodada”, age imediatamente) e **1× por combate**; o Paladino mantém o n2 `1d6 + Espírito` + 2 Defesa.
- *Força Bruta*: no NP3, sem penalidade de ataque, mas −1 na Defesa do escudo.
- *Ataque Imprudente*: n3 −1 Defesa e +1d3 de dano.
- *Golpe Esmagador*: 1× por alvo por combate, −4 por 1 rodada, sem acúmulo.
- *Crítico Aprimorado*: a derrubada do NP3 usa **teste oposto de Corpo** contra o guerreiro.
- *Força Bruta*: o combo arma de duas mãos + escudo é **intencional**; o custo é −1 na Defesa do escudo no NP3.
- *Druida sem metal* e *Clérigo sem corte*: restrições de sabor, sem penalidade mecânica; o mestre decide se cobra algo na narrativa.
- *Gnomo*: 1d6 PP 1×/combate; 1d6+1 nos níveis 6–9; 1d6+2 nos níveis 10–15.

**Itens:**
- Dano = dados + bônus fixo + atributo.
- Funda soma Mente; Mísseis Mágicos não somam atributo.
- Espaços: 1 armadura, 1 escudo/foco, 2 acessórios, até 2 armas de 1 mão ou 1 de 2 mãos.

**Regras de apoio:**
- Concentração: 1 efeito; ao sofrer dano, teste Espírito (10 + metade do dano) ou perde.
- Queda: 1d6 por 3 m (máx. 10d6); Mente reduz à metade.
- Surpresa: perde a primeira ação; ataques contra têm Vantagem.
- Furtividade: Mente contra Espírito; observador distraído dá Vantagem.
- Testes opostos e resistências: ambos rolam 3d6 + atributo quando há oposição; maior vence; empate = defensor. *Amedrontado* usa meta 12 + Espírito da fonte.
- Anão: especializado em manobras; o valor depende da campanha. Não é uma pendência de balanceamento.
- Voo: a até 1,5 m pode ser atacado corpo a corpo; acima disso, só à distância ou com salto/alcance. Se derrubado ou agarrado, cai.
- Orçamento de encontros: por quantidade de monstros do nível do grupo (1/2/3–4/5+); monstros com vários ataques contam cada ataque extra. Hidra: o mestre decide conforme cabeças e armadura; 3 cabeças costumam valer 3, 5 valem 5; contra Cota/Placas, uma categoria abaixo.

**Clareza adicional:**
- Dano misto: use a defesa do tipo predominante; 50/50, o alvo escolhe.
- Visão: claro/penumbra/escuro; Anão e Meio-Orc veem no escuro 6 m; Elfo, Pequenino, Gnomo e Draconato veem na penumbra como claro. Humano é normal; a Versatilidade é o contrapeso. As descrições das raças agora têm uma linha de Visão.
- Perícias: tabela curta de referência (12 perícias); a perícia de Corpo chama-se **Vigor** para não colidir com “teste de resistência”. Para o resto, atributo principal e decisão do mestre.
- Doenças: trate como veneno; o Antídoto remove doenças tratadas como veneno.

**Decisões finais:**
- **Ajudar um aliado caído:** Ação Principal, contato, automático; o aliado a 0 PV (ainda vivo) volta com 1 PV, não age na rodada e age na seguinte com metade do deslocamento. Sem limite de uso. Não funciona em quem já morreu; para isso, use *Reviver*. 0 PV é um **contratempo heroico**, não uma falha permanente; Ajudar é a rede de segurança.
- **Armas mágicas:** superam resistências e imunidades a dano não mágico e ferem incorpóreos; não ignoram armadura comum.
- **Intervenção Divina:** 1× por sessão; o mestre decide efeito, custo e consequências.
- **Golpe de Sorte:** só em testes seus; não funciona em falha crítica; sem limite por nível.
- **Iniciativa de grupo:** opção da mesa, não regra padrão.
- **Dano massivo:** opcional; se um único golpe exceder PV máximo + Corpo, morte imediata.

### 1.9 Variantes opcionais (playtest v3.6)

Estas variantes **não** são a regra padrão. Use-as apenas se a mesa quiser testar outro tom ou calibrar um encontro.

- **Ajudar — alta letalidade:** “Ajudar” exige um teste de Medicina (Mente, dificuldade 12; use **15** para alta letalidade; 18 para mesas mais duras); se falhar, o aliado continua a 0 PV e quem ajuda perde a ação. Combine com **Dano Massivo**.
- **Ajudar — limitado:** “Ajudar” continua automático, mas cada aliado só pode ser ajudado **1× por combate**.
- **Hidra — mais estável (ajustada na rodada 4):** use `Atk: 1d6 + 4` por cabeça. A variante original era `1d6 + 2`; recebeu o +2 da faixa Elite (6–8). Contra Cota/Placas, cada cabeça cai para 1; contra grupos sem armadura, o total fica em ~16,5/rodada no valor antigo.
- **Hidra — orçamento:** com Fogo/Ácido e cura, grupo de nível 6 com Cota/Placas: 3 cabeças = **difícil**; sem Fogo/Ácido: **mortal**. Grupo de nível 5: 3 cabeças = **mortal** mesmo com Cota/Placas. 5 cabeças: **mortal** em qualquer caso.
- **Vigor vs. teste de resistência:** use **Vigor** para esforço físico prolongado; use **teste de resistência** quando o efeito tiver uma meta (veneno, magia, sopro).

**Como registrar o playtest:** use `qa/playtest-v3.6/GUIA_PLAYTEST.md`. O objetivo é validar a Hidra, “Ajudar”, *Reviver* e a visão em mesa, não apenas na matemática.

### 1.10 Acalmar Emoções (v3.7)

- Poder de **Clérigo** e **Bardo**, **3 PP**, **Concentração**.
- **Supressão:** escolha criaturas na área; os efeitos de *Enfeitiçado* e *Amedrontado* são anulados enquanto durar. A condição continua contando para a duração, mas não aplica efeitos; quando o poder termina, ela volta pelo tempo que restar.
- **Indiferença:** alternativamente, 1 alvo (2 no NP3) testa Espírito (meta **13 + Espírito**) ou fica indiferente às criaturas hostis escolhidas. Termina se o alvo ou um aliado for atacado por elas, ou se o alvo sofrer dano.
- **Não afeta** constructos, mortos-vivos ou criaturas imunes a efeitos mentais.
- **Tiers:** área 2/4/6 m; duração `1d3/2d3/3d3` turnos; alvos da indiferença 1/1/2.
- A condição *Enfeitiçado* foi ajustada para “não pode atacar nem usar efeitos hostis contra quem o enfeitiçou”; a duração termina se o encantador ou um aliado dele atacar o alvo.
- **Nota geral:** suprimir não remove a condição; ela continua contando para a duração.
- As tabelas de poderes foram ordenadas por custo de PP (passivas primeiro).
- A seção “Inimigos” foi renomeada para **“Bestiário”**.

### 1.11 Bardo, instrumentos e armas (v3.8)

- **Papel do Bardo:** continua suporte/controle frágil por design; não recebe passiva de Defesa Física baseada em Mente. A lacuna de sobrevivência (B-04) é compensada por reações e controle (*Palavras Cortantes*, *Contracanto*), não por bônus defensivo passivo.
- ***Lâmina Dançante*:** passiva ofensiva. NP1 `+1` no Ataque com armas ágeis; NP2 `+1` Ataque e `+1` Dano; NP3 `+2` Ataque, `+1` Dano e, 1×/turno ao acertar, mover 2m sem Golpe de Oportunidade. Sem bônus de Defesa.
- ***Inspiração Bárdica*:** vira Ativa de **1 PP**, Ação Menor, alcance 9m, sem contador diário. Bônus `+1d3` (2 turnos) / `+1d3+1` (3 turnos) / `+1d6` (4 turnos); não acumula.
- **Durações do Bardo em turnos:** *Sugestão* NP3 passa de “até 1 hora” para `2d6 turnos`; *Inspiração Bárdica* não usa mais minutos.
- **Novos poderes:** *Contracanto* (Reação, 1 PP, Vantagem em resistência contra Encantamento/Medo/Sono/Sônico; alcance 9m/12m/2 aliados), *Truque de Palco* (Ativa, 1 PP, Concentração, ilusão sonora/visual em turnos) e *Acorde Ressonante* (Ativa, 2 PP, dano sônico em 1 alvo + teste de Corpo para `-2` de Resistência Física até o fim do próximo turno).
- **Armas ágeis:** arma corpo a corpo de 1 mão com atributo Mente, ou Lâminas Gêmeas. Definição explícita na seção de armas.
- **Instrumentos musicais:** nova seção própria no capítulo de itens, ordenada por preço, com instrumentos que funcionam como foco (Alaúde de Aventureiro, Flauta de Viagem, Tambor de Guerra, Lira Encantada, Harpa das Marés, Alaúde de Dysenai) e como arma (Flauta-estilete, Alaúde de Guerra, Flauta do Vento, Flauta de Dysenai).
- **Armas de Bardo:** Lâmina Cantante, Espada Canção, Espada Réquiem e Lâmina Réquiem de Dysenai entram na tabela de armas corpo a corpo de Mente, em ordem de preço.
- **Dysenai:** Alaúde de Dysenai, Flauta de Dysenai e Lâmina Réquiem de Dysenai seguem a regra existente (Lendários, 1.950 PO, só em chefe nível 10+).
- **Kits iniciais:** cada classe recebe um kit sugerido dentro dos 100 PO (Bárbaro 85, Guerreiro 85, Paladino 75, Mago 25, Druida 90, Clérigo 75, Ladino 90, Ranger 95 e Bardo 85 PO), com a sobra indicada para suprimentos. O Mago evita armadura/escudo para não conflitar com *Escudo Arcano*.

### 1.12 Ranger, camuflagem e armas (v3.8)

- **Identidade:** o Ranger continua o atirador de dano à distância e exploração; não ganha cura/defesa mágica ampla. A fragilidade de Defesa Mágica (Espírito −2) permanece como fraqueza de design.
- ***Mimetismo*:** remove a exigência de ficar imóvel e o efeito de “indetectável a mais de 10m”. NP1 dá Vantagem (4d6) em Furtividade e permite esconder-se com cobertura leve/penumbra; NP2 permite esconder-se como Ação Menor e mover até 3m entre coberturas/sombras; NP3 dá Vantagem + `1d6` no primeiro ataque do turno enquanto escondido e permite esconder-se novamente como Ação Menor após atacar.
- ***Passos sem Pegadas*:** vira camuflagem tática de grupo. Ação Principal, sem Concentração (o Ranger tem Espírito −2); aura de até **5m** ao redor do Ranger; `+5` em Furtividade e sem rastros; dura `1d3/1d6/2d6` turnos e termina para o aliado após o primeiro ataque ou se sair do alcance. NP1 dá Vantagem no primeiro ataque de cada aliado; NP2 soma `+1d3`; NP3 soma `+1d6` e permite mover sem cobertura sem ser revelado.
- **Outras revisões de poderes:** *Conhecimento de Ervas* com quantidades e duração definidas (poção rústica cura `1d6`); *Inimigo Favorito* referencia os tipos do bestiário e ambos os tipos recebem os bônus; *Resistência Ambiental* separa imunidade ambiental de redução de dano elemental; *Caçador de Colossos* define “ferido” (metade dos PV ou menos) e esclarece o NP3; *Mestre das Feras* ganha estatísticas e escala por metade do nível (Defesa, PV, ataque e dano) e redirecionamento de 1 ataque por combate no NP3; *Tiro Imobilizante* define teste de Corpo (meta 13 + Espírito) ao ser atingido e no fim de cada turno, com duração em turnos; *Flecha de Fogo* causa o dano normal da arma e aplica *Em Chamas*; *Tiro Perfurante* e *Disparo Relâmpago* esclarecem ataque/área; *Curar Ferimentos* troca “prece druídica” por bálsamo/ervas; *Passo do Vento* NP3 permite 1 ataque à distância como parte da Ação Menor.
- ***Olhos de Falcão* × *Arquearia*:** o traço não repete mais “sem penalidade de alcance longo” (a Arquearia NP3 cuida disso); o traço dobra o alcance ideal ou dá `+1` no Ataque à distância se não se mover.
- **Armas à distância novas (ordem de preço):** Zarabatana 30, Besta de Mão 35, Boleadeira 40, Arco Composto 150, Arco Trovejante 455 e Besta de Dysenai 1.950 PO. *Arco de Éter* sobe de 260 para **390 PO** e seu efeito no catálogo é sincronizado com o manual (`2d3 + 4`, ignora 3 de armadura; remove o `+1 Mente` divergente). *Lança de Dysenai* também é sincronizada com o manual.
- **Dysenai do Ranger:** *Arco de Dysenai*, *Lança de Dysenai* (existentes) e *Besta de Dysenai* (nova), todos Lendários de 1.950 PO.
- **Presets:** *Arco Longo* (`1d3+2`) e *Besta Pesada* (`2d3+1`) são corrigidos em `gameData.ts` para bater com o manual; novas armas entram nos presets.
- **Kit do Ranger:** mantido em 95 PO (Couro Trabalhado 45 + Arco Curto 40 + Adaga 10).

### 1.13 Clérigo, Paladino e itens sagrados (v3.8)

- **Radiante/Psíquico (B-02):** opção cirúrgica. *Chama Sagrada* e *Lança de Luz* passam a custar **2 PP**; mantida a regra de Radiante/Psíquico ignorar armadura física e usar metade da Resistência. *Lança de Luz* ganha alcance de 12m e Cego por 1 turno no NP3 mediante teste de Espírito (meta 12 + Espírito).
- **Identidades:** Clérigo é **suporte resistente** (README alinhado; a descrição do manual já estava); Paladino é o flex sagrado, com pico de dano contra Mortos-vivos/Corruptores/Dragões. *Voto de Justiça* **mantém +1/+2/+3** contra os três tipos e segue em monitoramento (B-08); texto corrigido para **Corruptores (Fiends)**.
- ***Paz*:** esclarecido que só atacar, causar dano ou usar poder hostil quebra a Paz; curar/ajudar quebra no NP1, não quebra no NP2; NP3 dá `+2` Defesa Física e Mágica até o fim do próximo turno.
- ***Anjo da Guarda*:** Reação 1×/combate; reduz o dano que deixaria aliado adjacente a 0 PV em `Espírito + 1d6/2d6`; NP3 anula o golpe e cura `1d6 PV`.
- ***Arma Espiritual*:** ataque automático 1×/turno por 3 turnos; dano `2d3/3d3/4d3` sem somar Espírito (resolve C-03). *Espíritos Guardiões* e *Onda de Trovão* ganham área, teste e duração explícitos; *Luz Sagrada* aplica Cego via teste de Espírito (meta 13 + Espírito).
- ***Escudo da Fé* do Clérigo renomeado para *Bênção da Guarda*:** evita duplicidade com o poder homônimo do Paladino; clareza nos demais poderes de cura, *Raio Guiador*, *Ira Divina*, *Martelo da Fé*, *Voz Divina* e *Coluna de Chamas*.
- **Paladino:** clareza em *Aura de Fé* (só Defesa Mágica), *Sacrifício* (Reação 1×/rodada; NP3 reflete dano radiante igual ao Espírito), *Zelo*, *Determinação* (aura de 4m), *Desafiar* (9m, Espírito meta 12 + Espírito, 1/2 turnos), *Expulsar o Profano* (6m, meta 13 + Espírito, Amedrontado e fuga por 1/2 turnos; falha por 5+ sofre 2d3 radiante), *Arma Sagrada*, *Destruição Divina* (dano extra não soma Espírito novamente) e *Círculo de Poder* (Concentração, 4m, +2 Defesa Mágica, Vantagem contra magias, 2/3/3 turnos, −2 dano mágico no NP3).
- **Reviver:** acesso e números atuais mantidos; texto-base padronizado (Ação Menor, 1×/combate, mesmo turno ou até 1 rodada depois, age imediatamente).
- **Itens sagrados novos (ordem de preço):** Água Benta 25 (consumível), Símbolo Sagrado de Prata 60 (foco), Escudo do Cruzado 130, Relicário do Amparo 155 (foco), Maça do Alvorecer 285, Martelo da Aurora 455, Maça de Dysenai 1.950 e Símbolo de Dysenai 1.950 (Dysenai lendários).
- **Kits:** Clérigo e Paladino mantidos em 75 PO (Couro Simples + Maça Cerimonial + Escudo Madeira; 25 PO para suprimentos).

### 1.14 Guerreiro, crítico e armas (v3.8)

- **Crítico Aprimorado (C-01/C-04):** mantida a expansão de margem (dois dados de face 5 ou 6). Documentado: `25,93%` sem Vantagem e `40,74%` com Vantagem (4d6, dois 5/6 entre os três dados mantidos). O NP3 continua com dano extra `+2` no crítico e derrubada por teste oposto de Corpo (`3d6 + Corpo` contra `3d6 + Corpo` do Guerreiro).
- **Ataque Imprudente:** permanece exclusivo do Bárbaro; a sinergia com Vantagem de outras fontes fica documentada e não altera o pacote do Guerreiro.
- **Poderes clarificados:** *Mestre de Armas* (categoria escolhida), *Escudeiro* (exige escudo), *Veterano* (Resistência Física), *Sentinela* (NP1 Interceptor: Golpe de Oportunidade contra quem sai do alcance de aliado a 1,5m de você, alvo a até 3m; NP2 Vantagem; NP3 para o alvo), *Duro de Matar* (gatilho 1×/combate e retorno com 1/3 PV), *Ambidestro* (mesmo alvo), *Tático* (troca de arma e ataque após disparo com limite), *Retomar o Fôlego* (Ação Principal, cura em si mesmo), *Postura Defensiva* (Ação Menor, até o início do próximo turno), *Ataque Preciso* (Ação Menor, Concentração), *Provocar* (9m, Espírito meta 12 + Espírito, 1/2 turnos), *Derrubar* (meta 12 + seu Corpo, Desvantagem no NP2), *Indomável* (Reação 1×/combate) e *Golpe do Comandante* (NP3: 1 Ação Menor extra neste turno, 1×/rodada, não acumula com Ação Adicional).
- **Surto de Ação:** 1×/rodada, sem gastar Ação; ganha 1 Ação Principal extra; não acumula com Ação Adicional; NP2 custa 3 PP e NP3 custa 3 PP e dá `+2m` de movimento.
- **Armas e escudo novos (ordem de preço):** Lança de Batalha 45, Espada de Guerra 100, Escudo de Batalha 195, Espada Rúnica 285, Machado de Guerra Rúnico 390, Espada do Guardião 455 e Espada de Dysenai 1.950 PO.
- **Dysenai do Guerreiro:** *Espada de Dysenai* (nova), *Machado de Dysenai*, *Bordão de Dysenai*, *Capa de Dysenai* e *Proteção de Dysenai* (existentes).
- **Kit do Guerreiro:** mantido em 85 PO (Couro Trabalhado 45 + Espada Curta 25 + Escudo Madeira 15; restam 15 PO).

### 1.15 Mago, foco arcano e itens (v3.8)

- **Escudo Arcano:** só cancelam o benefício **armadura física (Corpo ou Mente) e escudo**. Armaduras de Espírito (túnicas, mantos e vestimentas) são permitidas. Mantidos os valores (Def = 10 + Espírito, +1 no NP2, +2 e +1 Res Mágica no NP3) e o monitoramento B-09.
- ***Mísseis Mágicos*:** 3/4/5 mísseis (1d3 de dano direto ao PV cada), a até 9m, distribuíveis; sem rolagem de ataque, sem teste e sem somar atributo. Texto sem a variável “X =”.
- ***Sopro de Geada*:** linha de 1,5m de largura e 6/10/15m; dano de Frio 1d3/2d3/3d3; alvos que falharem em Corpo (meta 13 + Espírito) ficam Impedidos por 1 turno e com Desvantagem em testes de Corpo por 2 turnos.
- **Demais poderes clarificados:** *Recuperação Arcana* (1×/dia no descanso curto), *Detectar Magia* (4m/8m; não é a condição Concentração), *Sábio*, *Grimório Vivo* (poder ativo de outra classe, aprendido fora de combate; custo extra +2 → +1 PP), *Rajada Mística* (6m, Energia), *Mão Maga* (Concentração, tamanhos), *Passo Nebuloso* (6/10/12m, +2 Defesa Física e Mágica), *Onda de Choque* (áreas 2/4/6m, 1d3/2d3/3d3, empurra 2/3/4m, meta 12 + Espírito), *Sono* e *Paralisia* (1 alvo 9m, meta 12 + Espírito; máx. 2 turnos em elite/chefe), *Mão Necrótica* (9m, necrótico, Amedrontado via Espírito), *Invisibilidade* (condição Invisível), *Contramágica* (Reação 1×/rodada, 12m, PP gasto mesmo em falha), *Sugestão* (meta 13 + Espírito; NP3 2d6 turnos e Desvantagem), *Cone de Gelo* (2/4/6m), *Relâmpago* (linha 1,5m × 6/10/15m), *Orbe Relâmpago* (foco de metal; salto em cadeia), *Bola de Fogo* (área média 4m, 30m, Fogo, uma rolagem de ataque), *Explosão Solar* (áreas 2/4/6m, Radiante, Cego via Espírito) e *Metamorfose* (meta 14 + Espírito; Fera Predador/Forma Robusta com PV Temp e ataques definidos).
- **Itens de Mago (preços reajustados, ordem de preço):** Varinha de Aprendiz 50, Manto do Estudioso 195, Orbe Arcano 390, Varinha do Arquimago 520, Cajado Elemental 650 e Tomo de Dysenai 1.950 PO. Preços elevados porque o Mago tem o menor gasto de equipamento entre as classes.
- **Dysenai do Mago:** *Tomo de Dysenai* (novo), *Orbe de Dysenai* e *Manto Astral de Dysenai* (existentes), todos Lendários de 1.950/1.560 PO.
- **Kit do Mago:** mantido em 25 PO (Cajado 15 + Adaga 10; restam 75 PO).

### 1.16 Druida, formas e itens (v3.8)

- **Sem metal:** mantido como restrição de sabor (sem penalidade mecânica); itens novos de Druida indicam “sem metal” e são permitidos.
- **Pele de Árvore:** Defesa Física = o maior entre `10 + Corpo + escudo` e `10 + Espírito`; não pode usar armadura de Corpo ou Mente (escudo e armaduras de Espírito são permitidos). NP2/NP3 mantêm a fórmula e dão `+1/+2` de Resistência Física natural.
- **Bordão Místico:** armas de madeira (bordão, cajado ou bastão) usam Espírito no Ataque e Dano e contam como armas mágicas; NP2 `+1` dano; NP3 `+2` dano e alcance corpo a corpo de 2m.
- **Líder da Matilha (B-06/C-03):** lobos escalam por metade do nível: Defesa `12 + metade do nível`, PV `6 + 2× nível`, ataque `3d6 + metade do nível`, dano `1d3 + metade do nível` (não soma Espírito; metade arredondada para baixo); Concentração, 3 turnos; comandar todos os lobos custa 1 Ação Menor.
- **Forma Selvagem (redesenhada):** Ação Principal; não pode conjurar poderes nem falar na forma; termina ao chegar a 0 PV ou quando o jogador decide encerrar como Ação Menor; ao terminar, volta à forma normal com o PV que tinha antes de se transformar e **sem transferir o dano excedente**; após encerrar, bloqueio de 1 turno para usar Forma Selvagem novamente. NP1: Forma Ágil; NP2: adiciona Forma Predador; NP3: adiciona Forma Robusta. Soma metade do nível (arredondado para baixo) ao Ataque, Dano e Defesa da forma.
- **Formas Animais:** cada forma tem características próprias — Ágil (8m, Voo/Escalada/Furtividade com Vantagem em Mente pertinente, `+2` Defesa Física contra ataques à distância); Predador (7m, Vantagem em Furtividade/rastreamento, 18+ no ataque derruba); Robusta (5m, Resistência Física 2, `+2` em testes de Corpo para empurrar/derrubar/agarrar).
- **Demais poderes clarificados:** *Língua das Bestas*, *Caminho da Floresta*, *Sentido da Terra*, *Sobrevivente*, *Sangue Frio*, *Passo Sem Pegadas*, *Chicote de Espinhos* (ataque mágico a 4m, dano perfurante, puxa; Grandes+ testam Corpo), *Bagas de Vida* (duração até descanso longo, pode levantar aliado a 0 PV), *Esquentar Metal* (9m, 3 turnos, não soma Espírito), *Enredar* (12m, Concentração 3 turnos, meta 13 + Espírito, terreno difícil), *Muralha de Vento* (4m de largura a 9m, Desvantagem em projéteis) e *Convocar Relâmpagos* (Concentração até 3 turnos, Ação Principal + 1 PP por raio).
- **Metamorfose (Mago):** alinhada à Forma Selvagem apenas na regra de PV temporário — ao chegar a 0 PV, volta ao normal sem transferir o dano excedente ao PV real; mantém duração de 3/5 turnos e sem bloqueio.
- **Itens de Druida novos (sem metal, ordem de preço):** Chicote de Videira 45, Foice de Pedra 65, Escudo de Casca 95, Manto de Musgo 155, Cajado Florido 285, Totem Ancestral 390, Foice de Dysenai 1.950 e Totem de Dysenai 1.950 PO.
- **Dysenai do Druida:** *Foice de Dysenai* e *Totem de Dysenai* (novos), *Bordão de Dysenai*, *Orbe de Dysenai*, *Manto Astral de Dysenai* e *Capa de Dysenai* (existentes).
- **Kit do Druida:** Manto da Floresta (65) + Foice Druídica (25) = 90 PO (restam 10 PO); compatível com Pele de Árvore e sem metal.

### 1.17 Bárbaro, fúria e armas pesadas (v3.8)

- **Pele Grossa / Inabalável:** bônus natural de Defesa Física (acumula com escudo e itens); Resistência Física natural `-1/-2/-3` que não acumula com *Fúria* (mesma categoria de poder, use a maior).
- **Sentido Selvagem:** NP1 vira Vantagem em testes de Percepção para detectar emboscadas (em vez de “nunca sofre desvantagem por emboscada”); NP2 `+1` Iniciativa; NP3 `+2` Iniciativa e nunca é surpreendido.
- **Força Bruta:** deixa explícito o combo arma de duas mãos em 1 mão + escudo; custo `-2/-1/0` no Ataque e `-1` na Defesa do escudo no NP3.
- **Ataque Imprudente:** antes de um ataque corpo a corpo, concede Vantagem (4d6) e impõe `-2/-1/-1` de Defesa Física até o início do próximo turno (não acumula); NP3 `+1d3` de dano.
- **Crítico Brutal:** progressão explícita — NP1 `+1d3` e ignora 2 de armadura; NP2 `+1d6` (substitui o `+1d3`), mantém ignora 2 e Triplo 6 transborda metade do dano a 1 adjacente; NP3 `+2d6`, mantém ignora 2 e transbordo, e derruba o alvo (Caído).
- **Fúria:** Ação Menor, 1×/combate; `+2` no Dano de ataques físicos e `+1` de Resistência Física (não acumula com *Inabalável*); dura 2/3 turnos / o combate todo.
- **Salto Heroico:** Ação Principal; salta 4/6/8m sem corrida, sem provocar Golpe de Oportunidade pelo salto, e faz 1 ataque corpo a corpo ao pousar; NP2 `+1` dano; NP3 `+2` dano e derruba se acertar.
- **Pisotear:** Ação Principal; avança e atravessa 1 inimigo; alvo testa Corpo (meta 12 + seu Corpo), falha sofre `2/3/4 + seu Corpo` de concussão e fica Caído, sucesso sofre metade do dano; NP3 empurra 2m.
- **Rugido Assustador:** Ação Principal; inimigos na área testam Espírito (meta 13 + Espírito) ou têm Desvantagem no próximo ataque até o fim do próximo turno; NP3 também `-2m` de deslocamento; imunes a Medo não são afetados.
- **Golpe Esmagador:** Ação Principal; ataque com arma causa dano normal e reduz a Defesa Física do alvo em `2/3/4` até o fim do próximo turno dele (não acumula; 1× por alvo por combate).
- **Cabeçada:** Ação Principal; ataque corpo a corpo; se acertar, alvo testa Corpo (meta 13 + seu Corpo) ou fica Atordoado por 1 turno; NP2 Desvantagem no teste; NP3 também 1d3 de concussão.
- **Ataque Circular:** Ação Principal; uma única rolagem de ataque contra todos os inimigos a até 1,5m, cada um atingido sofre o dano normal da arma; NP2 `+1` dano em cada alvo; NP3 `+2` dano em cada alvo e empurra 2m.
- **Itens do Bárbaro novos (ordem de preço):** Pele de Fera 70 (armadura, +3 Res Física e +1 Intimidação), Machado do Carrasco 130, Martelo Quebra-Escudo 155, Machado Selvagem 285, Machado Sangrento 455 e Martelo de Dysenai 1.950 PO (Dysenai lendário).
- **Dysenai do Bárbaro:** *Martelo de Dysenai* (novo), *Machado de Dysenai*, *Bordão de Dysenai*, *Capa de Dysenai* e *Proteção de Dysenai* (existentes).
- **Kit do Bárbaro:** mantido em 85 PO (Couro Simples 20 + Martelo de Guerra 65; restam 15 PO).

### 1.18 Ladino, subterfúgio e itens (v3.8)

- **Ataque Furtivo (traço):** clareado como `1×/turno`, contra alvo com um aliado seu a até 1,5m dele; erro nessas condições ainda causa 1 de dano de raspão.
- **Poderes clarificados:** *Dedos Leves* (teste como Ação Menor; falha não dispara armadilha; trancas mundanas e carteiras no NP3), *Sentido de Perigo*, *Equilibrista*, *Assassino* (Vantagem contra quem não agiu; crítico só contra surpreso; NP3 maximiza dados de dano da arma no 1º turno), *Evasão*, *Ação Ardilosa* (manobra como Ação Menor; 1 PP → 0 PP no NP2 → duas manobras diferentes no NP3), *Distração* (9m; Desvantagem em Percepção/ataque; área 2m no NP2; Vantagem a aliado no NP3), *Golpe Oportuno* (Ação Menor, 1×/turno, arma leve/ágil; pode ser usado mesmo se o ataque principal errou), *Esquiva Sobrenatural* (Reação 1×/rodada), *Lâmina Venenosa* (duração na arma, meta 12 + Mente, 1d3/turno no NP3), *Bomba de Fumaça* (9m, áreas 2/4/6m, dura 1d3/1d6/2d6 turnos), *Desarmar* (1,5m, meta 12 + Mente, item cai → mão → +1d3 dano), *Passo das Sombras* (Ação Menor, Invisível em turnos, bônus no 1º ataque no NP3), *Golpe de Sorte* (Reação 1×/combate, nunca em falha crítica, custo 2 PP no NP2/NP3, Sucesso Crítico no NP3) e *Agilidade* (1×/rodada, sem gastar Ação; 2 Ações Principais; não acumula com Ação Adicional/Surto de Ação).
- ***Golpe Sujo*:** evolução por duração de Cego (já impõe Desvantagem e Vantagem contra o alvo): Ação Menor, 1 alvo a 1,5m testa Corpo (meta 12 + seu Mente) ou fica Cego por `1d3` / `2d3` / `2d3` turnos (máx. 2 turnos em elite/chefe); NP3 também causa `1d3` de dano contundente.
- **Itens do Ladino novos (ordem de preço):** Estilete de Seda 35, Frasco de Fumaça 35 (consumível), Manto Noturno 155 (armadura Mente), Punhal Sombrio 390, Traje do Véu 520 (armadura Mente), Lâmina Fantasma 715 e Estilete de Dysenai 1.950 PO.
- **Dysenai do Ladino:** *Estilete de Dysenai* (novo), *Agulha de Dysenai*, *Lâmina Réquiem de Dysenai*, *Manto de Sombras de Dysenai* e *Capa de Dysenai* (existentes).
- **Kit do Ladino:** mantido em 90 PO (Traje de Infiltração 50 + Rapieira 40; restam 10 PO).

### 1.19 Ajustes da v3.9 — resistência natural, PV/PP e clareza de dano

- **Dano (regra mantida e esclarecida):** dano = dados + bônus fixo + atributo, uma única vez. Armas usam o atributo da coluna Atributo; poderes usam Espírito + foco + dados/bônus fixo. As tabelas listam apenas os dados e o bônus fixo; exceções são explícitas no próprio item/poder (*Mísseis Mágicos* não soma atributo e causa dano direto ao PV; *Arma Espiritual*, *Esquentar Metal*, *Líder da Matilha* e *Mestre das Feras* usam apenas o dano listado; *Destruição Divina* não soma Espírito novamente). O teste de ataque mágico é `3d6 + Espírito`, separado do cálculo de dano. Foram removidas as marcações redundantes “(soma Espírito)” de *Rajada Mística* e “(soma Mente)” de *Funda*.
- **PV/PP:** **+5 PV e +5 PP fixos na criação** para todas as classes, além dos dados e do bônus da classe.
- **Resistência natural:** Resistência Física natural = `floor(Corpo ÷ 4)`; Resistência Mágica natural = `floor(Espírito ÷ 4)`, sempre arredondando para baixo. É categoria separada que soma com armadura, escudo, itens e com o maior bônus de poder/traço; bônus de poder/traço entre si não se acumulam, use o maior.
- **Formas e invocações:** formas e transformações usam os atributos ativos do bloco; a Forma Robusta (Corpo 15) fica com 3 naturais + 2 da forma = **RF 5**. Criaturas ou efeitos sem atributos no bloco usam apenas os valores listados.
- **Monstros:** **+1 de Resistência** em todas as criaturas; as faixas do Gerador de Monstros Express e os blocos do Bestiário já incluem o bônus. `Res` continua sendo um valor único para dano físico e mágico (Psíquico e Radiante usam metade, arredondada para baixo).
- **Playtest:** cenário B testado com dano por atributo, +5 PV/PP, resistência natural `÷ 2` e `÷ 4` e `Res +1`; o pacote recomendado usa `÷ 4`.

### 1.20 Ajustes da v3.10 — cenário A, monstros, Chama Sagrada e formas

- **Resistência natural:** adotado o cenário A — Resistência Física natural = `floor(Corpo ÷ 2)` e Resistência Mágica natural = `floor(Espírito ÷ 2)`, sempre arredondando para baixo. Permanece como categoria separada que soma com armadura, escudo, itens e o maior bônus de poder/traço.
- **Formas animais:** ataque, dano, defesa e testes das formas continuam usando os atributos ativos do bloco, mas a Resistência Física natural da forma mantém `floor(Corpo da forma ÷ 4)` (Forma Robusta: 3 + 2 = **RF 5**), evitando que o novo divisor torne formas com Corpo alto quase imunes.
- **Chama Sagrada:** custo sobe de 2 para **3 PP**; dano passa a `1d3` / `2d3` / `2d3 + 1` radiante (NP1/NP2/NP3). Ajuste para conter o ganho de eficiência do dano Radiante (metade da RM) sob o cenário A.
- **Monstros Nv 5–8:** compensação pelo aumento de resistência dos personagens: Defesa +1, `Res` +1 e Atk +2 nas criaturas e faixas do Gerador de Monstros Express. Faixa Nível 5: Def 17–20, Res 8–9, Atk `2d6 + 6`; faixa Elite (6–8): Def 19–22, Res 10–12, Atk `3d6 + 5`.
- **Monstros Nv 9–10:** revisão de Atk, PV, Def e Res para corrigir a letalidade extrema em grupo. Faixa Supremos (9–10): PV 80–115, Def 19–21, Res 10–11, Atk `3d6 + 3` a `4d6 + 3`. Blocos: Lich 80 PV/Def 19–21/Res 10/Atk 3d6+3; Mbói Tu'ĩ 90/19–21/10/3d6+4; Uakti 85/19–21/10/3d6+3; Dragão Ancestral 105/20–21/11/4d6+3; Moñái 105/20–22/11/4d6+3; Tau 105/20–21/11/3d6+4.
- **Playtest:** harness `tests/playtest/v310-balance.test.ts` corrigido para modelar *Baluarte*, *Escudeiro*, *Aura de Fé*, *Arma Sagrada* Radiante no NP3, *Lâmina Dançante*, *Zombaria Viciosa*, *Forma Selvagem* e companheiro do Ranger; limitações white-room (cura/controle/posição) documentadas. Saídas em `qa/v3.10/`.

### 1.21 Ajustes complementares da v3.10 — Zombaria Viciosa e controle do Bardo

- **Zombaria Viciosa:** dano sobe para `1d3+2` / `2d3+2` / `3d3+3` (NP1/NP2/NP3), mantendo o alcance mágico e a **Desvantagem no próximo ataque** do alvo. Ajuste complementar aplicado ainda na v3.10, focado no PvP do Bardo como controlador.
- **Decisões mantidas após a bateria de testes:** Radiante e Psíquico continuam usando **metade da Resistência Mágica** (sem RM cheia); a *Forma Selvagem* do Druida **não soma Corpo** ao dano; *Curar Ferimentos* segue restrito a aliados; *Chama Sagrada* (3 PP, `1d3/2d3/2d3+1`) e os monstros da v3.10 permanecem.
- **Harness de controle:** o harness passou a modelar os riders oficiais do Bardo que faltavam — *Zombaria Viciosa* aplicando Desvantagem no próximo ataque, *Acorde Ressonante* com teste de Corpo (meta 12 + Espírito) e `-2` de Resistência Física até o fim do próximo turno do alvo, e *Distorção Sonora* (2 PP, Atordoado por 1/2/2 turnos, teste de Espírito ao ser afetado e no fim de cada turno, máximo de 2 turnos em elite/chefe, intervalo/imunidade de 1 turno contra reaplicação e dano sônico de `1d3` no NP3). *Encantador*, *Invisibilidade*, *Sono*, *Padrão Hipnótico*, *Sugestão* e *Truque de Palco* seguem fora do modelo ou documentados como limitação.
- **PvP de equipe:** adicionada comparação 4v4 (Equipe A × Equipe B) por nível para medir o controle do Bardo em grupo, além do PvP 1v1 e do PvE.
- **Resultados:** `tests/playtest/v310-balance.test.ts` e `qa/v3.10/resultados-harness-v5-bardo.json`; relatório em `qa/v3.10/RELATORIO_HARNESS_V5_BARDO.md`.

### 1.22 Ajustes da v4.0 — PV/PP Extra, dano natural, condições, Druida e Draconato

- **PV Extra e PP Extra:** não expiram, sobrevivem ao descanso longo e somam com a estalagem; são consumidos antes do PV/PP base. Só o valor base conta para efeitos que olham PV/PP atual. Fontes diferentes acumulam; da mesma fonte vale o maior, que substitui e renova a antiguidade. O consumo é sempre da fonte mais antiga para a mais recente. Alvos a 0 PV são inválidos para PV Extra (sem conversão e sem gasto).
- **Forma Selvagem:** os PV da forma são o PV base da forma; PV Extra de outras fontes são consumidos antes e preservados ao encerrar a forma; o dano excedente não é transferido.
- **Rerrolagens:** regra geral — sempre fica o melhor dos dois resultados, usando a ordem de qualidade do Pequenino.
- **Dano elemental natural:** dano elemental consequente (queimação de *Esquentar Metal*, fogo/condições, terreno, venenos contínuos) ignora RM e o `Res` das criaturas; dano direto de ataques/poderes permanece mágico normal. Reduções específicas de efeitos/itens continuam valendo.
- **Condições simplificadas:** *Em Chamas* e *Envenenado* não têm remoção por Ação ou teste genérico; duração padrão `1d3` turnos ou a indicada pela fonte; remoção antecipada só por efeito específico (água, Antídoto, cura, poder). Danos contínuos dessas condições e de *Intoxicado* são naturais. *Lâmina Venenosa* passa a `1d3` turnos (`1d3+1` no NP2).
- **Novas condições:** *Congelado* (Desvantagem em todas as rolagens de teste e deslocamento −2m, sem dano) e *Eletrocutado* (`1d3` de Elétrico natural no início de cada turno); duração `1d3` turnos.
- **Druida:** traço ganha Vantagem em Sobrevivência e Percepção em ambiente natural e concede +1 PP ao grupo em todo descanso curto (PP cheio vira PP Extra). *Bênção da Terra* (2 PP, Ação Menor, 9m, 1×/combate; `1d3` / `1d3+1` / `1d6+1` PV Extra e remove Envenenado no NP3; pode ser usada antes da iniciativa consumindo a Ação Menor do primeiro turno; alvo a 0 PV é inválido), *Raízes Guardiãs* (Reação 2 PP 1×/rodada; Vantagem/rerrolagem contra empurrão, derrubada e agarrão; contra-ataque Impedido no NP3), *Toque Primordial* (2 PP, Ação Principal, ataque mágico corpo a corpo com Espírito, `1d6` / `2d3` / `2d6` + Espírito do elemento escolhido; no acerto o alvo testa Corpo, meta 12 + Espírito, para evitar a condição elemental por `1d3` turnos) e novas *Bagas de Vida* (lote único, 3/4/5 frutos que curam `1d3` / `1d3+1` / `1d6`, 1 fruto = 1 ração, alimentar aliado a 0 PV é Ação Menor e desperta imediatamente).
- **Clérigo:** +1 PV em descanso curto vira PV Extra se o aliado já estiver com PV cheio.
- **Draconato:** perde +1 Corpo; ganha o poder natural *Sopro Elemental* (Ação Menor, cone pequeno de 2m partindo de si, acerta aliados; rolagem individual `3d6 + maior(Corpo, Espírito)` contra Defesa Mágica; dano `1d3/2d3/3d3 + metade do maior atributo`; **3 PP fixos** em todos os graus; sobe de grau gastando NP; sem limite por combate, recarga ou escala no nível 15; não aprendível; inativo em *Forma Selvagem*; conta como poder normal nos demais efeitos).
- **Decisões finais:** resistência elemental do Draconato (metade do dano) foi avaliada no QA e **descartada**; o Draconato permanece sem resistência. O *Toque Primordial* baixou de 3 para **2 PP** após o QA. Impactos das condições simplificadas e do dano natural seguem monitorados em mesa.
- **QA/playtest:** `qa/v4.0/` (resultados e relatório da bateria) e harness `tests/playtest/v400-qa.test.ts`.

### 1.23 Ajustes pós-QA da v4.0 — Defesa por Mente, Esquiva, Toque e Draconato

- **Defesa Física por atributo principal:** classes cujo atributo principal é Mente (**Ladino, Ranger e Bardo**) usam `10 + Mente + bônus externos (até +5)`; as demais classes (Bárbaro, Guerreiro, Paladino, Mago, Druida e Clérigo) usam `10 + Corpo + bônus externos (até +5)`. O escudo entra no limite externo de +5 já existente.
- **Restrição de armadura:** para usar Mente na Defesa Física, o personagem não pode usar armadura de Corpo; se usar, a base volta a ser Corpo. Escudos e armaduras de Mente ou Espírito continuam permitidos. Assim, Mente dá Defesa alta com redução baixa, sem acumular com Placas.
- **Esquiva como Reação:** `Reação, 1×/rodada`, contra qualquer ataque físico visível (corpo a corpo ou à distância): role `3d6 + Mente`; se o resultado for maior que a Defesa Física atual, use-o como Defesa contra aquele ataque. Consome a Reação e concorre com Golpe de Oportunidade, Esquiva Sobrenatural, Palavras Cortantes, Contramágica, Raízes Guardiãs etc.
- **Pele de Árvore e Escudo Arcano:** não mudam; Druida e Mago são classes de Espírito e continuam usando Corpo na base física (Pele de Árvore mantém a opção por Espírito; Escudo Arcano substitui a base por Espírito).
- **Toque Primordial:** a condição elemental agora exige teste de **Corpo (meta 12 + Espírito)** do alvo; o dano direto permanece. O poder continua custando 2 PP.
- **Draconato:** o custo do *Sopro Elemental* é **fixo em 3 PP** em todos os graus (em vez de 3/4/5).
- **Métrica de QA:** o harness passou a medir a frequência do piso de 1/3 por versão (v3.8 → v4.0), além do impacto de Mente e dos poderes/itens defensivos; resultados em `qa/v4.0/`.

> **Nota histórica:** o limite externo de +5 citado nesta seção foi removido na rodada 2 (ver 1.26), e o piso de 1/3 citado na métrica foi substituído por dano mínimo 1 na rodada 3 (ver 1.27).

### 1.24 Decisão final da v4.0 — resistência natural `floor(atributo ÷ 4)` (V1)

- **Regra adotada:** Resistência Física natural = `floor(Corpo ÷ 4)` e Resistência Mágica natural = `floor(Espírito ÷ 4)` para personagens e formas. O `Res` único das criaturas permanece como está no bestiário.
- **Motivo:** o QA de variantes mostrou que o piso de 1/3 aumentou muito na v3.10 com `floor(atributo ÷ 2)`, sobretudo contra armaduras pesadas. A V1 reduz o piso sem aumentar o dano dos monstros e sem criar um teto percentual de redução.
- **Resultado no QA (modelo simplificado):** piso físico médio `51,6% → 22,3%`; Nv 5 pesado `83,3% → 16,7%`; Nv 10 pesado `76,1% → 33,6%`; Nv 1 pesado permanece `66,7%`; cenários mágicos `~0%`; rodadas médias estimadas `11,35 → 8,98`.
- **Mantido:** o piso de 1/3 continua como rede de segurança; V2 (teto de 50%), V4 (dano +2/+3) e V5 (híbrido) foram testadas e **não adotadas**. Os blocos de monstros e seus bônus da v3.10 permanecem; acompanhar a letalidade nos níveis iniciais.

> **Nota histórica:** o piso de 1/3 citado foi substituído por dano mínimo 1 na rodada 3 (ver 1.27).

### 1.25 Teste de recalibração das armaduras — Defesa +1 a +5 e Resistência modesta

- **Escopo:** 26 armaduras oficiais (8 de Corpo, 8 de Mente, 10 de Espírito). **Escudos e equipamentos secundários ficam como estão** nesta rodada (15 itens, +1 a +7 de Defesa).
- **Defesa na armadura:** todas as armaduras agora concedem Defesa — Física nas de Corpo/Mente e Mágica nas de Espírito — entre **+1 e +5**, seguindo a raridade/preço: Comum +1; Incomum +2; Raro +3 (topo da faixa/mágico pode chegar a +4); Muito raro +4; Lendário +5. Exemplos: Couro Simples +1; Brúnea +2; Cota de Malha +2; Placas +3; Mithril +4; Capa de Dysenai +5; Manto Noturno +3; Traje do Véu +4; Manto de Sombras +5; Vestimenta do Arquimago +4; Manto Astral +5.
- **Resistência modesta:** a Resistência Física/Mágica das armaduras foi reduzida para aproximadamente **metade da anterior**, arredondando para baixo, com faixa 0–5. Exemplos: Couro Simples 1→0; Couro Trabalhado 2→1; Brúnea 4→2; Cota 6→3; Placas 8→4; Mithril 6→3 e Res Mágica 4→2; Manto de Sombras 3→1; Capa de Dysenai 10→5 (Física e Mágica). A Resistência natural `floor(atributo ÷ 4)` e o piso de 1/3 permanecem.
- **Ajustes pontuais:** a **Capa de Runas** (105 PO) agora dá `+2 Defesa Mágica e +1 Resistência Mágica`, deixando de ser dominada pelo Manto da Floresta (65 PO, `+2 Defesa Mágica`); a **Capa de Dysenai** foi corrigida de 1.300 para **1.560 PO** no catálogo, alinhada à regra de itens “Dysenai” Lendários (1.301+).
- **Teto de +5:** mantido nesta rodada e aplicado ao total externo (armadura + escudo + itens + poderes) na ficha. A remoção da regra explícita ficou registrada para avaliação futura e foi aplicada na rodada seguinte (ver 1.26).
- **App/MCP:** a ficha passou a somar automaticamente o `defBonus` da armadura equipada (`armorDefBonus`) dentro do teto externo de +5; o gerador de NPC do MCP já somava `defBonus` de armadura/escudo. Efeitos de Defesa/Resistência Mágica de armaduras de Espírito continuam no texto/efeito do item e nos campos manuais da ficha.
- **QA:** `tests/playtest/v400-armaduras.test.ts`, resultados em `qa/v4.0/resultados-armaduras-v400.json` e relatório em `qa/v4.0/RELATORIO_ARMADURAS_V4.0.md`. Resumo (16 cenários, um ataque por rodada, sem crítico/cura, teto +5 ativo): piso 1/3 físico médio **34,1% → 9,6%**; geral **24,7% → 6,6%**; mágico **3,9% → 0%**. Acerto médio **63,6% → 48,2%**; dano médio por acerto **6,60 → 8,38**; DPR médio **3,99 → 4,17 (+4,4%)**; rodadas estimadas médias **13,68 → 14,60**. Físico: DPR **4,38 → 4,64 (+6,1%)**; mágico **3,15 → 3,12 (-1,1%)**.
- **Leitura do teste:** a mudança reduz muito a frequência do piso e altera a distribuição de proteção. Em geral o DPR médio fica próximo, mas há casos assimétricos: no **Nv 10 pesado** (Placas), o DPR sobe de 6,60 → 9,09 porque +3 de Defesa reduzem pouco o acerto contra ataque de atributo 18, enquanto a Resistência cai de 11 → 7; no **Nv 5 pesado com Escudo Torre**, o DPR cai de 2,63 → 2,07 (o teto de +5 é atingido); o **Manto Astral** fica mais fraco contra magia porque o antigo +6 de Defesa Mágica já era limitado a +5 na ficha e a Resistência Mágica cai de 3 → 1. Esses pontos ficam para a próxima rodada de ajuste.
- **Ideias futuras registradas (não aplicadas):**
  - **Pacote Base 5:** reduzir a constante da Defesa de `10` para `5` e, possivelmente, restaurar a Resistência natural `÷2` para compensar o aumento de acerto (em atributos iguais, a chance base iria de 62,5% para 98,1%, tornando armadura quase obrigatória); reavaliar também o teto de +5.
  - **Remoção da regra explícita do limite de +5:** deixar os próprios valores de Defesa/Resistência dos itens (e preços/raridade) como freio, avaliando junto com os escudos.
  - **Escudos:** revisar em rodada própria; nesta rodada permanecem com os valores atuais (+1 a +7 e efeitos).

> **Nota histórica:** os escudos (+1 a +7) foram recalibrados na rodada 2 (ver 1.26), o teto de +5 foi removido na mesma rodada e o piso de 1/3 foi substituído por dano mínimo 1 na rodada 3 (ver 1.27). Os bônus de Defesa/Resistência Mágica dos itens passaram a ser estruturados e automáticos na ficha na revisão da v4.0 (ver 1.30).

### 1.26 Remoção do teto externo de +5 e recalibração dos escudos (rodada 2)

- **Decisão:** o limite externo de **+5** foi removido do jogo — regra, ficha, MCP, manual, README e glossário. Não há mais corte do total externo: bônus de armadura, escudo, itens e poderes somam integralmente. O freio passa a ser o valor dos próprios itens, calibrados por raridade/preço na régua atual de **+1 a +5 por item**, sem podar o total depois.
- **Escudos (15 itens):** rebalanceados na mesma régua das armaduras, mantendo os efeitos atuais. Mudanças: **Escudo Torre** 80 PO (Incomum) +3 → **+2**; **Escudo Espelhado** 390 PO (Raro) +2 → **+3**; **Escudo De Mithril** 585 PO (Muito raro) +5 → **+4**; **Proteção de Dysenai** 1.950 PO (Lendário) +7 → **+5**; **Tomo Guardião** 155 PO (Raro) +2 → **+3 Defesa Mágica** (item apenas de Defesa Mágica; `defBonus` físico 0). Demais escudos mantidos. O **Escudo de Batalha** continua como único escudo com Resistência Física (+1).
- **Regras mantidas:** Resistência natural `floor(atributo ÷ 4)` (V1), piso de dano de 1/3, valores e efeitos dos escudos não listados acima, 26 armaduras da rodada 1 e versão **4.0.0**.
- **App/MCP:** `calculatePhysicalDefense`, ficha, prévia de salas e MCP somam o total externo sem `Math.min(5, ...)`; a ficha exibe `externo (+N)`. No MCP, `bonus_externo_defesa_aplicado` passa a ser igual a `bonus_externo_defesa`; `validar_item` alerta bônus acima de +5 como fora da régua atual do catálogo, não como teto global. Efeitos de Defesa Mágica de itens continuam no texto/efeito e nos campos manuais da ficha; o Tomo Guardião foi ajustado para +3 no efeito e coberto pelo teste.
- **QA:** harness `tests/playtest/v400-escudos.test.ts`, resultados em `qa/v4.0/resultados-escudos-v400.json` e relatório em `qa/v4.0/RELATORIO_ESCUDOS_V4.0.md`. 24 cenários, um ataque por rodada, sem crítico/cura, três estados: rodada 1 (teto +5, escudos antigos) → sem teto (escudos antigos) → rodada 2 (sem teto, escudos novos). Todos: acerto **50,8% → 39,6% → 41,7%**; DPR **4,67 → 3,53 → 3,72**; rodadas médias **13,86 → 23,02 → 18,40**; piso 1/3 **5,0%** nos três (só depende de Resistência). Físico: DPR **5,00 → 3,65 → 3,97**; mágico: DPR **3,68 → 3,16 → 2,95**.
- **Leitura do teste:** remover o teto já derruba muito o DPR; rebalancear os escudos reduz o excesso, mas a rodada 2 ainda fica mais defensiva que a rodada 1 em médias. Combos raros/lendários continuam passando de +5 (ex.: Placas + Escudo de Mithril externo 8 → 7; Capa de Dysenai + Proteção de Dysenai 12 → 10; Manto de Sombras + Escudo de Batalha 8; Manto Astral + Tomo Guardião 7 → 8 na Defesa Mágica). O caso mais extremo é a soma de dois itens lendários de +5, que chega a +10 em um único personagem.
- **Ideias futuras registradas (não aplicadas):**
  - **Régua por item +7/+10 para raros/lendários:** avaliar com calma se armaduras e escudos de níveis altos justificam subir a régua por item de +5 para +7 ou +10, junto com a ofensiva dos monstros de Nv 10+ e o impacto de combos acima de +5. Nesta rodada a régua permanece +5 por item.
  - **Pacote Base 5:** reduzir a constante da Defesa de `10` para `5` e, possivelmente, restaurar a Resistência natural `÷2`; reavaliar junto com a régua de itens.
  - **Focos e acessórios com Defesa Mágica:** revisar em rodada própria (ex.: Anel Escudo +3, Livro Arcano +2/−1); fora do escopo desta rodada de escudos.

> **Nota histórica:** o piso de dano de 1/3 citado nesta seção foi substituído por dano mínimo 1 na rodada 3 (ver 1.27). Os bônus estruturados de Defesa/Resistência Mágica de armaduras, escudos e focos passaram a ser automáticos na revisão da v4.0 (ver 1.30).

### 1.27 Dano mínimo 1 (substituição do piso de 1/3)

- **Decisão:** removido o cálculo de mínimo `1/3 do dano original (arredondado para baixo, mínimo 1)`. Todo ataque que acerta causa pelo menos **1 de dano** após a redução. O `+1d6` do crítico entra no dano original; Crítico Caótico continua ignorando reduções; imunidades continuam ignorando o mínimo.
- **Motivo:** simplificação. A regra passa de `max(max(1, floor(dano/3)), dano - redução)` para `max(1, dano - redução)`, sem divisão nem arredondamento. O mínimo 1 também é estritamente mais raro que o piso de 1/3: só entra quando a redução cobre todo o dano, e não quando deixa menos de um terço.
- **Impacto com os valores atuais (rodada 2):** no conjunto dos 24 cenários de `v400-escudos`, o DPR médio fica praticamente igual (**3,716 → 3,712**) e a frequência média do mínimo entre acertos cai de **4,98% → 4,21%** — quase toda concentrada nos dois cenários de Nv 1, onde as duas regras produzem o mesmo dano (1,50 por acerto). Excluindo Nv 1, a frequência cai de cerca de **0,9% para 0,05%** entre acertos. Exemplos: Nv 5 Placas + Escudo de Batalha (Red 7) 8,3% → 0% (dano/acerto 6,08 → 6,00); Nv 10 Placas (Red 7) 1,2% → 0,1% (10,01 → 10,00); Nv 10 Capa de Dysenai (Red 8) 2,7% → 0,4% (9,04 → 9,00).
- **Builds extremas de Resistência:** como o piso cai de 1/3 para 1, tanques muito empilhados ficam um pouco mais fortes quando o mínimo entra. Exemplos: Red 10 no Nv 5 contra 2d6+6 → 58,3% → 16,7% dos acertos no mínimo e dano/acerto 4,25 → 3,28; Red 13 no Nv 10 contra 4d6+3 → 66,4% → 15,9% e 5,74 → 4,35; Red 13 contra 3d6+4 → 90,7% → 37,5% e 4,55 → 2,46. O mínimo 1 continua raro em builds e golpes típicos; se ficar corriqueiro em mesa, o ajuste recomendado é rever Resistência ou dano dos monstros, não reintroduzir a conta de 1/3.
- **App/MCP/docs:** `calculateDamage` e a prévia de dano da ficha usam mínimo 1; o cálculo do MCP retorna `dano_final = max(1, dano_original - reducao)`; manual, README, glossário e tool descriptions sincronizados. Os harnesses históricos das rodadas 1 e 2 (`v400-armaduras`, `v400-escudos`, `v400-qa`) congelam localmente a fórmula antiga de 1/3 para os baselines continuarem reproduzíveis; os testes atuais cobrem a regra nova.
- **Relatório:** análise registrada em `qa/v4.0/RELATORIO_DANO_MINIMO_V4.0.md`.

### 1.28 Ajuste gradual do ataque base dos inimigos (Nv 5+)

- **Decisão:** aumentar **somente o ataque base (`Atk`)** dos inimigos de Nv 5+, em quatro faixas alinhadas ao Gerador de Monstros Express: **Nv 5 +1**, **Elite (6–8) +2**, **Supremos (9–10) +3** e **Lendários (11–15) +4**. Danos de habilidades especiais não mudam.
- **Aplicação:** atualizados os 26 blocos do Bestiário de Nv 5–10 (incluindo a Hidra `2d3 + 4 → 2d3 + 6` e a variante opcional `1d6 + 2 → 1d6 + 4`), a tabela do Gerador de Monstros Express (`2d6 + 7`; `3d6 + 7`; `3d6 + 6 a 4d6 + 6`; `4d6 + 10`) e `MONSTER_TIERS` em `src/data/monsterData.ts`; `functions/_lib/mcp/generated-data.ts` regenerado. Nv 1–4 permanecem intactos.
- **Motivo:** o jogo ficou mais defensivo após a remoção do teto de +5 e o rebalanceamento de escudos/armaduras, e o mínimo 1 favorece um pouco builds de Resistência alta. O escalonamento progressivo acompanha o poder dos personagens e evita concentrar todo o aumento já no Nv 5.
- **QA (22 cenários de Nv 5+, com mínimo 1):** DPR médio **3,99 → 4,88 (+22,4%)**; rodadas médias **17,56 → 14,67**. Por faixa: Nv 5 (+1) **2,88 → 3,24 (+12,2%)**, rodadas **18,78 → 16,55**; Nv 9–10 (+3) **5,10 → 6,53 (+28,1%)**, rodadas **16,33 → 12,78**. Físico: DPR +23,5%; mágico: +17,9%. Frequência do mínimo 1 entre acertos: 0,05% → 0,00%. Exemplos: Nv 10 Placas 6,6 → 5,1 rodadas; Placas + Mithril 12,0 → 9,2; Placas + Proteção de Dysenai 16,0 → 12,3; Capa de Dysenai + Proteção 41,1 → 30,9; Manto Astral + Tomo 28,5 → 23,1.
- **Leitura:** o ajuste encurta os combates de Nv 5+ e dá mais pressão ao alto nível, mas não elimina a longevidade de combos com Defesa muito alta (o problema principal segue sendo errar pouco, não só o dano). O DPR médio de Nv 5+ fica próximo do baseline da rodada 1 (4,88 vs 5,03), com rodadas ainda um pouco acima (14,67 vs 12,58). Monitorar letalidade em Nv 5–8, principalmente contra grupos sem armadura, e especiais continuam fora deste ajuste.
- **Relatório:** `qa/v4.0/RELATORIO_ATAQUES_INIMIGOS_V4.0.md`.

### 1.29 Bateria completa PvE/PvP — baliza do caminho do meio

- **Objetivo:** testar o estado final da v4.0 em 93 cenários (PvE solo, PvE grupo com dois monstros e com chefe único, PvP duelos e equipes 2v2), com 1.000 batalhas determinísticas por cenário, regras de borda e catálogo. Perfis-arquétipo de Nv 1/5/10 com atributos médios e equipamento intermediário; ataques básicos, críticos/falhas/proezas, mínimo 1, sem poderes/condições/Esquiva na simulação (Esquiva testada à parte).
- **Caminho do meio (faixas usadas como baliza):** PvE solo 35–75%, PvE grupo 55–85%, PvP 35–65%; ritmo 3–12 rodadas. Fora da faixa: <15%/>85% de vitória ou <2/>18 rodadas.
- **Regras e bordas:** mínimo 1 confirmado (não corriqueiro: 0,69% dos acertos na bateria; ≈2,1% no Nv 1 e ≈0% no Nv 5/10); Defesa sem teto (Corpo 12 + externo 10 = 32; teto antigo 27); Mente bloqueada por armadura de Corpo (32 → 25); crítico/proeza contra Defesa extrema elevam o acerto de 16,2% para 18,98% (não há invulnerabilidade); 0 empates/timeouts em 93 mil batalhas.
- **PvE:** Nv 1 trivial em ataque básico (≈99–100% solo/grupo); Nv 5 grupo contra Gigante + Anhangá **81,6%** em 7,0 rodadas (equilibrado); Nv 10 grupo contra Dragão + Tau **0%** em 5,6 rodadas (fora da faixa); Nv 10 grupo contra Dragão único **62,0%** em 8,8 rodadas (equilibrado). PvE solo é binário (Nv 1 ≈99%; Nv 5 só tanque físico 37,6% vs físico; Nv 10 0%).
- **PvP:** 23/45 duelos equilibrados, 10 em atenção, 12 fora (conjurador/suporte contra Bruto/Especialista em 1–2 rodadas); espelhos entre 48,1% e 51,9%; equipes 2v2: 5 equilibradas, 7 em atenção, 0 fora, rodadas 3,8–16,4.
- **Leitura/decisão (caminho do meio):** sem mudança de regra nesta rodada. O ponto doce do PvE em ataque básico é Nv 5 com dois monstros e Nv 10 com um chefe; par de Supremos em Nv 10 deve ser tratado como encontro mortal ou chefe + adds, não como “médio”, até uma bateria com poderes/Esquiva. PvP básico é curto e pedra-papel-tesoura; se for modo competitivo, incluir poderes/reações/equipamento antes de mexer em HP/dano.
- **Relatório e harness:** `qa/v4.0/RELATORIO_BATERIA_COMPLETA_V4.0.md`, `qa/v4.0/resultados-bateria-completa-v400.json` e `tests/playtest/v400-bateria-completa.test.ts`.

### 1.30 Correções da revisão de documentação e aplicação (v4.0)

- **Aviso falso removido:** a ficha não exibe mais “Limite de +5 aplicado…”; o teto externo já havia sido removido na rodada 2 e o app mantém a soma integral dos bônus externos.
- **Bônus mágicos automáticos:** armaduras, escudos e focos oficiais ganharam campos estruturados (`magicDefBonus`, `magicResBonus`; no personagem, `armorMagicDefBonus`, `armorMagicResBonus`, `shieldMagicDefBonus`, `shieldMagicResBonus`). Equipar/desequipar, vender, normalizar, compartilhar, resumo/prévia de salas e `gerar_npc` do MCP somam esses bônus automaticamente, sem teto. Os campos manuais de bônus mágico continuam como **extras** para poderes/acessórios; fichas legadas são migradas para a v2 (ver 1.31).
- **Livro Arcano:** `+2 Def Mágica` e `-1 Def Física` agora são estruturados; o bônus físico negativo é aceito no escudo/foco e soma normalmente (inclusive em share/MCP).
- **Capa de Dysenai:** passa a ser armadura pura de **Corpo** (`attribute: 'corpo'`), sem o antigo `corpo/espirito`; efeitos e valores atuais preservados. Manto de Sombras = Mente; Manto Astral = Espírito.
- **Ataques com arma:** o ataque rápido usa o atributo da arma equipada (Corpo, Mente ou Espírito; armas de atributo duplo usam o maior total) em vez de sempre Corpo. A detecção de arma de duas mãos usa mochila/catálogo (e o sufixo `[2 Mãos]` de presets legados), sem depender da lista legada `WEAPONS`.
- **Salas:** `summaryFromSheet` e a prévia de ficha compartilhada usam o atributo de defesa da classe (Mente para Ladino/Ranger/Bardo), respeitam armadura de Corpo e incluem os bônus mágicos automáticos.
- **Sincronização de textos:** sete efeitos do catálogo foram alinhados ao manual (Tomo Guardião, Escudo Espelhado, Escudo De Vidro, Escudo De Mithril, Proteção de Dysenai, Capa de Duelo e Manto de Sombras de Dysenai); o cabeçalho da ficha agora mostra `Defesa Mágica (10 + Espírito + externos)`.
- **README e testes:** README atualizado com as 7 raças atuais, Sucesso Crítico correto e tabela de classes com atributo principal; adicionados testes de regressão para os bônus automáticos, salas, share, MCP, arma por atributo e textos.

### 1.31 Migração de fichas antigas (schema v1 → v2)

- **Contexto:** o app está em uso experimental e as fichas antigas não refletiam as regras atuais (itens oficiais com valores defasados na mochila/equipados, campos manuais de bônus mágico duplicando bônus automáticos e derivados desatualizados).
- **Decisão:** migrar agressivamente as fichas legadas para o schema `sheetVersion: 2`, sem preservar dados experimentais antigos de bônus. A ficha recebe `sheetVersion` (ausente = v1) e a migração é idempotente.
- **O que a migração v1 → v2 faz:** reconcilia itens oficiais da mochila com o catálogo atual (incluindo `catalogId`, preço, efeito, atributo e bônus), canonicaliza nomes de equipamentos/presets legados, recalcula todos os campos automáticos de armadura e escudo/foco, zera os extras manuais legados (`defenseBonus`, `magicDefenseBonus`, `magicRes`) e recalcula `pvMax`/`ppMax` pela classe/raça atuais (preservando o resultado de dados dentro dos limites da classe e ajustando PV/PP atuais ao novo máximo). Itens customizados (`isCustom`) são preservados.
- **Centralização:** a migração roda em `normalizeCharacter` e é usada por carga local (`sheetStorage.readSheets`), sincronização (bootstrap/conflito/envio), share/JSON, prévia e resumo de salas. Fichas já na v2 preservam os extras manuais lançados depois da migração.
- **Futuro:** qualquer mudança de regra que altere campos persistidos deve incrementar `SHEET_VERSION` e adicionar uma migração específica; a partir da v2 a postura passa a ser mais cautelosa com dados reais.

---

## 2. O que pode parecer bug, mas não é

| Item | Decisão | Por quê |
| :--- | :--- | :--- |
| Crítico automático em 7,41% | Mantido | Momentos épicos; a curva normal continua previsível |
| Guerreiro com 25,93% de crítico | Mantido | Identidade da classe |
| Proeza Menor auto-sucesso | Mantido | Triplos são raros (1,85%) e devem ser comemorados |
| Hidra com 15 XP/cabeça ao final | Mantido | Cada cabeça aumenta o desafio; o orçamento fica a cargo do mestre |
| Hidra começa com 1 cabeça | Mantido | Cresce em rodadas alternadas; Fogo/Ácido segura |
| Ajudar automático para 0 PV | Mantido | Tom heroico; 0 PV é contratempo, não morte permanente |
| Humano sem visão especial | Mantido | A Versatilidade é o contrapeso |
| Elfo sem +1 atributo | Mantido | O poder ativo extra é o seu diferencial |
| Humano com +1 (não +2) | Mantido | Baseline flexível, sem superar as outras raças |
| Capa de Dysenai 1.560 PO | Mantido | Alinhada aos outros itens Dysenai de armadura |
| Armadura com Defesa e Resistência simultâneas | Intencional (teste v4.0) | Defesa de armadura +1 a +5 por raridade e Resistência modesta (0–5); escudos rebalanceados na rodada 2 |
| Capa de Runas 105 PO com +1 Resistência Mágica | Intencional | Diferencia do Manto da Floresta (65 PO, só +2 Defesa Mágica) |
| Teto externo de +5 removido | Decisão da rodada 2 | Bônus externos somam integralmente; itens oficiais calibrados por raridade/preço até +5 por item |
| Tomo Guardião só Defesa Mágica | Intencional | +3 Defesa Mágica (Raro); `defBonus` físico 0, não soma Defesa Física |
| Combos acima de +5 (Placas + Mithril, dois lendários) | Monitorado | Efeito esperado da remoção do teto; régua +7/+10 por item e revisão de monstros de alto nível ficam para avaliação futura |
| Dano mínimo 1 (sem piso de 1/3) | Decisão v4.0 (rodada 3) | Regra mais simples e mais rara; todo ataque que acerta causa ao menos 1 de dano após a redução |
| Ataque base de inimigos Nv 5+ | Decisão v4.0 (rodada 4) | +1 no Nv 5, +2 na Elite 6–8, +3 nos Supremos 9–10 e +4 nos Lendários 11–15; só o `Atk` base, especiais inalterados |
| Bateria completa PvE/PvP (rodada 5) | Diagnóstico, sem mudança de regra | PvE Nv 5 com 2 monstros 81,6% e Nv 10 com 1 chefe 62,0%; Nv 10 com 2 Supremos 0%; PvP básico curto e pedra-papel-tesoura. Caminho do meio: ajustar composição/testar poderes antes de mexer em números-base |
| Descanso curto 2/dia | Mantido | Gestão de recursos sem punir demais |
| Descanso longo 1/dia | Mantido | O dia de aventura tem um limite claro |

---

## 3. Changelog

### v4.0

- **PV/PP Extra:** regra geral de recursos extras sem duração, acumulação por fonte, consumo do mais antigo, renovação pelo maior valor e preservação em descanso longo/Forma Selvagem.
- **Rerrolagens:** sempre fica o melhor resultado.
- **Dano elemental natural:** ignora RM/Res; dano direto de poderes continua mágico.
- **Condições:** *Em Chamas* e *Envenenado* sem remoção por Ação/teste, duração padrão `1d3`; novas *Congelado* e *Eletrocutado*; *Lâmina Venenosa* e *Flecha de Fogo* ajustadas.
- **Druida:** traço e poderes *Bênção da Terra*, *Raízes Guardiãs*, *Toque Primordial* (2 PP) e *Bagas de Vida* revisados.
- **Clérigo:** traço de descanso curto com PV Extra no excedente.
- **Draconato:** +0 atributo e poder natural *Sopro Elemental* com graus por NP e custo fixo de 3 PP; decisão final sem resistência elemental.
- **Defesa por Mente (pós-QA):** Ladino, Ranger e Bardo usam Mente na Defesa Física; demais classes usam Corpo; armadura de Corpo desativa a base Mente; Esquiva vira Reação 1×/rodada contra qualquer ataque físico visível.
- **Toque Primordial:** alvo testa Corpo (meta 12 + Espírito) para evitar a condição; dano direto permanece.
- **Resistência natural (decisão V1):** volta a `floor(Corpo ÷ 4)` física e `floor(Espírito ÷ 4)` mágica para personagens e formas; `Res` das criaturas inalterado; piso de 1/3 mantido como fallback.
- **QA de piso de dano:** métrica de frequência do mínimo de 1/3 por versão e variantes V0/V1/V2/V4/V5 (V1 adotada) em `qa/v4.0/`.
- **Recalibração das armaduras (teste pós-QA):** 26 armaduras com Defesa +1 a +5 por raridade/preço e Resistência Física/Mágica modesta (aprox. metade, 0–5); na rodada 1 os escudos ficaram inalterados e o teto externo de +5 foi mantido; Capa de Runas diferenciada; Capa de Dysenai corrigida para 1.560 PO; app/MCP sincronizados. QA em `qa/v4.0/RELATORIO_ARMADURAS_V4.0.md`.
- **Remoção do teto externo e recalibração dos escudos (rodada 2):** teto de +5 removido de regras/ficha/MCP/docs; 15 escudos rebalanceados na régua por raridade/preço (Torre +2, Espelhado +3, Mithril +4, Proteção de Dysenai +5, Tomo Guardião +3 Defesa Mágica; demais mantidos, Batalha segue +1 Res Física); itens calibrados até +5 por item, sem corte posterior. QA em `qa/v4.0/RELATORIO_ESCUDOS_V4.0.md` (`tests/playtest/v400-escudos.test.ts`); ideias de régua +7/+10 e Pacote Base 5 registradas em 1.26.
- **Dano mínimo 1 (rodada 3):** piso de 1/3 substituído por mínimo 1 em `calculateDamage`, ficha, MCP, manual, README e glossário; DPR médio praticamente igual (3,716 → 3,712) e mínimo mais raro (4,98% → 4,21% dos acertos, ~0,05% fora do Nv 1). Análise em `qa/v4.0/RELATORIO_DANO_MINIMO_V4.0.md`; decisão em 1.27.
- **Ataque base de inimigos Nv 5+ (rodada 4):** +1 no Nv 5, +2 na Elite 6–8, +3 nos Supremos 9–10 e +4 nos Lendários 11–15, aplicado só ao `Atk` base em todos os blocos Nv 5–10, no Gerador de Monstros Express, em `MONSTER_TIERS` e no MCP regenerado; especiais inalterados. QA: DPR médio Nv 5+ 3,99 → 4,88 (+22,4%), rodadas 17,56 → 14,67; relatório em `qa/v4.0/RELATORIO_ATAQUES_INIMIGOS_V4.0.md`.
- **Bateria completa PvE/PvP (rodada 5):** 93 cenários × 1.000 batalhas, regras/bordas, perfis médios de Nv 1/5/10, PvE solo/grupo/chefe único e PvP duelos/equipes; sem mudança de regra. Relatório em `qa/v4.0/RELATORIO_BATERIA_COMPLETA_V4.0.md` e harness `tests/playtest/v400-bateria-completa.test.ts`.
- **Revisão de documentação e aplicação (rodada 6):** bônus de Defesa/Resistência Mágica de armaduras, escudos e focos automatizados (campos manuais ficam como extras); Livro Arcano com `-1 Def Física` estruturado; Capa de Dysenai fixada em Corpo; ataque com arma usa o atributo da arma; detecção de duas mãos por mochila/catálogo; salas/prévia corrigidas para Mente; sete efeitos sincronizados; README e cabeçalho do manual corrigidos. Sem mudança de regra de jogo.
- **Migração de fichas v1 → v2 (rodada 7):** fichas legadas reconciliam itens oficiais com o catálogo atual, recalculam campos automáticos e PV/PP máximos e zeram extras manuais experimentais; migração versionada e centralizada em local, nuvem, share e salas. Itens customizados e fichas já migradas são preservados. Ver 1.31.
- **Bestiário in-world e referências culturais (rodada 8):** descrições e loots do Bestiário no livro de regras ficaram livres de referências ao mundo real; origens culturais, contextos e cuidados foram registrados na seção 4 do DESIGN; o MCP mantém o retorno padrão in-world e oferece curiosidades de origem apenas por opção explícita.
- **Versão:** 4.0.0; documentação, app, prompts, MCP e testes sincronizados; bateria de QA em `qa/v4.0/`.

### v3.10

- **Bardo — Zombaria Viciosa:** dano `1d3+2` / `2d3+2` / `3d3+3` (NP1/NP2/NP3), mantendo a Desvantagem no próximo ataque do alvo. Ajuste complementar aplicado ainda na v3.10.
- **Decisões mantidas:** Radiante/Psíquico continuam com metade da Resistência Mágica; *Forma Selvagem* não soma Corpo; *Curar Ferimentos* não cura o próprio conjurador.
- **Playtest do Bardo:** harness de controle (Zombaria, Acorde Ressonante e Distorção Sonora) e PvP de equipe 4v4; resultados em `qa/v3.10/resultados-harness-v5-bardo.json` e relatório `qa/v3.10/RELATORIO_HARNESS_V5_BARDO.md`.
- **Resistência natural:** adotado o cenário A — `floor(Corpo ÷ 2)` para Resistência Física natural e `floor(Espírito ÷ 2)` para Resistência Mágica natural, arredondando para baixo.
- **Formas animais:** ataque, dano, defesa e testes seguem usando os atributos ativos do bloco; Resistência Física natural da forma mantém `floor(Corpo da forma ÷ 4)` (Forma Robusta: 3 + 2 = RF 5). *Metamorfose* segue a mesma regra.
- **Chama Sagrada:** custo 2 → 3 PP; dano `1d3` / `2d3` / `2d3 + 1` radiante.
- **Monstros Nv 5–8:** Def +1, Res +1, Atk +2 nos blocos do bestiário e nas faixas Nível 5 e Elite (6–8) do Gerador de Monstros Express.
- **Monstros Nv 9–10:** Lich, Mbói Tu'ĩ, Uakti, Dragão Ancestral, Moñái e Tau revisados em PV, Def, Res e Atk; faixa Supremos (9–10) atualizada para PV 80–115, Def 19–21, Res 10–11, Atk `3d6 + 3` a `4d6 + 3`.
- **Playtest:** novo harness `tests/playtest/v310-balance.test.ts` e resultados em `qa/v3.10/`; relatório e plano em `qa/`.
- **Glossário, app, MCP e testes** atualizados para a versão 3.10.0.
- Versão 3.10.0.

### v3.9

- **Dano:** mantida a regra “dados + bônus fixo + atributo” (armas usam o atributo da arma; poderes usam Espírito + foco + dados/bônus fixo). Texto do manual alinhado entre Poderes, Ataque e Confronto: tabelas mostram apenas dados/bônus fixo, exceções são explícitas, teste de ataque mágico (`3d6 + Espírito`) é separado do dano; removidas marcações redundantes de *Rajada Mística* e *Funda*.
- **PV/PP:** +5 PV e +5 PP fixos na criação para todas as classes.
- **Resistência natural:** `floor(Corpo ÷ 4)` para Resistência Física natural e `floor(Espírito ÷ 4)` para Resistência Mágica natural, arredondando para baixo; categoria separada que soma com armadura, escudo, itens e com o maior bônus de poder/traço.
- **Formas:** formas e transformações usam os atributos ativos do bloco (Forma Robusta: 3 naturais + 2 da forma = RF 5); criaturas/efeitos sem atributos usam apenas os valores listados.
- **Monstros:** +1 de Resistência em todas as criaturas, faixas do Gerador de Monstros Express e tiers do app; Bestiário atualizado (Hidra passa a `Res: 10`).
- **Glossário, app, MCP e testes** atualizados para as novas fórmulas e versão 3.9.0.
- Versão 3.9.0.

### v3.8

- **Bardo:** *Lâmina Dançante* reformulada como passiva ofensiva com armas ágeis (sem bônus de Defesa); *Inspiração Bárdica* vira Ativa de 1 PP com bônus `+1d3/+1d3+1/+1d6` por 2/3/4 turnos.
- **Bardo:** novos poderes *Contracanto* (Reação, 1 PP), *Truque de Palco* (Ativa, 1 PP, Concentração) e *Acorde Ressonante* (Ativa, 2 PP).
- **Bardo:** durações em turnos; *Sugestão* NP3 passa a `2d6 turnos`. Clareza em *Encantador* NP2 e *Melodia Revigorante*.
- **Armas:** definição de **arma ágil**; novas armas de Mente (Lâmina Cantante, Espada Canção, Espada Réquiem, Lâmina Réquiem de Dysenai) em ordem de preço.
- **Instrumentos:** nova seção “Instrumentos Musicais (Armas e Focos)” com 10 itens (Alaúde de Aventureiro, Flauta-estilete, Flauta de Viagem, Tambor de Guerra, Alaúde de Guerra, Lira Encantada, Flauta do Vento, Harpa das Marés, Alaúde de Dysenai e Flauta de Dysenai).
- **Dysenai:** Alaúde de Dysenai, Flauta de Dysenai e Lâmina Réquiem de Dysenai adicionados como itens Lendários de 1.950 PO.
- Kits iniciais sugeridos (orçamento de 100 PO) para as 9 classes no manual: Bárbaro 85, Guerreiro 85, Paladino 75, Mago 25, Druida 90, Clérigo 75, Ladino 90, Ranger 95 e Bardo 85 PO.
- **Ranger:** *Mimetismo* reformulado (sem exigir imobilidade; Ação Menor para se esconder; Vantagem + `1d6` e reesconder no NP3); *Passos sem Pegadas* vira camuflagem de grupo em aura de 5m por `1d3/1d6/2d6` turnos, sem Concentração, com Vantagem e dano extra no primeiro ataque.
- **Ranger:** revisão de *Conhecimento de Ervas*, *Inimigo Favorito*, *Resistência Ambiental*, *Caçador de Colossos*, *Mestre das Feras* (escala por nível), *Tiro Imobilizante* (teste e duração), *Flecha de Fogo* (*Em Chamas*), *Tiro Perfurante*, *Disparo Relâmpago*, *Curar Ferimentos* e *Passo do Vento*; clareza em *Olhos de Falcão* × *Arquearia*.
- **Armas à distância:** Zarabatana, Besta de Mão, Boleadeira, Arco Composto, Arco Trovejante e Besta de Dysenai adicionados em ordem de preço; *Arco de Éter* sobe para 390 PO; presets de *Arco Longo* e *Besta Pesada* sincronizados com o manual.
- **Clérigo/Paladino (B-02):** *Chama Sagrada* e *Lança de Luz* passam a custar 2 PP; *Lança de Luz* com alcance 12m e Cego no NP3 com teste de Espírito.
- **Clérigo:** *Paz*, *Anjo da Guarda* (Reação 1×/combate), *Arma Espiritual* (dano sem Espírito, 2d3/3d3/4d3), *Espíritos Guardiões*, *Onda de Trovão*, *Luz Sagrada*, *Coluna de Chamas*, *Voz Divina*, *Bênção da Guarda* (ex-*Escudo da Fé*) e clareza em cura/*Raio Guiador*/*Ira Divina*/*Martelo da Fé*; descrição do README vira “suporte resistente”.
- **Paladino:** *Aura de Fé*, *Sacrifício*, *Zelo*, *Determinação*, *Desafiar*, *Expulsar o Profano*, *Arma Sagrada*, *Destruição Divina*, *Círculo de Poder* e *Lança de Luz*; *Voto de Justiça* mantém +3 contra os 3 tipos, corrigido para Corruptores (Fiends) e segue monitorado (B-08).
- **Itens sagrados:** Água Benta (25), Símbolo Sagrado de Prata (60), Escudo do Cruzado (130), Relicário do Amparo (155), Maça do Alvorecer (285), Martelo da Aurora (455), Maça de Dysenai (1950) e Símbolo de Dysenai (1950).
- **Guerreiro:** *Crítico Aprimorado* documentado (25,93% sem Vantagem; 40,74% com Vantagem) e derrubada por teste oposto de Corpo; clareza em *Mestre de Armas*, *Escudeiro*, *Veterano*, *Sentinela* (NP1 Interceptor), *Duro de Matar*, *Ambidestro*, *Tático*, *Retomar o Fôlego*, *Postura Defensiva*, *Ataque Preciso*, *Provocar*, *Derrubar*, *Indomável*, *Golpe do Comandante* (NP3: Ação Menor extra) e *Surto de Ação*; *Ataque Imprudente* permanece só no Bárbaro.
- **Armas do Guerreiro:** Lança de Batalha (45), Espada de Guerra (100), Escudo de Batalha (195), Espada Rúnica (285), Machado de Guerra Rúnico (390), Espada do Guardião (455) e Espada de Dysenai (1950).
- **Mago:** *Escudo Arcano* esclarecido (só armadura física Corpo/Mente e escudo cancelam; vestes de Espírito são permitidas); *Mísseis Mágicos* 3/4/5 mísseis de 1d3 direto ao PV, sem teste; *Sopro de Geada* com linha 6/10/15m, Impedido 1 turno e Desvantagem em Corpo 2 turnos; clareza em todos os demais poderes (metas, áreas, ações e durações em turnos).
- **Itens de Mago:** Varinha de Aprendiz (50), Manto do Estudioso (195), Orbe Arcano (390), Varinha do Arquimago (520), Cajado Elemental (650) e Tomo de Dysenai (1950).
- **Druida:** *Pele de Árvore* (só armadura de Corpo/Mente bloqueia; escudo e Espírito permitidos), *Bordão Místico* (armas de madeira mágicas), *Líder da Matilha* com escala por nível, *Chicote de Espinhos*, *Bagas de Vida*, *Esquentar Metal*, *Enredar*, *Muralha de Vento*, *Convocar Relâmpagos* e clareza nos demais poderes; *Forma Selvagem* redesenhada (NP1 Ágil, NP2 Predador, NP3 Robusta; características próprias; termina a 0 PV ou por escolha; sem dano excedente; bloqueio de 1 turno; sem conjurar poderes nem falar).
- **Itens de Druida:** Chicote de Videira (45), Foice de Pedra (65), Escudo de Casca (95), Manto de Musgo (155), Cajado Florido (285), Totem Ancestral (390), Foice de Dysenai (1950) e Totem de Dysenai (1950). Kit do Druida vira Manto da Floresta + Foice Druídica (90 PO, restam 10).
- **Metamorfose (Mago):** dano excedente não é mais transferido ao PV real ao retornar da fera.
- **Bárbaro:** clareza em *Pele Grossa*, *Inabalável*, *Sangue Fervente*, *Sentido Selvagem*, *Força Bruta*, *Ataque Imprudente*, *Crítico Brutal*, *Fúria* (Ação Menor, não acumula com Inabalável), *Salto Heroico*, *Pisotear* (2/3/4 + Corpo, Caído), *Rugido Assustador*, *Golpe Esmagador*, *Cabeçada* (Corpo, meta 13 + seu Corpo) e *Ataque Circular*.
- **Itens do Bárbaro:** Pele de Fera (70), Machado do Carrasco (130), Martelo Quebra-Escudo (155), Machado Selvagem (285), Machado Sangrento (455) e Martelo de Dysenai (1950).
- **Ladino:** *Ataque Furtivo* (aliado seu a 1,5m do alvo, 1×/turno); clareza em *Dedos Leves*, *Sentido de Perigo*, *Equilibrista*, *Assassino*, *Evasão*, *Ação Ardilosa*, *Distração* (9m), *Golpe Oportuno* (1×/turno), *Esquiva Sobrenatural* (Reação 1×/rodada), *Lâmina Venenosa*, *Bomba de Fumaça*, *Desarmar*, *Passo das Sombras* (turnos), *Golpe de Sorte* e *Agilidade* (1×/rodada, sem gastar Ação). *Golpe Sujo* vira Cego por 1d3/2d3/2d3 turnos (máx. 2 em elite/chefe) + 1d3 dano no NP3.
- **Itens do Ladino:** Estilete de Seda (35), Frasco de Fumaça (35), Manto Noturno (155), Punhal Sombrio (390), Traje do Véu (520), Lâmina Fantasma (715) e Estilete de Dysenai (1950).
- **Pequenino:** *Sorte Inata* esclarecida — 1×/combate, rola novamente ataque/esquiva/resistência falho e fica com o melhor dos dois resultados (qualidade e, no mesmo tipo, maior total), nunca obrigatoriamente com a nova rolagem; o uso é gasto mesmo ao manter a original.
- Versão 3.8.0.

### v3.7

- Hidra: começa com 1 cabeça; no fim de rodadas ímpares recupera 10 PV; no fim de rodadas pares ganha 1 cabeça (máx. 5); Fogo/Ácido segura a cura e o crescimento.
- Hidra: `Atk: 2d3 + 2` por cabeça; removida a perda de cabeça a cada 20 PV.
- Veneno da Hidra: meta 20; ao falhar, Envenenado por `1d3 + 1` turnos (2–4), sem teste adicional.
- XP da Hidra: 15 por cabeça ao final do combate.
- Orçamento da Hidra: 3 cabeças = difícil para nível 6; 5 = mortal; nível 5 = mortal.
- **Acalmar Emoções:** poder de Clérigo e Bardo, 3 PP, Concentração; suprime *Enfeitiçado* e *Amedrontado*, ou torna 1–2 alvos indiferentes.
- Condição *Enfeitiçado* ajustada; nota geral de que suprimir não remove a condição.
- Seção “Inimigos” renomeada para **“Bestiário”**.
- Tabelas de poderes ordenadas por custo de PP.
- Clareza: *Crítico Aprimorado* usa dois dados de face 5 ou 6; *Escudo Arcano* exige não usar armadura física nem escudo; descrições de Clérigo e Draconato alinhadas à mecânica.
- Versão 3.7.0.

### v3.6

- Hidra: mantida `1d6 + 3` por cabeça e veneno meta 20; aviso de letalidade sem armadura; orçamento decidido pelo mestre.
- Ajudar: mantido automático/ilimitado; documentado como “contratempo heroico”.
- Humano: visão normal mantida; Versatilidade como contrapeso.
- Perícias: “Resistência” renomeada para **Vigor**.
- Antídoto: remove doenças tratadas como veneno.
- Visão: linha “Visão” adicionada às descrições das raças.
- Versão 3.6.0.

### Playtest v3.6 (variantes opcionais)

- Adicionadas variantes de Ajudar (alta letalidade/limitado), Hidra mais estável (`1d6+2`) e exemplos de orçamento da Hidra.
- Nenhuma regra padrão foi alterada.
- Kit de playtest e simulação baseline em `qa/playtest-v3.6/` (`GUIA_PLAYTEST.md`, `SIMULACAO_BASELINE.md`).
- A simulação sugeriu orçamento mais conservador para a Hidra (3 cabeças = mortal para nível 5) e que a dificuldade 12 do teste de Medicina de Ajudar é branda; use 15 para alta letalidade.

### v3.5

- Hidra: `Atk: 1d6 + 3` por cabeça; veneno meta 20.
- Ajudar: só para aliados a 0 PV ainda vivos; Reviver é o único que traz mortos de volta.
- Reviver: Ação Menor para Paladino e Clérigo.
- Dano misto: defesa do tipo predominante; 50/50, o alvo escolhe.
- Visão e escuridão: claro/penumbra/escuro + visão das raças.
- Perícias: tabela curta de referência.
- Doenças: tratadas como veneno.
- Versão 3.5.0.

### v3.4

- Hidra: `Atk: 2d6` por cabeça; veneno com meta 24 no teste inicial e no fim de cada turno.
- Reviver: 1× por combate para Paladino e Clérigo.
- Gnomo: 1d6 PP nos níveis 1–5; 1d6+1 nos 6–9; 1d6+2 nos 10–15.
- Derrubada do Crítico Aprimorado: teste oposto de Corpo.
- Amedrontado: seção renomeada para “Testes Opostos e Resistências”; Sangrando com dificuldade 12.
- Clareza: PP 0, identificação de itens, Grimório Vivo por NP, Escudo Arcano sem armadura ou escudo, comandar aliados com Ação Menor, Anão sem dupla contagem de Corpo, áreas com raio, dano físico/redução de dano, Psíquico/Radiante, aquisição de poderes, descanso interrompido e acessórios.
- Anão: mantido como especializado; cada campanha decide o valor.
- Decisões finais: Ajudar automático, armas mágicas, Intervenção Divina por sessão, Golpe de Sorte sem limite por nível, iniciativa de grupo opcional e dano massivo opcional.
- Versão 3.4.0.

### v3.3

- Hidra: `Atk: 1d6` por cabeça; veneno com meta 15 e teste repetido no fim de cada turno.
- Marca do Caçador: concentração padrão; termina ao atacar outro alvo ou perder a concentração.
- Anão: removida a resistência a veneno/ácido; mantém +1 Corpo e Vantagem contra manobras.
- Clérigo Reviver: mesmo acesso do Paladino (mesmo turno ou até 1 rodada, age imediatamente).
- Gnomo: 1d6 PP 1×/combate, +1d3 nos níveis 5/10/15.
- Knockdown do Crítico Aprimorado com meta 12 + metade do nível do guerreiro.
- Palavras Cortantes consome a Reação da rodada.
- Testes opostos para Agarrado/Impedido/Amedrontado; voo com alcance corpo a corpo.
- Definição de “chefe”; fallback de loot por tipo/raridade.
- Versão 3.3.0.

### v3.2

- Resistência padrão: **9/12/13/14 + Espírito**; ajuste de ±2 pelo mestre.
- Chefes: **Vantagem** em resistência contra controle; sem passe automático; cap de 2 turnos.
- Controle testa **ao ser afetado e no fim de cada turno**.
- Raças: Humano +1; Elfo +0 + poder; Gnomo 1d6 PP; Draconato sem resistência elemental.
- Loot: **tipo** separado de **raridade**; procedimento de drop; Capa de Dysenai 1.560 PO.
- Hidra: `Atk: 1d3` por cabeça, 75 PV, Def 19/19, Res 9, veneno; XP 15/cabeça mantido.
- Proeza Menor: auto-sucesso explícito.
- P2: imunidade vs. dano mínimo, dano original com crítico, cura por aliado imediata, Cego/Invisível/Petrificado/Envenenado, Elixir Mente, descanso 2/dia e 1/dia, “Ação Adicional”.
- Ajustes finais: XP para todos, nível 15 além da tabela, marcos e XP por missão; classes (Palavras Cortantes, Ataque Furtivo, Assassino, Marca do Caçador, Forma Selvagem, Pele de Árvore, Paz, Reviver, Força Bruta, Ataque Imprudente, Golpe Esmagador); notação de armas e 1Mm; espaços de item; concentração, queda, surpresa, furtividade, voo e orçamento de encontros.

### v3.1

- Errata P0: economia de ações, template de monstros, acúmulo, descanso, economia, raças, poderes iniciais e morte.
- Versão 3.1.0.

---

## 4. Referências culturais e cuidados do bestiário

Esta seção é documentação editorial e de design, não parte do mundo de fantasia. No livro de regras (`docs/mini-d6.md`), as criaturas do Bestiário são apenas criaturas do cenário, sem referências a países, regiões, povos, religiões ou tradições do mundo real. O registro abaixo preserva a rastreabilidade das inspirações e orienta adaptações futuras com cuidado.

As referências são inspirações livres, não representações oficiais, antropológicas ou religiosas dessas culturas. O contato com tradições orais e comunitárias deve ser tratado com respeito e, sempre que possível, consultado antes de novas adaptações.

### 4.1 Referências por criatura

| Criatura | Referência cultural | Contexto real | Adaptação no livro | Cuidados |
| :--- | :--- | :--- | :--- | :--- |
| Perna Cabeluda | Folclore urbano e rural de Pernambuco | Nordeste do Brasil; assombração de uma perna decepada que salta à noite e derruba viajantes | Morto-vivo Nv 1; descrição genérica de becos e estradas | Evitar caricaturar a região; manter a origem apenas nesta seção |
| Mão-de-Cabelo | Folclore mineiro e paulista | Sudeste do Brasil; entidade aquática de cabelos que puxa pessoas para poços e rios | Aberração Nv 1; descrição adaptada para poços, cisternas e rios | Não regionalizar o texto do livro; cuidado com descrições de cabelos e aparência |
| Tutu-Marambá | Folclore afro-brasileiro e rural | Brasil rural; entidade noturna que assusta com assobios e correntes | Fada Nv 1; vulto escuro que assombra casas rurais e cercados | Respeitar matrizes afro-brasileiras; evitar estereótipos raciais ou religiosos |
| Chibamba | Folclore baiano de origem banto | Bahia e matriz cultural banto; espírito coberto de folhas que gira e confunde viajantes | Fada Nv 1; descrição com folhas secas, quintais e plantações | Reconhecer a origem banto sem exotizá-la; evitar termos regionais no livro |
| Rasga-Mortalha | Folclore amazônico e nordestino | Norte/Nordeste; ave noturna associada a mau agouro, cujo canto lembra pano rasgado | Monstruosidade Nv 1; coruja noturna que mergulha sobre viajantes | Não usar como presságio real; manter apenas associação fantástica |
| Cabra Cabriola | Folclore nordestino (Pernambuco e Alagoas) | Nordeste; bode negro gigante que anda em telhados e solta faíscas | Monstruosidade Nv 2; mantidos bode, faíscas e escalada | Evitar generalizar o Nordeste; não no livro referências geográficas |
| Bradador | Folclore do Sul e Sudeste | Paraná, São Paulo e Santa Catarina; alma penada que grita à noite nos campos | Morto-vivo Nv 2; espectro errante que ecoa um grito desumano | Tratar crenças regionais com respeito; sem menção a estados no livro |
| Alamoa | Folclore de Fernando de Noronha e litoral pernambucano | Pernambuco e ilha de Fernando de Noronha; mulher sedutora que se revela esqueleto em fogo-fátuo | Morto-vivo Nv 2; espectro de penhascos e praias desertas | Evitar estereótipo da mulher fatal; manter agência e mistério sem erotização |
| Papa-Figo | Folclore recifense e nordestino | Nordeste; homem com saco de estopa que captura vítimas | Humanoide Nv 2; figura pálida e silenciosa que ronda vielas e mercados | Tema sensível de sequestro e violência contra crianças; não detalhar crueldade |
| Caboclo d'Água | Folclore do Rio São Francisco | Nordeste/Minas Gerais; ser anfíbio que ataca barqueiros e cobra oferendas | Monstruosidade Nv 2; anfíbio das corredeiras que vira canoas | Termo de conotação étnica; no livro usar apenas como nome ficcional, sem racialização |
| Pisadeira | Folclore paulista e mineiro | Sudeste; mulher idosa que pisa no peito de quem dorme | Fada Nv 3; criatura que rouba o fôlego de descuidados | Não ridicularizar paralisia do sono; manter como lenda fantástica |
| Corpo-Seco | Folclore caipira e do Sudeste | Sudeste/interior; cadáver ressequido que vive em árvores e suga vitalidade | Morto-vivo Nv 3; cadáver de casca retorcida em árvores antigas | Evitar estigmatizar povos rurais; manter descrição neutra |
| Barba-Ruiva | Folclore da Lagoa de Paranaguá (Piauí) | Piauí; ser aquático que muda de idade ao longo do dia | Fada Nv 3; ser das águas que alterna menino, jovem e ancião | Preservar a origem sem usar o nome real da lagoa no livro |
| Pé-de-Garrafa | Folclore do cerrado e Centro-Oeste | Centro-Oeste; fera peluda de rastros de fundo de garrafa que imita vozes | Monstruosidade Nv 3; fera solitária que atrai caçadores com vozes | Evitar exotização do interior; manter apenas o mistério da criatura |
| Gorjala | Folclore amazônico (Tapajós) | Pará/Amazônia; gigante primata que rouba brasas | Gigante Nv 3; primata colossal que ataca acampamentos | Respeitar povos e tradições amazônicas; sem referências geográficas no livro |
| Cumacanga | Folclore maranhense e paraense | Maranhão/Pará; cabeça voadora em chamas que drena vitalidade à noite | Morto-vivo Nv 4; cabeça flamejante que busca energia vital | Não associar a práticas religiosas reais; manter como maldição ficcional |
| Capelobo | Folclore do Maranhão, Pará e Amazônia | Norte do Brasil; fera com torso humanoide, cascos e cabeça alongada | Monstruosidade Nv 4; fera de pântanos e margens de rios | Evitar estereótipos indígenas ou regionais; descrição genérica de fauna |
| Romãozinho | Folclore goiano e mineiro | Goiás/Minas Gerais; menino maldito que prega peças cruéis | Corruptor Nv 4; criança amaldiçoada que quebra telhas e abre porteiras | Evitar violência infantil explícita; tratar a maldição como ficção |
| Porca dos Sete Leitões | Folclore do interior paulista e do Sul | São Paulo/Sul; porca espectral com sete leitões luminosos | Morto-vivo Nv 4; enxame espectral que se renova enquanto a porca vive | Manter origem apenas no DESIGN; evitar detalhes regionais no livro |
| Matinta Perera | Folclore amazônico e paraense | Norte; velha que vira ave noturna e cobra tabaco ou oferendas | Fada Nv 4; mulher que se transforma em ave e atormenta a mente | Respeitar a tradição oral; evitar exotização e termos regionais no livro |
| Quibungo | Folclore baiano de origem banto | Bahia e matriz banto; ogro com boca nas costas | Gigante Nv 5; gigante peludo com boca dorsal e disfarce de velho | Evitar descrições racializadas; origem banto reconhecida sem caricatura |
| Anhangá | Mitologia Tupi | Povos Tupi; espírito protetor da fauna e dos animais | Fada Nv 5; cervo branco luminoso que protege a floresta | Entidade de tradições indígenas; abordagem respeitosa, sem exotizá-la como troféu |
| Kurupi | Mitologia Guarani | Povos Guarani; ser da floresta com pés virados para trás | Fada Nv 5; guardião selvagem que laça invasores | Reconhecer a origem Guarani sem tratá-la como bloco genérico; evitar estereótipos |
| Lobisomem do Sertão | Folclore brasileiro/sertão | Brasil rural; variante regional do lobisomem | Monstruosidade Nv 5; licantropo de lua cheia e sete encruzilhadas | Manter apenas a licantropia ficcional; remover referências ao Brasil no livro |
| Mãe-do-Ouro | Folclore de Minas Gerais, Goiás e Mato Grosso | Centro-Oeste/Sudeste; entidade luminosa que protege jazidas de ouro | Elemental Nv 5; mulher ou esfera de fogo que guia e cega mineradores | Evitar romantizar a mineração real; manter a origem apenas no DESIGN |
| Mapinguari | Folclore amazônico | Amazônia; gigante peludo de um olho e boca no ventre | Gigante Nv 6; fera colossal da floresta fechada | Figura importante em tradições indígenas e ribeirinhas; não reduzir a monstro genérico |
| Ao Ao | Mitologia Guarani | Povos Guarani; fera devoradora semelhante a porco selvagem | Monstruosidade Nv 6; fera que derruba árvores para caçar | Preservar a origem Guarani com respeito; evitar descrição caricata |
| Labatut | Folclore cearense e potiguar | Ceará/Rio Grande do Norte; gigante canibal de um olho | Gigante Nv 7; gigante de serras e grutas que investe contra intrusos | Evitar estereótipos regionais e de canibalismo gratuito |
| Jurupari | Mitologia Tupi | Povos Tupi; entidade noturna ligada a sonhos, pesadelos e rituais | Corruptor Nv 7; espectro noturno que sufoca durante o sono | Figura religiosa e ritual sensível; evitar associá-la diretamente ao mal absoluto sem contexto |
| Teju-Jagua | Mitologia Guarani | Povos Guarani; lagarto de sete cabeças caninas que cospe fogo | Dragão Nv 8; guardião de cavernas e tesouros subterrâneos | Distinguir a origem Guarani de outras tradições; evitar sincretismos genéricos |
| Boiuna (Cobra-Grande) | Folclore amazônico | Amazônia; serpente aquática gigante que cria ondas | Dragão Nv 8; serpente de rios que afunda embarcações | Não misturar com outras cobras-grandes de matrizes distintas sem nota |
| Mbói Tu'ĩ | Mitologia Guarani | Povos Guarani; serpente com cabeça e bico de papagaio e asas | Monstruosidade Nv 9; serpente alada dos pântanos | Preservar a especificidade Guarani; evitar exotização |
| Uakti | Mitologia Tukano (Alto Rio Negro) | Povos Tukano, noroeste amazônico; espírito associado a flautas sagradas | Fada Nv 9; criatura flauta que hipnotiza quem invade domínios sagrados | Flautas sagradas em tradições Tukano; abordagem muito cuidadosa e sem banalização |
| Moñái | Mitologia Guarani | Povos Guarani; serpente de chifres hipnóticos que protege campos | Dragão Nv 10; serpente de chifres luminosos que hipnotiza viajantes | Preservar a origem Guarani; evitar tratá-la como dragão genérico sem nota |
| Tau | Cosmologia Guarani | Povos Guarani; espírito das trevas e pai das sete feras lendárias | Corruptor Nv 10; sombra colossal que espalha corrupção | Entidade cosmológica sensível; evitar maniqueísmo simplista e exotização |

### 4.2 Diretrizes de cuidado

- **Livro e materiais jogador-facing:** não citar países, estados, cidades, rios, lagos, povos, religiões ou tradições reais no Bestiário, em blocos de criatura ou em loot. Referências reais ficam restritas a esta seção do DESIGN.
- **Adaptação, não representação:** as criaturas são releituras livres de RPG; não devem ser apresentadas como “autênticas”, “oficiais” ou como descrição fiel de tradições orais.
- **Respeito às matrizes culturais:** evitar misturar tradições indígenas e afro-brasileiras como se fossem um bloco único; reconhecer diferenças entre povos e contextos (por exemplo, Tupi, Guarani, Tukano e matriz banto).
- **Entidades sagradas e sensíveis:** figuras religiosas, rituais e cosmológicas exigem cuidado redobrado; não usar como monstro genérico, piada ou fonte trivial de loot sem contexto.
- **Estereótipos e exotização:** evitar caricaturas raciais, regionais, de gênero ou de povos rurais, indígenas e afro-brasileiros.
- **Pesquisa futura:** ao criar ou revisar criaturas inspiradas em culturas reais, registrar a referência, o contexto e os cuidados aqui antes de publicar; quando possível, consultar fontes e pessoas das tradições envolvidas.
- **MCP:** a origem cultural pode ser exposta apenas como **curiosidade opcional** mediante pedido explícito; o retorno padrão do Bestiário permanece estritamente in-world.

### 4.3 Uso no MCP

O MCP lê esta tabela para oferecer curiosidades de origem somente quando o cliente pedir (`incluir_curiosidade: true` em `buscar_monstro`). Listagens, recursos do Bestiário e blocos padrão não incluem essas informações.
