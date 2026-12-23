import { CLASSES, RACES } from '../../../src/data/gameData';
import {
  GLOSSARY_ENTRIES,
  type GlossaryEntry,
} from '../../../src/data/glossary';
import {
  OFFICIAL_ITEMS,
  type ItemCategory,
  type GameItem,
} from '../../../src/data/itemsData';
import { parseClassPowers } from '../../../src/utils/markdownParser';
import { CREATION_PP_BONUS, CREATION_PV_BONUS } from '../../../src/shared/rules';
import { MANUAL_MARKDOWN, PACKAGE_VERSION } from './generated-data';
import {
  BESTIARY,
  BESTIARY_LORE,
  DESIGN_CHUNKS,
  MANUAL_CHUNKS,
  MANUAL_SECTIONS,
  findSubsection,
  formatMonsterBlock,
  normalizeKey,
  normalizeText,
  resolveChunk,
  resolveChunkInSection,
  resolveSection,
  sectionSummary,
  type BestiaryMonster,
} from './manual';

export const CLASS_POWERS = parseClassPowers(MANUAL_MARKDOWN);

export type RarityName =
  | 'Comum'
  | 'Incomum'
  | 'Raro'
  | 'Muito raro'
  | 'Lendário';

export interface RarityBand {
  nome: RarityName;
  min: number;
  max: number | null;
  nivelDrop: string;
}

export const RARITY_BANDS: RarityBand[] = [
  { nome: 'Comum', min: 1, max: 50, nivelDrop: '1–2' },
  { nome: 'Incomum', min: 51, max: 150, nivelDrop: '3–4' },
  { nome: 'Raro', min: 151, max: 500, nivelDrop: '5–7' },
  { nome: 'Muito raro', min: 501, max: 1300, nivelDrop: '8–9' },
  { nome: 'Lendário', min: 1301, max: null, nivelDrop: '10+ (chefe)' },
];

export function rarityBandForPrice(price: number): RarityBand {
  if (price <= 50) return RARITY_BANDS[0];
  if (price <= 150) return RARITY_BANDS[1];
  if (price <= 500) return RARITY_BANDS[2];
  if (price <= 1300) return RARITY_BANDS[3];
  return RARITY_BANDS[4];
}

export function findRarityBand(name: string): RarityBand | undefined {
  const key = normalizeKey(name);
  return RARITY_BANDS.find((band) => normalizeKey(band.nome) === key);
}

export function isDistanceWeapon(item: GameItem): boolean {
  return item.id.startsWith('dist-');
}

export function describeRarity(price: number) {
  const band = rarityBandForPrice(price);
  return {
    nome: band.nome,
    faixa_preco: `${band.min}–${band.max ?? '∞'} PO`,
    nivel_drop: band.nivelDrop,
  };
}

export interface ItemQuery {
  termo?: string;
  categoria?: ItemCategory;
  atributo?: string;
  magico?: boolean;
  preco_min?: number;
  preco_max?: number;
  raridade?: RarityName;
  limite?: number;
}

export function searchItems(query: ItemQuery) {
  const term = query.termo ? normalizeText(query.termo) : '';
  const tokens = term.split(/\s+/).filter(Boolean);
  const band = query.raridade ? findRarityBand(query.raridade) : undefined;
  const limit = Math.min(50, Math.max(1, query.limite ?? 15));

  const scored = OFFICIAL_ITEMS.map((item) => {
    if (query.categoria && item.category !== query.categoria) return null;
    if (query.magico !== undefined && Boolean(item.isMagic) !== query.magico) {
      return null;
    }
    if (query.atributo) {
      const attr = normalizeKey(query.atributo);
      const parts = (item.attribute ?? 'geral').split('/').map(normalizeKey);
      if (!parts.includes(attr) && attr !== 'geral') return null;
    }
    if (query.preco_min !== undefined && item.price < query.preco_min) {
      return null;
    }
    if (query.preco_max !== undefined && item.price > query.preco_max) {
      return null;
    }
    if (band && rarityBandForPrice(item.price).nome !== band.nome) {
      return null;
    }

    let score = 0;
    if (tokens.length > 0) {
      const name = normalizeText(item.name);
      const body = normalizeText(
        `${item.effect} ${item.description ?? ''} ${item.id}`
      );
      if (!tokens.every((token) => name.includes(token) || body.includes(token))) {
        return null;
      }
      for (const token of tokens) {
        if (name === token) score += 30;
        else if (name.startsWith(token)) score += 18;
        else if (name.includes(token)) score += 12;
        if (body.includes(token)) score += 2;
      }
      if (name.includes(term)) score += 10;
    }

    return { item, score };
  }).filter(
    (entry): entry is { item: GameItem; score: number } => entry !== null
  );

  scored.sort((a, b) => {
    if (tokens.length > 0 && b.score !== a.score) return b.score - a.score;
    if (a.item.price !== b.item.price) return a.item.price - b.item.price;
    return a.item.name.localeCompare(b.item.name, 'pt-BR');
  });

  const total = scored.length;
  const items = scored.slice(0, limit).map(({ item }) => ({
    ...item,
    raridade: rarityBandForPrice(item.price).nome,
  }));

  return {
    total,
    filtros: query,
    itens: items,
    fonte: {
      secao: 'Itens e Equipamentos',
      ancora: 'itens-e-equipamentos',
    },
  };
}

export function getRace(name?: string) {
  if (!name) {
    return {
      total: RACES.length,
      racas: RACES.map((race) => ({
        id: race.id,
        nome: race.name,
        bonus: race.bonus,
        traco: race.traitName,
        resumo: race.description,
      })),
      fonte: { secao: 'Raças', ancora: 'raças' },
    };
  }
  const key = normalizeKey(name);
  const race = RACES.find(
    (entry) =>
      normalizeKey(entry.id) === key || normalizeKey(entry.name) === key
  );
  if (!race) {
    const available = RACES.map((entry) => entry.name).join(', ');
    throw new Error(`Raça não encontrada: "${name}". Disponíveis: ${available}.`);
  }
  return {
    raca: race,
    bonus_humano:
      race.id === 'humano'
        ? 'Escolha um atributo para receber +1 (não pode ser um atributo com bônus positivo da classe).'
        : undefined,
    fonte: {
      secao: 'Raças',
      ancora: 'raças',
      subsecao: race.name,
    },
  };
}

export function getClass(name?: string, includePowers = true) {
  if (!name) {
    return {
      total: CLASSES.length,
      classes: CLASSES.map((cls) => ({
        id: cls.id,
        nome: cls.name,
        estilo: cls.style,
        pv: cls.pvFormula,
        pp: cls.ppFormula,
        bonus_pv_criacao: CREATION_PV_BONUS,
        bonus_pp_criacao: CREATION_PP_BONUS,
        poderes_iniciais: cls.initialPowers,
        total_poderes: (CLASS_POWERS[cls.id] ?? []).length,
        resumo: cls.description,
      })),
      fonte: { secao: 'Classes', ancora: 'classes' },
    };
  }
  const key = normalizeKey(name);
  const cls = CLASSES.find(
    (entry) =>
      normalizeKey(entry.id) === key || normalizeKey(entry.name) === key
  );
  if (!cls) {
    const available = CLASSES.map((entry) => entry.name).join(', ');
    throw new Error(
      `Classe não encontrada: "${name}". Disponíveis: ${available}.`
    );
  }
  const powers = CLASS_POWERS[cls.id] ?? [];
  return {
    classe: {
      ...cls,
      bonus_pv_criacao: CREATION_PV_BONUS,
      bonus_pp_criacao: CREATION_PP_BONUS,
    },
    poderes: includePowers
      ? powers
      : powers.map((power) => ({
          nome: power.name,
          tipo: power.type,
          pp: power.pp,
        })),
    fonte: {
      secao: 'Classes',
      ancora: 'classes',
      subsecao: cls.name,
    },
  };
}

export function getPower(name?: string, className?: string) {
  let classIds: string[] | null = null;
  if (className) {
    const key = normalizeKey(className);
    const cls = CLASSES.find(
      (entry) =>
        normalizeKey(entry.id) === key || normalizeKey(entry.name) === key
    );
    if (!cls) {
      throw new Error(
        `Classe não encontrada: "${className}". Disponíveis: ${CLASSES.map((c) => c.name).join(', ')}.`
      );
    }
    classIds = [cls.id];
  }

  const allPowers = CLASSES.flatMap((cls) => {
    if (classIds && !classIds.includes(cls.id)) return [];
    return (CLASS_POWERS[cls.id] ?? []).map((power) => ({
      classe: cls.name,
      classe_id: cls.id,
      ...power,
    }));
  });

  if (!name) {
    if (className) {
      return {
        classe: className,
        total: allPowers.length,
        poderes: allPowers,
        fonte: {
          secao: 'Classes',
          ancora: 'classes',
          subsecao: className,
        },
      };
    }
    return {
      classes: CLASSES.map((cls) => ({
        classe: cls.name,
        classe_id: cls.id,
        total_poderes: (CLASS_POWERS[cls.id] ?? []).length,
        poderes: (CLASS_POWERS[cls.id] ?? []).map((power) => power.name),
      })),
      fonte: { secao: 'Poderes', ancora: 'poderes' },
    };
  }

  const key = normalizeKey(name);
  const exact = allPowers.filter(
    (power) => normalizeKey(power.name) === key
  );
  const matches =
    exact.length > 0
      ? exact
      : allPowers.filter((power) => normalizeKey(power.name).includes(key));
  if (matches.length === 0) {
    throw new Error(
      `Poder não encontrado: "${name}"${className ? ` na classe ${className}` : ''}.`
    );
  }
  return {
    total: matches.length,
    poderes: matches,
    fonte: {
      secao: 'Classes',
      ancora: 'classes',
      subsecao: matches[0]?.classe,
    },
    nota: 'Cada poder pode chegar ao nível 3 (NP1–NP3). O texto de cada coluna define o efeito naquele nível.',
  };
}

export interface GlossaryResult extends GlossaryEntry {
  ancora_manual?: string;
  secao_manual?: string;
}

function mapGlossaryEntry(entry: GlossaryEntry): GlossaryResult {
  const section = entry.manualAnchor
    ? MANUAL_SECTIONS.find((s) => normalizeKey(s.id) === normalizeKey(entry.manualAnchor!))
    : undefined;
  return {
    ...entry,
    ancora_manual: entry.manualAnchor,
    secao_manual: section?.title,
  };
}

export function consultGlossary(term?: string, limit = 10) {
  if (!term) {
    return {
      total: GLOSSARY_ENTRIES.length,
      entradas: GLOSSARY_ENTRIES.map(mapGlossaryEntry),
    };
  }
  const key = normalizeKey(term);
  const tokens = normalizeText(term).split(/\s+/).filter(Boolean);

  const scored = GLOSSARY_ENTRIES.map((entry) => {
    const title = normalizeKey(entry.title);
    const id = normalizeKey(entry.id);
    const body = normalizeText(`${entry.short} ${entry.details ?? ''}`);
    let score = 0;
    if (title === key || id === key) score += 100;
    else if (title.includes(key) || id.includes(key)) score += 40;
    for (const token of tokens) {
      if (title.includes(token) || id.includes(token)) score += 15;
      if (body.includes(token)) score += 4;
    }
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const results = scored
    .slice(0, Math.min(50, Math.max(1, limit)))
    .map(({ entry }) => mapGlossaryEntry(entry));

  return {
    termo: term,
    total: scored.length,
    entradas: results,
    ...(results.length === 0
      ? {
          sugestao:
            'Nenhuma entrada do glossário correspondeu. Use buscar_regras para procurar no manual completo.',
        }
      : {}),
  };
}

function monsterResult(monster: BestiaryMonster, incluirCuriosidade = false) {
  const { raw: _raw, ancora, ...rest } = monster;
  const lore = incluirCuriosidade ? BESTIARY_LORE[monster.id] : undefined;
  return {
    ...rest,
    ...(lore
      ? {
          curiosidade_origem: {
            referencia: lore.referencia,
            contexto: lore.contexto,
            adaptacao: lore.adaptacao,
            cuidados: lore.cuidados,
          },
        }
      : {}),
    bloco_markdown: formatMonsterBlock(monster),
    fonte: {
      secao: 'Bestiário',
      ancora,
      subsecao: monster.nome,
    },
  };
}

export interface MonsterQuery {
  nome?: string;
  nivel?: number;
  tipo?: string;
  limite?: number;
  incluir_curiosidade?: boolean;
}

export function searchMonsters(query: MonsterQuery) {
  const name = query.nome ? normalizeText(query.nome) : '';
  const type = query.tipo ? normalizeText(query.tipo) : '';
  const limit = Math.min(50, Math.max(1, query.limite ?? 10));

  const matches = BESTIARY.filter((monster) => {
    if (name && !normalizeText(monster.nome).includes(name)) return false;
    if (query.nivel !== undefined && monster.nivel !== query.nivel) {
      return false;
    }
    if (type) {
      const monsterType = normalizeText(monster.tipo);
      if (!monsterType.includes(type) && !type.includes(monsterType)) {
        return false;
      }
    }
    return true;
  });

  return {
    total: matches.length,
    filtros: query,
    monstros: matches
      .slice(0, limit)
      .map((monster) =>
        monsterResult(monster, query.incluir_curiosidade === true)
      ),
    fonte: { secao: 'Bestiário', ancora: 'bestiário' },
  };
}

export function listMonsters(query: { nivel?: number; tipo?: string } = {}) {
  const type = query.tipo ? normalizeText(query.tipo) : '';
  const matches = BESTIARY.filter((monster) => {
    if (query.nivel !== undefined && monster.nivel !== query.nivel) {
      return false;
    }
    if (type) {
      const monsterType = normalizeText(monster.tipo);
      if (!monsterType.includes(type) && !type.includes(monsterType)) {
        return false;
      }
    }
    return true;
  });

  return {
    total: matches.length,
    monstros: matches.map((monster) => ({
      nome: monster.nome,
      nivel: monster.nivel,
      tipo: monster.tipo,
      xp: monster.xp,
      pv: monster.pv,
      def: monster.def,
      mag: monster.mag,
      res: monster.res,
      atk: monster.atk,
    })),
    fonte: { secao: 'Bestiário', ancora: 'bestiário' },
  };
}

const STOPWORDS = new Set([
  'a',
  'o',
  'as',
  'os',
  'um',
  'uma',
  'uns',
  'umas',
  'de',
  'da',
  'do',
  'das',
  'dos',
  'em',
  'no',
  'na',
  'nos',
  'nas',
  'e',
  'ou',
  'que',
  'qual',
  'quais',
  'como',
  'quando',
  'onde',
  'porque',
  'para',
  'por',
  'com',
  'sem',
  'sobre',
  'se',
  'ao',
  'aos',
  'a',
  'eh',
  'e',
  'ser',
  'sao',
  'foi',
  'the',
  'of',
]);

interface SearchDoc {
  tipo: 'manual' | 'design' | 'glossario';
  titulo: string;
  caminho: string;
  ancora?: string;
  secao_id?: string;
  secao_titulo?: string;
  id?: string;
  linhas?: [number, number];
  conteudo: string;
  conteudoNormalizado: string;
  tituloNormalizado: string;
  caminhoNormalizado: string;
}

function tokenizeQuery(query: string): string[] {
  const raw = normalizeText(query)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const withoutStopwords = raw.filter(
    (token) => token.length > 1 && !STOPWORDS.has(token)
  );
  const tokens = withoutStopwords.length > 0 ? withoutStopwords : raw;
  const expanded = new Set(tokens);
  if (tokens.includes('cd')) {
    expanded.add('meta');
    expanded.add('resistencia');
  }
  if (tokens.includes('dc')) {
    expanded.add('dificuldade');
  }
  return [...expanded];
}

const SEARCH_DOCS: SearchDoc[] = [
  ...MANUAL_CHUNKS.map((chunk) => ({
    tipo: 'manual' as const,
    titulo: chunk.title,
    caminho: chunk.path,
    ancora: chunk.anchor,
    secao_id: chunk.sectionId,
    secao_titulo: chunk.sectionTitle,
    linhas: [chunk.lineStart, chunk.lineEnd] as [number, number],
    conteudo: chunk.content,
    conteudoNormalizado: normalizeText(chunk.content),
    tituloNormalizado: normalizeText(chunk.title),
    caminhoNormalizado: normalizeText(chunk.path),
  })),
  ...DESIGN_CHUNKS.map((chunk) => ({
    tipo: 'design' as const,
    titulo: chunk.title,
    caminho: chunk.path,
    ancora: 'design',
    linhas: [chunk.lineStart, chunk.lineEnd] as [number, number],
    conteudo: chunk.content,
    conteudoNormalizado: normalizeText(chunk.content),
    tituloNormalizado: normalizeText(chunk.title),
    caminhoNormalizado: normalizeText(chunk.path),
  })),
  ...GLOSSARY_ENTRIES.map((entry) => {
    const conteudo = [entry.short, entry.details].filter(Boolean).join(' ');
    return {
      tipo: 'glossario' as const,
      titulo: entry.title,
      caminho: 'Glossário',
      ancora: entry.manualAnchor,
      id: entry.id,
      conteudo,
      conteudoNormalizado: normalizeText(conteudo),
      tituloNormalizado: normalizeText(entry.title),
      caminhoNormalizado: 'glossario',
    };
  }),
];

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let offset = 0;
  while (true) {
    const index = haystack.indexOf(needle, offset);
    if (index === -1) break;
    count += 1;
    offset = index + needle.length;
    if (count >= 20) break;
  }
  return count;
}

function buildSnippet(content: string, tokens: string[]): string {
  const lines = content.split('\n');
  let matchLine = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const line = normalizeText(lines[i]);
    if (tokens.some((token) => line.includes(token))) {
      matchLine = i;
      break;
    }
  }
  if (matchLine === -1) matchLine = 0;
  const start = Math.max(0, matchLine - 1);
  const end = Math.min(lines.length, matchLine + 4);
  let snippet = lines.slice(start, end).join('\n').trim();
  if (snippet.length > 900) {
    snippet = `${snippet.slice(0, 880).trimEnd()}…`;
  }
  return snippet;
}

function resolveSearchSection(sectionQuery: string) {
  const section = resolveSection(sectionQuery);
  if (section) return section;
  const key = normalizeKey(sectionQuery);
  return MANUAL_SECTIONS.find(
    (entry) =>
      normalizeKey(entry.id).includes(key) ||
      normalizeKey(entry.title).includes(key)
  );
}

export function searchRules(input: {
  consulta: string;
  secao?: string;
  limite?: number;
}) {
  const limit = Math.min(20, Math.max(1, input.limite ?? 5));
  const tokens = tokenizeQuery(input.consulta);
  const phrase = normalizeText(input.consulta);
  const sectionKey = input.secao ? normalizeKey(input.secao) : undefined;
  const resolvedSection = input.secao
    ? resolveSearchSection(input.secao)
    : undefined;

  if (input.secao && !resolvedSection) {
    const suggestions = MANUAL_SECTIONS.map((s) => s.title).join(', ');
    throw new Error(
      `Seção não encontrada: "${input.secao}". Seções disponíveis: ${suggestions}.`
    );
  }

  const docs = SEARCH_DOCS.filter((doc) => {
    if (!input.secao) return true;
    if (resolvedSection && doc.tipo === 'manual') {
      return doc.secao_id === resolvedSection.id;
    }
    if (resolvedSection && doc.tipo !== 'manual') return false;
    if (sectionKey) {
      return (
        doc.caminhoNormalizado.includes(normalizeText(input.secao)) ||
        doc.secao_id === sectionKey
      );
    }
    return true;
  });

  const scored = docs
    .map((doc) => {
      let score = 0;
      let matchedTokens = 0;
      for (const token of tokens) {
        const titleHits = countOccurrences(doc.tituloNormalizado, token);
        const pathHits = countOccurrences(doc.caminhoNormalizado, token);
        const contentHits = countOccurrences(doc.conteudoNormalizado, token);
        if (titleHits > 0 || pathHits > 0 || contentHits > 0) {
          matchedTokens += 1;
        }
        score += titleHits * 25 + pathHits * 8 + contentHits * 3;
      }
      if (doc.conteudoNormalizado.includes(phrase)) score += 15;
      if (matchedTokens === tokens.length) score += 10;
      else if (tokens.length > 1) score -= (tokens.length - matchedTokens) * 4;
      return { doc, score, matchedTokens };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const order = { manual: 0, design: 1, glossario: 2 };
      return order[a.doc.tipo] - order[b.doc.tipo];
    });

  const results = scored.slice(0, limit).map(({ doc, score }) => ({
    tipo: doc.tipo,
    titulo: doc.titulo,
    caminho: doc.caminho,
    ancora: doc.ancora,
    secao_id: doc.secao_id,
    linhas: doc.linhas,
    trecho: buildSnippet(doc.conteudo, tokens),
    pontuacao: score,
    ...(doc.tipo === 'glossario' ? { id: doc.id } : {}),
  }));

  return {
    consulta: input.consulta,
    secao: input.secao,
    total: scored.length,
    resultados: results,
    ...(results.length === 0
      ? {
          sugestao:
            'Nenhum trecho encontrado. Tente termos mais simples ou consulte listar_secoes para ver as seções disponíveis.',
        }
      : {}),
  };
}

export function listSections() {
  return {
    total: MANUAL_SECTIONS.length,
    secoes: MANUAL_SECTIONS.map(sectionSummary),
    fonte: 'docs/mini-d6.md',
  };
}

export function getSection(anchor: string, subsection?: string) {
  const section = resolveSection(anchor);
  if (section) {
    if (subsection) {
      const sub = findSubsection(section, subsection);
      const chunk = sub
        ? resolveChunkInSection(section, sub.anchor) ??
          resolveChunkInSection(section, sub.id)
        : resolveChunkInSection(section, subsection);
      if (!chunk) {
        const names = section.subsections.map((item) => item.title).join(', ');
        throw new Error(
          `Subseção não encontrada em "${section.title}": "${subsection}". Subseções: ${names || 'nenhuma'}.`
        );
      }
      const subsectionName =
        sub?.title ?? chunk.subsectionTitle ?? chunk.title;
      return {
        titulo: subsectionName,
        caminho: `${section.title} > ${subsectionName}`,
        secao_id: section.id,
        ancora: sub?.anchor ?? chunk.anchor,
        linhas: [
          sub?.lineStart ?? chunk.lineStart,
          sub?.lineEnd ?? chunk.lineEnd,
        ] as [number, number],
        conteudo: chunk.content,
        fonte: {
          secao: section.title,
          ancora: section.anchor,
          subsecao: subsectionName,
        },
      };
    }
    return {
      titulo: section.title,
      caminho: section.title,
      secao_id: section.id,
      ancora: section.anchor,
      linhas: [section.lineStart, section.lineEnd] as [number, number],
      conteudo: section.content,
      subsecoes: section.subsections.map((sub) => ({
        id: sub.id,
        titulo: sub.title,
        ancora: sub.anchor,
      })),
      fonte: { secao: section.title, ancora: section.anchor },
    };
  }

  const chunk = resolveChunk(anchor);
  if (chunk) {
    return {
      titulo: chunk.title,
      caminho: chunk.path,
      secao_id: chunk.sectionId,
      ancora: chunk.anchor,
      linhas: [chunk.lineStart, chunk.lineEnd] as [number, number],
      conteudo: chunk.content,
      fonte: {
        secao: chunk.sectionTitle,
        ancora: chunk.anchor,
        subsecao: chunk.subsectionTitle ?? chunk.title,
      },
    };
  }

  const suggestions = MANUAL_SECTIONS.map((s) => s.title).join(', ');
  throw new Error(
    `Seção não encontrada: "${anchor}". Seções disponíveis: ${suggestions}.`
  );
}

export function findBestiaryMonster(name: string): BestiaryMonster | undefined {
  const key = normalizeKey(name);
  return BESTIARY.find((monster) => normalizeKey(monster.nome) === key) ??
    BESTIARY.find((monster) => normalizeKey(monster.nome).includes(key));
}

export function getMeta() {
  return {
    servidor: 'mini-d6',
    versao: PACKAGE_VERSION.split('.').slice(0, 2).join('.'),
    versao_pacote: PACKAGE_VERSION,
    edicao: 'Mini-d6 RPG v4.0',
    conteudo: {
      secoes_manual: MANUAL_SECTIONS.length,
      racas: RACES.length,
      classes: CLASSES.length,
      itens_oficiais: OFFICIAL_ITEMS.length,
      criaturas_bestiario: BESTIARY.length,
      entradas_glossario: GLOSSARY_ENTRIES.length,
    },
    fontes: ['docs/mini-d6.md', 'docs/DESIGN.md'],
    escopo:
      'Somente leitura e geração validada. Não acessa fichas, salas ou dados privados de contas.',
  };
}

export { resolveSection };
