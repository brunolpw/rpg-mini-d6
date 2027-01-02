# Changelog — Mini-d6

Registro das alterações de cada versão do sistema. O Mini-d6 é um RPG de
mesa; o app é um auxiliar e acompanha as regras, nunca o contrário.

## Regra

Toda alteração de regra, balanceamento ou conteúdo que entre numa versão
**precisa** de uma entrada neste arquivo, na seção da versão correspondente,
antes do fechamento da versão. A entrada diz **o que mudou** e **por quê**
(motivo, teste ou decisão), em linguagem de mesa. Mudanças só de app
(interface, sincronização, infraestrutura) entram como "App (auxiliar)" e
não alteram a versão das regras. Decisões de design e o histórico detalhado
continuam em `docs/DESIGN.md`; este arquivo é o resumo por versão.

Formato de cada versão: **Regras**, **Balanceamento**, **Conteúdo** e
**App (auxiliar)**, omitindo as categorias vazias.

## Não lançado — v5.0

Revisão maior do sistema, organizada em frentes com branch própria
(lacunas, progressão, custos, bestiário, remoção do d3 e simplificação),
para testar e revisar cada mudança separadamente antes do fechamento.

### Conteúdo

- Lacunas documentais fechadas, sem mudar regra nem número: o manual
  agora diz explicitamente que poder em área atinge todos na área,
  aliados inclusive, salvo indicação contrária do poder; define
  Elite/Suprema/Lendária como faixas de nível de desafio e chefe como
  papel designado pelo mestre; resume a economia num lugar só (compra
  pelo catálogo, venda por metade, loot por fórmula, XP de missão); e
  documenta as liberdades intencionais do mestre (atributo em dúvida,
  meta ±2, nível de sucesso narrativo, palavra final em poder que
  extrapola o custo, sem regra de carga, execução de caído como tom da
  mesa, raça/classe nova pelo molde das existentes, teto orientativo
  para crítico/falha caóticos e opcionais como escolha deliberada).
  O que já era decisão do projeto deixou de cair no mestre por falta
  de texto.

### Regras

- Regras curtas para as lacunas que caíam no mestre, uma ou duas
  frases cada, sem subsistema novo: cobertura leve (+2 de Defesa
  contra ataques à distância) e total (não pode ser alvo direto);
  critério de Vantagem/Desvantagem do ambiente (clara e temporária,
  não acumula, cancela com a oposta); fronteira Ação Menor ×
  Principal (preparo × decisão, com exemplos fechados); teste de
  terreno difícil só quando há risco além da lentidão (meta 12);
  meta do teste de queda (Mente, 12); raio da tocha (claro 6 m,
  penumbra até 12 m); local seguro e descanso curto interrompido
  (não conta); morte e retorno (só *Reviver* na janela ou arco
  narrativo); e *Ambidestro* como a única
  habilidade que remove a desvantagem da mão secundária. São os
  pontos que geravam consulta e decisão improvisada na mesa; agora
  têm resposta curta no manual.

- **Remoção do d3:** o dado curto sai do sistema — confundia na mesa.
  Tudo que era d3 vira Mm (1d6: 1–3 vale 1, 4–6 vale 2) preservando
  a média exata: 1d3 vira 2Mm − 1, 1d3 + 1 vira 2Mm, 2d3 vira
  2Mm + 1, 3d3 vira 4Mm. A faixa fica mais estreita (menos extremo,
  resultado mais previsível), validado em simulação de sessão antes
  de aplicar. Exceção: adaga e armas leves equivalentes (Estilete de
  Seda, Chicote Tático, Adaga de Parada) causam Mm + 1 — nunca rolam
  1. O app acompanha: rolador com botão Mm, criação de ficha e MCP
  rolando Mm.

## v4.2

### Conteúdo

- Licenças do projeto, separando jogo e código: o conteúdo do jogo
  (manual, regras, bestiário) passa a ser licenciado sob **CC BY-SA
  4.0** (`LICENSE-CONTEUDO.md`) e o código do aplicativo sob a **GNU
  AGPL-3.0** (`LICENSE`). Nos dois lados vale o mesmo espírito: pode
  copiar, adaptar e distribuir, desde que credite o autor e libere o
  material derivado sob as mesmas condições — ninguém pega, fecha e
  vende como produto próprio. O app é uma ajuda, não um produto, e a
  AGPL cobre também quem rodar uma versão modificada como serviço web.
  O nome Mini-d6 e a identidade do jogo ficam reservados, fora das
  licenças: material derivado é bem-vindo, mas não pode se apresentar
  como oficial. Nenhuma regra ou número muda.

## v4.1

Escopo: a v4.1 resolve o teto de atributo e a organização do
documento, sem mudar regra nem número. A revisão maior
(custos de poder, progressão, bestiário e pesos, remoção do d3, lacunas
que caem no mestre e simplificação) fica para a **v5**, por ser quebra
de ficha e de catálogo.

### Regras

- Removida a regra escrita do teto de atributo (máximo 10 e piso 4 na
  criação, inclusive a menção no traço Versatilidade do Humano). O teto
  já é implícito na fórmula de criação — base 5 + Mm (+1/+2) + raça +
  classe não passa de 10 — e a regra escrita só virava pedra no sapato
  se o mestre desse um item que aumenta atributo logo no início. Criação
  mais simples, nenhum número muda.

### Conteúdo

- Manual reorganizado, sem mudar regra nem número: raças e classes em
  ordem alfabética (âncoras preservadas; seletores do app na mesma
  ordem); criação de personagem em ordem de dependência (atributos
  antes de PV/PP, que dependem deles; Exp e Nível por último);
  Movimentação e Ação antes de Combate (ação/reação são usadas lá);
  subseções de Regras de Apoio, perícias dentro de cada atributo e
  danos contínuos em ordem alfabética; enumerações de classes em ordem
  alfabética e PV/PP na ordem Corpo/Mente/Espírito; títulos irmãos do
  capítulo Combate no mesmo nível. Sumário no início, com links para os
  capítulos. Bestiário e Itens e Equipamentos rotulados como anexos de
  referência no final do manual (material de consulta que pode crescer
  sem mudar regra), com o texto apontando para eles onde manda comprar
  equipamento ou montar encontro; poderes dentro da classe mantidos em
  grupos por custo, para pesar o investimento. Ficha de Personagem
  (modelo para impressão) com blocos na ordem da criação: identidade,
  atributos, PV/PP e defesas, poderes e equipamentos. Texto de
  Atributos na criação passa a citar também o bônus de raça, como a
  tabela já mostrava. Títulos normalizados: subseção direta de capítulo
  sempre no mesmo nível (antes alguns capítulos usavam um nível menor,
  e essas subseções não apareciam na navegação do manual no app) e
  dois-pontos removidos do fim de nove títulos, âncoras preservadas.
  README reescrito enxuto para quem chega no projeto (o jogo, raças e
  classes em ordem alfabética, como começar, estrutura do repositório,
  desenvolvimento básico e como conectar no MCP): os detalhes de regra
  com etiqueta de versão saíram — já estavam registrados nas seções
  v3.9/v4.0 deste changelog — e as instruções internas de operação
  (deploy, realtime, contas/sincronização, privacidade, migrations e
  implementação do MCP) foram para `docs/desenvolvimento.md`, linkado
  do README. Informação útil nenhuma foi apagada, só saiu do caminho.

### App (auxiliar)

- Ficha: campo de atributo não trava mais em 10 e a rolagem de criação
  não impõe clamp 4–10. O app impunha um teto que a regra não tem mais;
  atributo acima de 10 (item do mestre, progressão, efeito especial) é
  aceito.
- Este changelog e a regra de registrá-lo a cada versão.
- Harnesses históricos (v3.9, v3.10, rodadas 1–4 da v4.0) rotulados e
  movidos para `tests/playtest/historico/`, fora do `npm test`
  (`npm run test:historico` sob demanda), para número de baseline antigo
  não ser lido como evidência das regras vigentes.
- Bateria completa: Guerreiro com Crítico Aprimorado (dois dados 5/6;
  NP pelo rank do perfil, +1/+2 de dano e derrubada no NP3).
- Bateria completa: 0 PV com inconsciente, teste de morte e Ajudar
  (política declarada no cabeçalho do harness; monstro a 0 PV morre,
  monstros sem foco perfeito de alvo).
- Bateria completa: orçamento de PP (pool por fórmula da classe, custos
  do manual, fallback sem PP, cura pagando PP) e cenário de dia com
  3 combates e descansos curtos entre eles.

## v4.0.0

### Regras

- PV/PP Extra: sem duração, acumulam por fonte, consumidos antes do base,
  sobrevivem ao descanso longo; rerrolagens sempre ficam com o melhor.
- Dano elemental natural (queimação, venenos contínuos, terreno) ignora
  Resistência Mágica e o `Res` das criaturas; dano direto segue mágico.
- Condições simplificadas (*Em Chamas*, *Envenenado* sem remoção por
  Ação/teste) e novas *Congelado* e *Eletrocutado*.
- Defesa Física por Mente para Ladino, Ranger e Bardo (armadura de Corpo
  desativa); Esquiva vira Reação 1×/rodada contra ataque físico visível.
- Resistência natural `floor(atributo ÷ 4)`; dano mínimo 1 substitui o
  piso de 1/3; teto externo de Defesa +5 removido (itens na régua +1 a +5).

### Balanceamento

- Armaduras e escudos recalibrados: Defesa +1 a +5 por raridade/preço e
  Resistência modesta.
- Ataque base dos inimigos Nv 5+: +1 (Nv 5), +2 (Elite 6–8), +3 (Supremos
  9–10), +4 (Lendários 11–15); especiais inalterados.
- Bateria completa PvE/PvP como diagnóstico, sem mudança de regra:
  ponto doce em Nv 5 (2 monstros) e Nv 10 (1 chefe); 2 Supremos = mortal.

### Conteúdo

- Druida: *Bênção da Terra*, *Raízes Guardiãs*, *Toque Primordial* e novas
  *Bagas de Vida*. Draconato: +0 atributo e poder natural *Sopro Elemental*
  (3 PP fixos, graus por NP), sem resistência elemental.
- Bestiário in-world, sem referências ao mundo real no livro.

### App (auxiliar)

- Bônus mágicos de itens automáticos na ficha; migração de fichas v1 → v2;
  MCP público somente leitura sincronizado com o manual.

## v3.10.0

### Balanceamento

- Resistência natural `floor(atributo ÷ 2)` (revertida na v4.0 para ÷4);
  formas mantêm ÷4.
- *Chama Sagrada* 3 PP, dano `1d3/2d3/2d3+1`; *Zombaria Viciosa* com dano maior.
- Monstros Nv 5–10 reforçados (Defesa, `Res` e ataque) e Supremos revisados.

## v3.9.0

### Regras

- +5 PV e +5 PP fixos na criação para todas as classes.
- Resistência natural `floor(atributo ÷ 4)` como categoria separada;
  monstros com +1 de Resistência.
- Dano esclarecido: dados + bônus fixo + atributo, uma única vez.

## v3.8.0

### Conteúdo

- Revisão classe a classe (Bardo, Ranger, Clérigo, Paladino, Guerreiro,
  Mago, Druida, Bárbaro, Ladino): poderes clarificados, itens novos por
  classe, instrumentos musicais, armas ágeis e kits iniciais dentro dos
  100 PO. *Forma Selvagem* redesenhada; *Sorte Inata* esclarecida.

## v3.7.0

### Conteúdo

- Hidra com ritmo de cabeças/cura e veneno definidos; *Acalmar Emoções*
  (Clérigo e Bardo); seção "Inimigos" vira "Bestiário".

## v3.6.0

### Regras

- Ajudar automático/ilimitado documentado como "contratempo heroico";
  perícia Vigor; doenças tratadas como veneno; visão das raças.

## v3.5.0

### Regras

- Dano misto usa a defesa do tipo predominante (50/50, o alvo escolhe);
  visão/escuridão; perícias de referência; *Reviver* como Ação Menor.

## v3.4.0

### Regras

- Testes opostos para Agarrado/Impedido/Amedrontado; voo; decisões finais
  de Ajudar, armas mágicas, Intervenção Divina, iniciativa de grupo e
  dano massivo opcionais.

## v3.3.0

### Regras

- Definição de chefe; *Marca do Caçador* com concentração padrão;
  Gnomo recupera PP escalando por nível.

## v3.2.0

### Regras

- Meta de resistência padrão 9/12/13/14 + Espírito, ajuste de ±2 pelo
  mestre; chefes com Vantagem contra controle, sem passe automático;
  loot por tipo e raridade; XP, marcos e XP por missão.

## v3.1.0

### Regras

- Errata P0: economia de ações, template de monstros, acúmulo, descanso,
  economia, raças, poderes iniciais e morte.
