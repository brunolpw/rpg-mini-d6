export interface GlossaryEntry {
  id: string;
  title: string;
  /** Texto curto: 1–2 linhas, sempre visível no popover. */
  short: string;
  /** Explicação complementar opcional. */
  details?: string;
  /** Id da seção no manual (mesmo slug usado pelo DocsViewer). */
  manualAnchor?: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  'raca': {
    id: 'raca',
    title: 'Raça',
    short: 'Define o bônus de atributo e um traço racial.',
    details:
      'Depois de travada a ficha, a raça não pode ser alterada até destravar.',
    manualAnchor: 'raças',
  },
  'classe': {
    id: 'classe',
    title: 'Classe',
    short: 'Define PV, PP, modificadores e os poderes iniciais do personagem.',
    details:
      'Trocar a classe redefine os slots de poder. Limpe os poderes escolhidos antes de mudar.',
    manualAnchor: 'classes',
  },
  'combate': {
    id: 'combate',
    title: 'Status de combate',
    short: 'Reúne PV, PP, defesas, resistências, deslocamento e iniciativa.',
    manualAnchor: 'combate',
  },
  'atributo': {
    id: 'atributo',
    title: 'Atributo',
    short: 'Corpo, Mente e Espírito formam a base do personagem.',
    details:
      'O valor final é a base escolhida mais o modificador racial. Alguns poderes e itens também alteram testes específicos.',
    manualAnchor: 'criação-de-personagem',
  },
  pv: {
    id: 'pv',
    title: 'Pontos de Vida (PV)',
    short: 'Quando chegam a 0, o personagem cai e começa o teste de morte.',
    details:
      'PV máximo é calculado com Corpo + dados da classe + 5 fixo de criação. Dano reduz o PV atual; chegar a 0 não é morte imediata.',
    manualAnchor: 'criação-de-personagem',
  },
  pp: {
    id: 'pp',
    title: 'Pontos de Poder (PP)',
    short: 'Pagam poderes e magias ativas.',
    details:
      'PP máximo é calculado com Espírito + dados da classe + 5 fixo de criação. Poderes passivos normalmente custam 0 PP.',
    manualAnchor: 'poderes',
  },
  'defesa-fisica': {
    id: 'defesa-fisica',
    title: 'Defesa Física',
    short: 'Dificuldade para acertar o personagem com ataques físicos.',
    details:
      '10 + atributo de defesa + bônus externos (armadura, escudo, itens e poderes), sem teto externo. Ladino, Ranger e Bardo usam Mente; as demais classes usam Corpo. Para usar Mente, não pode usar armadura de Corpo.',
    manualAnchor: 'combate',
  },
  'defesa-magica': {
    id: 'defesa-magica',
    title: 'Defesa Mágica',
    short: 'Dificuldade para resistir a magias e efeitos mágicos.',
    details:
      '10 + Espírito + bônus externos (armadura, escudo, itens e poderes), sem teto externo.',
    manualAnchor: 'combate',
  },
  'defesa-bonus': {
    id: 'defesa-bonus',
    title: 'Bônus externo de defesa',
    short: 'Vem de armadura, escudo, itens e poderes, não do atributo.',
    details:
      'Não há teto externo de +5: os bônus de armadura, escudo, itens e poderes somam integralmente. O freio está nos próprios itens: o catálogo oficial é calibrado por raridade/preço, de +1 a +5 por item. Armaduras de Mente/Espírito concedem Defesa Física ou Mágica e entram como itens normais.',
    manualAnchor: 'combate',
  },
  esquiva: {
    id: 'esquiva',
    title: 'Esquiva',
    short: 'Reação, 1×/rodada: role 3d6 + Mente contra um ataque físico visível.',
    details:
      'Se o resultado for maior que a Defesa Física atual, use-o como Defesa contra aquele ataque; o ataque só acerta se igualar ou superar o novo valor. Se não superar, nada muda. Consome a Reação da rodada.',
    manualAnchor: 'combate',
  },
  resistencia: {
    id: 'resistencia',
    title: 'Resistência',
    short: 'Reduz o dano recebido depois que o ataque acerta.',
    details:
      'Armaduras, itens e poderes reduzem dano físico; armaduras de Espírito, itens e poderes reduzem elemental e místico. Escudos concedem Defesa Física; alguns itens/escudos também dão Resistência. A Resistência natural soma como categoria separada: floor(Corpo ÷ 4) física e floor(Espírito ÷ 4) mágica. Psíquico e radiante usam metade da Resistência Mágica total. Todo ataque que acerta causa pelo menos 1 de dano após a redução.',
    manualAnchor: 'danos-e-condições',
  },
  'dano-minimo': {
    id: 'dano-minimo',
    title: 'Dano mínimo',
    short: 'Mesmo com redução, um ataque que acerta causa ao menos 1 de dano.',
    manualAnchor: 'danos-e-condições',
  },
  iniciativa: {
    id: 'iniciativa',
    title: 'Iniciativa',
    short: 'Define a ordem de ação no combate.',
    details: '3d6 + Mente + bônus de iniciativa.',
    manualAnchor: 'combate',
  },
  deslocamento: {
    id: 'deslocamento',
    title: 'Deslocamento',
    short: 'Quantos metros o personagem pode percorrer na rodada.',
    manualAnchor: 'movimentação-e-ação',
  },
  condicao: {
    id: 'condicao',
    title: 'Condição',
    short: 'Estado temporário que altera o personagem (Caído, Cego, Envenenado...).',
    details:
      'A duração em turnos avança com o botão "Avançar rodada". Condições com 0 turnos são removidas.',
    manualAnchor: 'danos-e-condições',
  },
  'condicao-suprimida': {
    id: 'condicao-suprimida',
    title: 'Condição suprimida',
    short: 'Continua contando a duração, mas não aplica efeito enquanto suprimida.',
    details: 'A condição volta a valer quando a supressão terminar.',
    manualAnchor: 'danos-e-condições',
  },
  concentracao: {
    id: 'concentracao',
    title: 'Concentração',
    short: 'Efeito sustentado que pode terminar quando você sofre dano.',
    details:
      'Ao sofrer dano, teste Espírito contra 10 + metade do dano. Falhar encerra a concentração. Só uma concentração por vez.',
    manualAnchor: 'danos-e-condições',
  },
  'teste-morte': {
    id: 'teste-morte',
    title: 'Teste de morte',
    short: 'Com 0 PV, role 3d6 + Corpo (dificuldade 12) a cada turno, melhor de 5.',
    details:
      '3 sucessos estabilizam o personagem com 1 PV; 3 falhas matam. Dano adicional a 0 PV conta como falha automática.',
    manualAnchor: 'danos-e-condições',
  },
  rolagem: {
    id: 'rolagem',
    title: 'Rolagem 3d6',
    short: 'A base do sistema: some 3d6 ao atributo ou perícia e compare com a dificuldade.',
    manualAnchor: 'rolagem-de-dados',
  },
  critico: {
    id: 'critico',
    title: 'Sucesso crítico',
    short: 'Dois ou mais dados com face 6: acerto automático e +1d6 de dano.',
    manualAnchor: 'rolagem-de-dados',
  },
  'critico-caotico': {
    id: 'critico-caotico',
    title: 'Crítico caótico (triplo 6)',
    short: 'Acerto automático com dano maximizado e dobrado, ignorando reduções.',
    manualAnchor: 'rolagem-de-dados',
  },
  'desastre-caotico': {
    id: 'desastre-caotico',
    title: 'Desastre caótico (triplo 1)',
    short: 'A arma quebra ou voa, ou a magia causa 1d6 de dano no próprio conjurador.',
    manualAnchor: 'rolagem-de-dados',
  },
  proeza: {
    id: 'proeza',
    title: 'Proeza',
    short: 'Triplos intermediários (222, 333, 444, 555) dão sucesso automático no teste.',
    details:
      'Além do sucesso, escolha um benefício: recuperar 1 PP, mover 2 m grátis ou +1 de Defesa até o próximo turno.',
    manualAnchor: 'rolagem-de-dados',
  },
  vantagem: {
    id: 'vantagem',
    title: 'Vantagem',
    short: 'Role 4d6 e use os 3 maiores dados.',
    manualAnchor: 'rolagem-de-dados',
  },
  desvantagem: {
    id: 'desvantagem',
    title: 'Desvantagem',
    short: 'Role 4d6 e use os 3 menores dados.',
    manualAnchor: 'rolagem-de-dados',
  },
  'slot-poder': {
    id: 'slot-poder',
    title: 'Slot de poder',
    short: 'Espaço de poder concedido pela classe.',
    details:
      'O nível (1–3) define o custo em PP e o efeito. Poderes passivos custam 0 PP.',
    manualAnchor: 'poderes',
  },
  mochila: {
    id: 'mochila',
    title: 'Mochila',
    short: 'Itens que o personagem carrega.',
    details:
      'Armas, armaduras e escudos precisam estar na mochila para serem equipados. A loja de itens compra com PO.',
    manualAnchor: 'itens-e-equipamentos',
  },
  equipado: {
    id: 'equipado',
    title: 'Equipado',
    short: 'Item em uso: concede seus bônus e aparece nos ataques.',
    details:
      'Só é possível equipar itens que estão na mochila. Uma arma de duas mãos ocupa os dois espaços de mão.',
    manualAnchor: 'itens-e-equipamentos',
  },
  'anotacoes': {
    id: 'anotacoes',
    title: 'Anotações',
    short: 'Espaço livre para história, contatos, pistas e lembretes da campanha.',
    details: 'As anotações fazem parte da ficha e entram no backup e na impressão.',
    manualAnchor: 'ficha-de-personagem',
  },
  'ficha-travada': {
    id: 'ficha-travada',
    title: 'Ficha travada',
    short: 'Protege raça, classe e atributos contra alterações acidentais durante o jogo.',
    details:
      'Travar não impede dano, condições ou uso de poderes; só bloqueia a edição da base da ficha.',
    manualAnchor: 'ficha-de-personagem',
  },
  'loja-itens': {
    id: 'loja-itens',
    title: 'Loja de itens',
    short: 'Loja oficial da ficha: compra armas, armaduras e itens com PO.',
    details: 'Os itens comprados entram na mochila e podem ser equipados.',
    manualAnchor: 'itens-e-equipamentos',
  },
  'loja-campanha': {
    id: 'loja-campanha',
    title: 'Loja da campanha',
    short: 'Loja da mesa: importa criações públicas do acervo, sem custo em PO.',
    details: 'O item importado acompanha o aventureiro na mochila.',
    manualAnchor: 'ficha-de-personagem',
  },
};

export function getGlossary(id: string | undefined): GlossaryEntry | undefined {
  if (!id) return undefined;
  return GLOSSARY[id];
}

export const GLOSSARY_ENTRIES = Object.values(GLOSSARY);
