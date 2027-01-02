export interface RaceInfo {
  id: string;
  name: string;
  description: string;
  traitName: string;
  trait: string;
  bonus: { corpo: number; mente: number; espirito: number };
}

export interface ClassInfo {
  id: string;
  name: string;
  style: string;
  description: string;
  /** Atributo principal da classe (usado também para a Defesa Física quando for Mente). */
  primaryAttr: 'corpo' | 'mente' | 'espirito';
  naturalTraitName: string;
  naturalTrait: string;
  baseMod: { corpo: number; mente: number; espirito: number };
  pvFormula: string;
  pvDice: 1 | 2;
  pvBonus: number;
  ppFormula: string;
  ppDice: 1 | 2;
  ppBonus: number;
  initialPowers: number;
}

export const RACES: RaceInfo[] = [
  {
    id: 'anao',
    name: 'Anão',
    description:
      'Mestres da cantaria e metalurgia forjados nas montanhas. Possuem compleição física densa, passos firmes e tenacidade inabalável contra fadiga e pancadas.',
    traitName: 'Vigor da Pedra',
    trait:
      '+1 em Corpo (aumentando diretamente o PV inicial e a Defesa Física base) e Vantagem em testes de Corpo para resistir a empurrões, derrubadas e agarrões.',
    bonus: { corpo: 1, mente: 0, espirito: 0 },
  },
  {
    id: 'draconato',
    name: 'Draconato',
    description:
      'Herdeiros orgulhosos das antigas linhagens dracônicas, protegidos por escamas densas que canalizam a essência elemental de seus ancestrais.',
    traitName: 'Sopro Elemental',
    trait:
      'Você possui o poder natural Sopro Elemental: não ocupa slot, não pode ser aprendido e não funciona em Forma Selvagem; para os demais efeitos, conta como poder normal. Escolha um elemento ao criar o personagem: Fogo, Frio (Gelo), Elétrico (Raio) ou Veneno. Ação Menor. Cone pequeno (2m) partindo de você: cada criatura no cone (inclusive aliados) faz uma rolagem individual de ataque (3d6 + maior entre Corpo e Espírito) contra a Defesa Mágica; se acertar, sofre 2Mm - 1/2Mm + 1/4Mm + metade do maior entre Corpo e Espírito (arredondado para baixo) de dano do elemento. Começa no Grau 1; Graus 2 e 3 custam 1 NP cada. Custo fixo de 3 PP em todos os graus. Sem limite por combate, recarga ou aumento no nível 15.',
    bonus: { corpo: 0, mente: 0, espirito: 0 },
  },
  {
    id: 'elfo',
    name: 'Elfo',
    description:
      'Seres graciosos de longevidade milenar e sentidos aguçados, sintonizados com as florestas e correntes arcanas cósmicas.',
    traitName: 'Graça Ancestral',
    trait:
      'Começa o jogo com +1 Poder de Nível 1 adicional da sua classe à escolha (obrigatoriamente um poder ativo). Esse poder pode ser melhorado por NP depois, como qualquer outro.',
    bonus: { corpo: 0, mente: 0, espirito: 0 },
  },
  {
    id: 'gnomo',
    name: 'Gnomo',
    description:
      'Pesquisadores brilhantes de engenharia mística e alquimia. Sua estatura modesta esconde uma reserva espiritual e afinidade arcana superior.',
    traitName: 'Foco Interior',
    trait:
      '+1 em Espírito (aumentando diretamente o PP máximo inicial e o poder de conjurações). Além disso, 1x por combate, recupera 1d6 PP sem gastar ação. Nos níveis 6–9, recupera 1d6 + 1 PP; nos níveis 10–15, 1d6 + 2 PP.',
    bonus: { corpo: 0, mente: 0, espirito: 1 },
  },
  {
    id: 'humano',
    name: 'Humano',
    description:
      'Espécie mais populosa e ambiciosa, notável pela incrível adaptabilidade a qualquer ofício, clima ou estilo de magia, compensando limitações rapidamente.',
    traitName: 'Versatilidade',
    trait:
      '+1 em um Atributo à sua escolha (não podendo ser o mesmo bônus recebido pela classe). Além disso, 1x por combate (ou cena), pode rolar 1 teste qualquer com Vantagem (4d6).',
    bonus: { corpo: 0, mente: 0, espirito: 0 },
  },
  {
    id: 'meio-orc',
    name: 'Meio-Orc',
    description:
      'Guerreiros viscerais de linhagem mista e sobreviventes de terras áridas, moldados por honra marcial, constituição vigorosa e fúria indomável.',
    traitName: 'Tenacidade Brutal',
    trait:
      '+1 em Corpo. Uma vez por combate, ao ter seus PVs reduzidos a 0, resiste por puro vigor e permanece consciente com 1 PV.',
    bonus: { corpo: 1, mente: 0, espirito: 0 },
  },
  {
    id: 'pequenino',
    name: 'Pequenino',
    description:
      'Povo de passos leves, coração valente e reflexos surpreendentes. Compensam o porte pequeno com audácia e uma sorte quase mágica.',
    traitName: 'Sorte Inata',
    trait:
      '+1 em Mente. Uma vez por combate, ao falhar em um teste de ataque, esquiva ou resistência, pode rolá-lo novamente e fica com o melhor dos dois resultados — nunca é obrigado a aceitar a nova rolagem. Ordene os resultados por qualidade: Crítico Caótico > Sucesso Crítico > sucesso normal > falha normal > Falha Crítica > Desastre Caótico; entre resultados do mesmo tipo, vale o maior total. O uso é gasto mesmo quando a rolagem original é mantida.',
    bonus: { corpo: 0, mente: 1, espirito: 0 },
  },
];

export const CLASSES: ClassInfo[] = [
  {
    id: 'barbaro',
    name: 'Bárbaro',
    style: 'Físico (Corpo a Corpo)',
    description:
      'Combatente feroz alimentado pela adrenalina e vigor instintivo. Esmaga oponentes na linha de frente e intimida através de força pura.',
    primaryAttr: 'corpo',
    naturalTraitName: 'Vigor Primitivo',
    naturalTrait:
      '+1m no deslocamento base e Vantagem em testes de Corpo para proezas de força bruta pura (arrombar portas, entortar grades, erguer peso maciço) e intimidação física.',
    baseMod: { corpo: 2, mente: 0, espirito: -2 },
    pvFormula: 'Corpo + 2Mm + 2',
    pvDice: 2,
    pvBonus: 1,
    ppFormula: 'Espírito + 2Mm',
    ppDice: 1,
    ppBonus: 1,
    initialPowers: 2,
  },
  {
    id: 'bardo',
    name: 'Bardo',
    style: 'Suporte / Mágico (Diplomata & Artista)',
    description:
      'Erudito eloquente e estrategista performático. Usa o ritmo, carisma e astúcia mental para encantar cortes, desarmar conflitos e apoiar o grupo.',
    primaryAttr: 'mente',
    naturalTraitName: 'Magnetismo Social',
    naturalTrait:
      'Rola testes de carisma e influência social com Vantagem (4d6). Em comércios e feiras, tem Vantagem nas rolagens para negociar descontos em compras ou preços mais altos na venda de itens.',
    baseMod: { corpo: -2, mente: 1, espirito: 1 },
    pvFormula: 'Corpo + 2Mm + 1',
    pvDice: 2,
    pvBonus: 0,
    ppFormula: 'Espírito + 2Mm + 1',
    ppDice: 2,
    ppBonus: 0,
    initialPowers: 2,
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    style: 'Mágico / Físico (Voz Divina)',
    description:
      'Arauto e canalizador direto da bênção de sua divindade. Mantém seus companheiros de pé nas batalhas mais duras através de amparo e restauração.',
    primaryAttr: 'espirito',
    naturalTraitName: 'Bênção do Amparo',
    naturalTrait:
      'Durante descansos curtos, sua presença acolhedora e preces restauram +1 PV adicional a todos os aliados sem gasto de recursos; se o aliado já estiver com PV cheio, o bônus vira PV Extra. Clérigos e seus companheiros encontram refúgio e hospitalidade garantida em qualquer templo de sua fé.',
    baseMod: { corpo: 0, mente: -2, espirito: 2 },
    pvFormula: 'Corpo + 2Mm',
    pvDice: 1,
    pvBonus: 1,
    ppFormula: 'Espírito + 2Mm + 2',
    ppDice: 2,
    ppBonus: 1,
    initialPowers: 2,
  },
  {
    id: 'druida',
    name: 'Druida',
    style: 'Mágico / Suporte (Guardião da Terra)',
    description:
      'Voz dos ermos e das forças primordiais. Conecta-se intimamente com as estações, fauna e flora para guiar e curar seu grupo.',
    primaryAttr: 'espirito',
    naturalTraitName: 'Harmonia Elemental',
    naturalTrait:
      'Ganha Vantagem em testes de Sobrevivência e Percepção em ambiente natural. Pressente com precisão mudanças climáticas e catástrofes naturais com horas de antecedência. Não sofre dano de espinhos e plantas comuns, e discerne intuitivamente se qualquer planta, fruto ou água é tóxica ou própria para consumo. Em todo descanso curto, você e seus aliados recuperam +1 PP adicional; se já estiverem com PP cheio, o bônus vira PP Extra.',
    baseMod: { corpo: -1, mente: -1, espirito: 2 },
    pvFormula: 'Corpo + 2Mm',
    pvDice: 1,
    pvBonus: 1,
    ppFormula: 'Espírito + 2Mm + 2',
    ppDice: 2,
    ppBonus: 1,
    initialPowers: 2,
  },
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    style: 'Físico (Baluarte Defensivo)',
    description:
      'Mestre tático em armas e armaduras pesadas, atuando como o pilar defensivo que mantém a guarda alta e controla o ritmo do combate.',
    primaryAttr: 'corpo',
    naturalTraitName: 'Baluarte de Combate',
    naturalTrait:
      'Não pode ser empurrado, derrubado ou movido contra a sua vontade por inimigos do seu tamanho ou menor. Se estiver empunhando escudo ou arma com as duas mãos, recebe +1 de Resistência Física natural adicional contra todo golpe físico sofrido.',
    baseMod: { corpo: 1, mente: 1, espirito: -2 },
    pvFormula: 'Corpo + 2Mm + 2',
    pvDice: 2,
    pvBonus: 1,
    ppFormula: 'Espírito + 2Mm',
    ppDice: 1,
    ppBonus: 1,
    initialPowers: 2,
  },
  {
    id: 'ladino',
    name: 'Ladino',
    style: 'Físico / Distância (Astúcia & Furtividade)',
    description:
      'Especialista em oportunidade, sobrevivência urbana e infiltração. Resolve com inteligência, velocidade e destreza o que a força bruta não alcança.',
    primaryAttr: 'mente',
    naturalTraitName: 'Oportunista Urbano',
    naturalTrait:
      'Ataque Furtivo (1x/turno): ao atacar corpo a corpo com Vantagem ou aliado adjacente (1,5m), causa +2Mm - 1 de dano extra (mesmo se errar o ataque nessas condições, ainda causa 2Mm - 1 de raspão). Fora de combate, tem Vantagem em furtividade em multidões ou sombras leves.',
    baseMod: { corpo: -1, mente: 2, espirito: -1 },
    pvFormula: 'Corpo + 2Mm + 1',
    pvDice: 2,
    pvBonus: 0,
    ppFormula: 'Espírito + 2Mm + 1',
    ppDice: 2,
    ppBonus: 0,
    initialPowers: 2,
  },
  {
    id: 'mago',
    name: 'Mago',
    style: 'Mágico (Manipulador Arcano)',
    description:
      'Estudioso supremo das energias elementais e mistérios arcanos. Sacrifica sua robustez corporal em favor de tremendo poderio mágico.',
    primaryAttr: 'espirito',
    naturalTraitName: 'Sentido Arcano',
    naturalTrait:
      'Detecta fluxos, runas e resíduos mágicos sem gastar PP. Ganha Vantagem em testes de Arcanismo, decifração de escrituras antigas e avaliação de propriedades de itens encantados.',
    baseMod: { corpo: -2, mente: 0, espirito: 2 },
    pvFormula: 'Corpo + 2Mm',
    pvDice: 1,
    pvBonus: 1,
    ppFormula: 'Espírito + 2Mm + 2',
    ppDice: 2,
    ppBonus: 1,
    initialPowers: 3,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    style: 'Físico / Mágico (Bastião Sagrado)',
    description:
      'Guerreiro sagrado blindado por fé inabalável. Une força marcial a virtudes místicas para proteger aliados e castigar o mal.',
    primaryAttr: 'corpo',
    naturalTraitName: 'Aura de Convicção',
    naturalTrait:
      'Imunidade a medo mundano e concede +1 em testes de resistência mental contra influências sombrias para aliados a até 3m. Detecta a presença de mortos-vivos ou profanações no ambiente imediato ao se concentrar.',
    baseMod: { corpo: 1, mente: -2, espirito: 1 },
    pvFormula: 'Corpo + 2Mm + 2',
    pvDice: 2,
    pvBonus: 1,
    ppFormula: 'Espírito + 2Mm',
    ppDice: 1,
    ppBonus: 1,
    initialPowers: 2,
  },
  {
    id: 'ranger',
    name: 'Ranger',
    style: 'Distância / Físico (Atirador dos Ermos)',
    description:
      'Patrulheiro vigilante das fronteiras selvagens e atirador experiente. Domina a leitura do terreno, emboscadas e o abate preciso à distância.',
    primaryAttr: 'mente',
    naturalTraitName: 'Olhos de Falcão',
    naturalTrait:
      'Ignora a penalidade de cobertura leve em disparos à distância. Se não se mover no seu turno, ganha +1 no Ataque ou dobra o alcance do disparo. Enxerga com clareza o dobro da distância e nunca é surpreendido em vigília.',
    baseMod: { corpo: 0, mente: 2, espirito: -2 },
    pvFormula: 'Corpo + 2Mm + 1',
    pvDice: 2,
    pvBonus: 0,
    ppFormula: 'Espírito + 2Mm + 1',
    ppDice: 2,
    ppBonus: 0,
    initialPowers: 2,
  },
];

export interface WeaponPreset {
  label: string;
  twoHanded: boolean;
}

export const WEAPONS: WeaponPreset[] = [
  { label: 'Adaga (Mm + 1)', twoHanded: false },
  { label: 'Espada Curta (2Mm)', twoHanded: false },
  { label: 'Rapieira (2Mm)', twoHanded: false },
  { label: 'Cimitarra Ágil (2Mm, +1 Inic)', twoHanded: false },
  { label: 'Chicote Tático (Mm + 1, 3m)', twoHanded: false },
  { label: 'Flauta-estilete (2Mm - 1)', twoHanded: false },
  { label: 'Alaúde de Guerra (2Mm) [2 Mãos]', twoHanded: true },
  { label: 'Lâmina Cantante (2Mm)', twoHanded: false },
  { label: 'Lâminas Gêmeas (2Mm + 1, +1 Esq) [2 Mãos]', twoHanded: true },
  { label: 'Espada Canção (2Mm + 1 Sônico)', twoHanded: false },
  { label: 'Espada Réquiem (4Mm Sônico)', twoHanded: false },
  { label: 'Lâmina Réquiem de Dysenai (3d6+3 Sônico)', twoHanded: false },
  { label: 'Lança de Batalha (2Mm + 1, 2m) [2 Mãos]', twoHanded: true },
  { label: 'Espada de Guerra (2Mm + 2)', twoHanded: false },
  { label: 'Espada Rúnica (2Mm + 3)', twoHanded: false },
  { label: 'Machado de Guerra Rúnico (4Mm + 2) [2 Mãos]', twoHanded: true },
  { label: 'Espada do Guardião (2Mm + 1, +1 Def Física)', twoHanded: false },
  { label: 'Espada de Dysenai (3d6+2, ignora 3 armadura)', twoHanded: false },
  { label: 'Cajado Elemental (2Mm + 3 Elemental) [2 Mãos]', twoHanded: true },
  { label: 'Chicote de Videira (2Mm, 3m)', twoHanded: false },
  { label: 'Foice de Pedra (2Mm + 1)', twoHanded: false },
  { label: 'Cajado Florido (2Mm + 1, cura +2Mm - 1) [2 Mãos]', twoHanded: true },
  { label: 'Foice de Dysenai (3d6+2, ignora 3 armadura)', twoHanded: false },
  { label: 'Machado do Carrasco (4Mm + 1) [2 Mãos]', twoHanded: true },
  { label: 'Martelo Quebra-Escudo (2Mm + 3, ignora 2 Res) [2 Mãos]', twoHanded: true },
  { label: 'Machado Selvagem (2Mm + 2)', twoHanded: false },
  { label: 'Estilete de Seda (Mm + 1)', twoHanded: false },
  { label: 'Punhal Sombrio (2Mm + 1)', twoHanded: false },
  { label: 'Lâmina Fantasma (2Mm + 3, ignora 3 armadura)', twoHanded: false },
  { label: 'Estilete de Dysenai (3d6+2, ignora 3 armadura)', twoHanded: false },
  { label: 'Machado Sangrento (4Mm + 3) [2 Mãos]', twoHanded: true },
  { label: 'Martelo de Dysenai (3d6+2, ignora 3 armadura) [2 Mãos]', twoHanded: true },
  { label: 'Bordão de Peregrino (2Mm) [2 Mãos]', twoHanded: true },
  { label: 'Foice Druídica (2Mm)', twoHanded: false },
  { label: 'Maça Cerimonial (2Mm)', twoHanded: false },
  { label: 'Maça do Alvorecer (2Mm + 1 Radiante)', twoHanded: false },
  { label: 'Martelo da Aurora (2Mm + 3 Radiante) [2 Mãos]', twoHanded: true },
  { label: 'Maça de Dysenai (3d6+3 Radiante)', twoHanded: false },
  { label: 'Lança da Fé (2Mm + 1 Radiante, 2m) [2 Mãos]', twoHanded: true },
  { label: 'Cetro Solar (2Mm + 1 Radiante)', twoHanded: false },
  { label: 'Cajado dos Antigos (2Mm + 3) [2 Mãos]', twoHanded: true },
  { label: 'Espada Longa (1d6)', twoHanded: false },
  { label: 'Machado de Batalha (1d6)', twoHanded: false },
  { label: 'Maça (1d6)', twoHanded: false },
  { label: 'Martelo de Guerra (1d6)', twoHanded: false },
  { label: 'Lança (1d6)', twoHanded: false },
  { label: 'Espadão / Montante (1d6+2) [2 Mãos]', twoHanded: true },
  { label: 'Machado de Duas Mãos (1d6+2) [2 Mãos]', twoHanded: true },
  { label: 'Martelo Pesado (1d6+2) [2 Mãos]', twoHanded: true },
  { label: 'Alabarda (1d6+2) [2 Mãos]', twoHanded: true },
  { label: 'Cajado (2Mm) [2 Mãos]', twoHanded: true },
  { label: 'Funda (2Mm - 1) [2 Mãos]', twoHanded: true },
  { label: 'Bumerangue (2Mm - 1)', twoHanded: false },
  { label: 'Zarabatana (2Mm - 1)', twoHanded: false },
  { label: 'Besta de Mão (2Mm)', twoHanded: false },
  { label: 'Arco Curto (2Mm) [2 Mãos]', twoHanded: true },
  { label: 'Boleadeira (2Mm - 1)', twoHanded: false },
  { label: 'Arco Longo (2Mm + 1) [2 Mãos]', twoHanded: true },
  { label: 'Besta Pesada (2Mm + 2) [2 Mãos]', twoHanded: true },
  { label: 'Arco Composto (2Mm + 3) [2 Mãos]', twoHanded: true },
  { label: 'Flauta do Vento (2Mm + 1 Sônico, 15m)', twoHanded: false },
  { label: 'Arco de Éter (2Mm + 5, ignora 3 armadura) [2 Mãos]', twoHanded: true },
  { label: 'Arco Trovejante (2Mm + 4+2Mm - 1 Elétrico) [2 Mãos]', twoHanded: true },
  { label: 'Flauta de Dysenai (2d6+4 Sônico, 15m)', twoHanded: false },
  { label: 'Besta de Dysenai (3d6+4, ignora 3 armadura) [2 Mãos]', twoHanded: true },
];

export interface ArmorPreset {
  label: string;
  res: number;
  defBonus: number;
  magicDefBonus?: number;
  magicResBonus?: number;
  attribute?: 'corpo' | 'mente' | 'espirito';
}

export const ARMORS: ArmorPreset[] = [
  { label: 'Sem Armadura (Res 0)', res: 0, defBonus: 0 },
  { label: 'Couro Simples (+1 Def)', res: 0, defBonus: 1, attribute: 'corpo' },
  { label: 'Couro Trabalhado (+1 Def, +1 Res)', res: 1, defBonus: 1, attribute: 'corpo' },
  { label: 'Pele de Fera (+2 Def, +1 Res, +1 Intimidação)', res: 1, defBonus: 2, attribute: 'corpo' },
  { label: 'Brúnea (+2 Def, +2 Res)', res: 2, defBonus: 2, attribute: 'corpo' },
  { label: 'Cota de Malha (+2 Def, +3 Res)', res: 3, defBonus: 2, attribute: 'corpo' },
  { label: 'Placas (+3 Def, +4 Res)', res: 4, defBonus: 3, attribute: 'corpo' },
  { label: 'Mithril (+4 Def, +3 Res, +2 Res Mágica)', res: 3, defBonus: 4, magicResBonus: 2, attribute: 'corpo' },
  { label: 'Capa de Dysenai (+5 Def, +5 Res, +5 Res Mágica, Luz pequena)', res: 5, defBonus: 5, magicResBonus: 5, attribute: 'corpo' },
  { label: 'Colete de Couro Leve (+1 Def Física)', res: 0, defBonus: 1, attribute: 'mente' },
  { label: 'Traje de Infiltração (+1 Def Física, +1 Inic)', res: 0, defBonus: 1, attribute: 'mente' },
  { label: 'Gibão do Acrobata (+2 Def Física, +1m Mov)', res: 0, defBonus: 2, attribute: 'mente' },
  { label: 'Manto Noturno (+3 Def Física, +1 Furtividade)', res: 0, defBonus: 3, attribute: 'mente' },
  { label: 'Manto dos Ventos (+3 Def Física, Vant Esquiva)', res: 0, defBonus: 3, attribute: 'mente' },
  { label: 'Camisão de Seda Élfica (+3 Def Física, +1 Res)', res: 1, defBonus: 3, attribute: 'mente' },
  { label: 'Traje do Véu (+4 Def Física, +2 Furtividade)', res: 0, defBonus: 4, attribute: 'mente' },
  { label: 'Manto de Sombras de Dysenai (+5 Def Física, +1 Res, Invisibilidade)', res: 1, defBonus: 5, attribute: 'mente' },
  { label: 'Túnica do Acólito (+1 Def Mágica)', res: 0, defBonus: 0, magicDefBonus: 1, attribute: 'espirito' },
  { label: 'Vestes de Linho Consagrado (+1 Def Mágica, +1 Cura)', res: 0, defBonus: 0, magicDefBonus: 1, attribute: 'espirito' },
  { label: 'Manto da Floresta (+2 Def Mágica)', res: 0, defBonus: 0, magicDefBonus: 2, attribute: 'espirito' },
  { label: 'Capa de Runas (+2 Def Mágica, +1 Res Mágica)', res: 0, defBonus: 0, magicDefBonus: 2, magicResBonus: 1, attribute: 'espirito' },
  { label: 'Manto Arcano (+2 Def Mágica, +1 Res Mágica, +1 Atk Mágico)', res: 0, defBonus: 0, magicDefBonus: 2, magicResBonus: 1, attribute: 'espirito' },
  { label: 'Manto de Musgo (+3 Def Mágica, +1 Res Física)', res: 1, defBonus: 0, magicDefBonus: 3, attribute: 'espirito' },
  { label: 'Hábito do Penitente (+3 Def Mágica, +1 Res Física)', res: 1, defBonus: 0, magicDefBonus: 3, attribute: 'espirito' },
  { label: 'Manto do Estudioso (+3 Def Mágica, +2 Concentração)', res: 0, defBonus: 0, magicDefBonus: 3, attribute: 'espirito' },
  { label: 'Vestimenta do Arquimago (+4 Def Mágica, +1 PP)', res: 0, defBonus: 0, magicDefBonus: 4, attribute: 'espirito' },
  { label: 'Manto Astral de Dysenai (+5 Def Mágica, +1 Res Mágica, +1 PP/turno)', res: 0, defBonus: 0, magicDefBonus: 5, magicResBonus: 1, attribute: 'espirito' },
];

export interface ShieldPreset {
  label: string;
  defBonus: number;
  res?: number;
  magicDefBonus?: number;
  magicResBonus?: number;
}

export const SHIELDS_AND_FOCI: ShieldPreset[] = [
  { label: 'Escudo Madeira (+1 Def)', defBonus: 1 },
  { label: 'Escudo Torre (+2 Def)', defBonus: 2 },
  { label: 'Escudo do Cruzado (+2 Def)', defBonus: 2 },
  { label: 'Escudo de Batalha (+3 Def, +1 Res Física)', defBonus: 3, res: 1 },
  { label: 'Escudo de Casca (+2 Def)', defBonus: 2 },
  { label: 'Escudo Leve (+1 Def)', defBonus: 1 },
  { label: 'Escudo Pesado (+2 Def)', defBonus: 2 },
  { label: 'Broquel Leve (+1 Def, +1 Inic)', defBonus: 1 },
  { label: 'Adaga de Parada (+1 Def, Contra-ataque)', defBonus: 1 },
  { label: 'Capa de Duelo (+1 Def)', defBonus: 1 },
  { label: 'Broquel Entalhado (+1 Def - Druida)', defBonus: 1 },
  { label: 'Símbolo Sagrado Fortificado (+1 Def, +1 Def Mág)', defBonus: 1, magicDefBonus: 1 },
  { label: 'Anel Escudo (+3 Def Mágica)', defBonus: 0, magicDefBonus: 3 },
  { label: 'Anel de Proteção Elemental (+1 Def Mágica)', defBonus: 0, magicDefBonus: 1 },
  { label: 'Livro Arcano (+2 Def Mágica, -1 Def Física)', defBonus: -1, magicDefBonus: 2 },
  { label: 'Tomo Guardião (+3 Def Mágica)', defBonus: 0, magicDefBonus: 3 },
  { label: 'Cajado Arcano (Foco +1 Dano Mágico)', defBonus: 0 },
  { label: 'Orbe Elemental (Foco)', defBonus: 0 },
  { label: 'Símbolo Sagrado (Foco +1 Cura)', defBonus: 0 },
  { label: 'Símbolo Sagrado de Prata (Foco +1 Radiante, +1 Cura)', defBonus: 0 },
  { label: 'Relicário do Amparo (Foco +1 Espírito, +1 Cura)', defBonus: 0 },
  { label: 'Símbolo de Dysenai (Foco +4 Espírito)', defBonus: 0 },
  { label: 'Alaúde de Aventureiro (Foco +1 Dano Mágico)', defBonus: 0 },
  { label: 'Flauta de Viagem (Foco +1 Dano Sônico)', defBonus: 0 },
  { label: 'Tambor de Guerra (Foco +1 Dano Sônico)', defBonus: 0 },
  { label: 'Lira Encantada (Foco +1 Espírito)', defBonus: 0 },
  { label: 'Harpa das Marés (Foco +2 Espírito)', defBonus: 0 },
  { label: 'Alaúde de Dysenai (Foco +4 Espírito)', defBonus: 0 },
  { label: 'Varinha de Aprendiz (Foco +1 Dano Mágico)', defBonus: 0 },
  { label: 'Orbe Arcano (Foco +2 Dano Mágico)', defBonus: 0 },
  { label: 'Varinha do Arquimago (Foco +2 Espírito)', defBonus: 0 },
  { label: 'Tomo de Dysenai (Foco +4 Espírito)', defBonus: 0 },
  { label: 'Totem Ancestral (Foco +1 Espírito)', defBonus: 0 },
  { label: 'Totem de Dysenai (Foco +4 Espírito)', defBonus: 0 },
];

export const CONSUMABLES: string[] = [
  'Poção de Cura Menor (1d6 PV)',
  'Poção de Cura Maior (2d6 PV)',
  'Poção de Mana / PP (1d6 PP)',
  'Antídoto',
  'Elixir Corpo (Vantagem)',
  'Elixir Mente (Vantagem)',
  'Elixir Espírito (Vantagem)',
  'Ração de Viagem (1 dia)',
  'Tocha',
  'Corda (15m)',
  'Kit de Ladrão / Gazuas',
  'Kit de Primeiros Socorros',
];
