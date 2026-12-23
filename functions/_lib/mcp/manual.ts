import { MANUAL_MARKDOWN, DESIGN_NOTES } from './generated-data';
import { parseDocSections, slugify } from '../../../src/utils/markdownParser';

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function normalizeKey(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface ManualSubsection {
  id: string;
  title: string;
  anchor: string;
  lineStart: number;
  lineEnd: number;
}

export interface ManualSection {
  id: string;
  title: string;
  anchor: string;
  content: string;
  subsections: ManualSubsection[];
  lineStart: number;
  lineEnd: number;
}

export interface ManualChunk {
  id: string;
  anchor: string;
  sectionId: string;
  sectionTitle: string;
  subsectionTitle?: string;
  title: string;
  level: 1 | 2 | 3;
  path: string;
  content: string;
  lineStart: number;
  lineEnd: number;
}

export interface DesignChunk {
  id: string;
  title: string;
  path: string;
  content: string;
  lineStart: number;
  lineEnd: number;
}

function parseHeading(line: string): {
  level: 1 | 2 | 3;
  title: string;
  anchor?: string;
} | null {
  const match = /^(#{1,3})\s+(.*)$/.exec(line);
  if (!match) return null;
  const level = match[1].length as 1 | 2 | 3;
  let rawTitle = match[2].trim();
  const anchorMatch = /\s*\{#([^}]+)\}\s*$/.exec(rawTitle);
  const anchor = anchorMatch?.[1]?.trim();
  if (anchorMatch) rawTitle = rawTitle.slice(0, anchorMatch.index).trim();
  const title = rawTitle.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  if (!title) return null;
  return { level, title, anchor };
}

function extractHeadings(
  raw: string
): Array<{
  level: 1 | 2 | 3;
  title: string;
  anchor: string;
  explicitAnchor?: string;
  line: number;
}> {
  const lines = raw.split('\n');
  const headings: Array<{
    level: 1 | 2 | 3;
    title: string;
    anchor: string;
    explicitAnchor?: string;
    line: number;
  }> = [];

  for (let index = 0; index < lines.length; index += 1) {
    const heading = parseHeading(lines[index]);
    if (!heading) continue;
    headings.push({
      ...heading,
      anchor: heading.anchor ?? slugify(heading.title),
      explicitAnchor: heading.anchor,
      line: index + 1,
    });
  }

  return headings;
}

const manualLines = MANUAL_MARKDOWN.split('\n');
const manualHeadings = extractHeadings(MANUAL_MARKDOWN);
const parsedSections = parseDocSections(MANUAL_MARKDOWN);

export const MANUAL_SECTIONS: ManualSection[] = (() => {
  const h1s = manualHeadings.filter((heading) => heading.level === 1);
  return h1s.map((heading, index) => {
    const nextH1 = h1s[index + 1];
    const lineStart = heading.line;
    const lineEnd = nextH1 ? nextH1.line - 1 : manualLines.length;
    const id = slugify(heading.title);
    const parsed = parsedSections.find((section) => section.id === id);
    const content = parsed
      ? parsed.content
      : manualLines
          .slice(lineStart - 1, lineEnd)
          .join('\n')
          .replace(/\s*\{#[^}]+\}/g, '')
          .trim();

    const subsections: ManualSubsection[] = [];
    for (let i = 1; i < manualHeadings.length; i += 1) {
      const h = manualHeadings[i];
      if (h.line < lineStart) continue;
      if (h.line > lineEnd) break;
      if (h.level !== 2) continue;
      const subIndex = manualHeadings.indexOf(h);
      let subEnd = lineEnd;
      for (let j = subIndex + 1; j < manualHeadings.length; j += 1) {
        if (manualHeadings[j].level <= 2) {
          subEnd = manualHeadings[j].line - 1;
          break;
        }
      }
      subsections.push({
        id: slugify(h.title),
        title: h.title,
        anchor: h.explicitAnchor ?? slugify(h.title),
        lineStart: h.line,
        lineEnd: subEnd,
      });
    }

    return {
      id,
      title: heading.title,
      anchor: heading.explicitAnchor ?? id,
      content,
      subsections,
      lineStart,
      lineEnd,
    };
  });
})();

export const MANUAL_CHUNKS: ManualChunk[] = (() => {
  const chunks: ManualChunk[] = [];
  let currentH1: (typeof manualHeadings)[number] | null = null;
  let currentH2: (typeof manualHeadings)[number] | null = null;

  manualHeadings.forEach((heading, index) => {
    const next = manualHeadings[index + 1];
    const lineEnd = next ? next.line - 1 : manualLines.length;
    const content = manualLines
      .slice(heading.line - 1, lineEnd)
      .join('\n')
      .replace(/\s*\{#[^}]+\}/g, '')
      .trimEnd();

    if (heading.level === 1) {
      currentH1 = heading;
      currentH2 = null;
    } else if (heading.level === 2) {
      currentH2 = heading;
    }

    const h1 = currentH1 ?? heading;
    const sectionId = slugify(h1.title);
    const sectionTitle = h1.title;
    const anchor = heading.explicitAnchor ?? slugify(heading.title);

    let subsectionTitle: string | undefined;
    let path = sectionTitle;
    let id = sectionId;
    if (heading.level === 2) {
      subsectionTitle = heading.title;
      path = `${sectionTitle} > ${heading.title}`;
      id = `${sectionId}:${normalizeKey(anchor)}`;
    } else if (heading.level === 3) {
      subsectionTitle = currentH2?.title;
      path = currentH2
        ? `${sectionTitle} > ${currentH2.title} > ${heading.title}`
        : `${sectionTitle} > ${heading.title}`;
      id = `${sectionId}:${normalizeKey(anchor)}`;
    }

    chunks.push({
      id,
      anchor,
      sectionId,
      sectionTitle,
      subsectionTitle,
      title: heading.title,
      level: heading.level,
      path,
      content,
      lineStart: heading.line,
      lineEnd,
    });
  });

  return chunks;
})();

export const DESIGN_CHUNKS: DesignChunk[] = (() => {
  const lines = DESIGN_NOTES.split('\n');
  const headings = extractHeadings(DESIGN_NOTES);
  return headings.map((heading, index) => {
    const next = headings[index + 1];
    const lineEnd = next ? next.line - 1 : lines.length;
    const parent = [...headings.slice(0, index)]
      .reverse()
      .find((h) => h.level < heading.level);
    return {
      id: `design:${normalizeKey(heading.title)}`,
      title: heading.title,
      path: parent ? `${parent.title} > ${heading.title}` : heading.title,
      content: lines.slice(heading.line - 1, lineEnd).join('\n').trim(),
      lineStart: heading.line,
      lineEnd,
    };
  });
})();

export function resolveSection(identifier: string): ManualSection | undefined {
  const key = normalizeKey(identifier);
  return MANUAL_SECTIONS.find(
    (section) =>
      normalizeKey(section.id) === key ||
      normalizeKey(section.anchor) === key ||
      normalizeKey(section.title) === key
  );
}

export function findSectionByChunk(identifier: string): ManualSection | undefined {
  const chunk = resolveChunk(identifier);
  return chunk ? MANUAL_SECTIONS.find((s) => s.id === chunk.sectionId) : undefined;
}

export function resolveChunk(
  identifier: string,
  sectionId?: string
): ManualChunk | undefined {
  const key = normalizeKey(identifier);
  const candidates = sectionId
    ? MANUAL_CHUNKS.filter((chunk) => chunk.sectionId === sectionId)
    : MANUAL_CHUNKS;
  const exact = candidates.find(
    (chunk) =>
      normalizeKey(chunk.anchor) === key ||
      normalizeKey(chunk.title) === key ||
      normalizeKey(chunk.title.replace(/^\d+\.\s*/, '')) === key ||
      normalizeKey(chunk.id) === key
  );
  if (exact) return exact;
  if (key.length < 3) return undefined;
  return candidates.find((chunk) =>
    normalizeKey(chunk.title.replace(/^\d+\.\s*/, '')).includes(key)
  );
}

export function findSubsection(
  section: ManualSection,
  subsection: string
): ManualSubsection | undefined {
  const key = normalizeKey(subsection);
  return section.subsections.find(
    (sub) =>
      normalizeKey(sub.id) === key ||
      normalizeKey(sub.anchor) === key ||
      normalizeKey(sub.title) === key
  );
}

export function resolveChunkInSection(
  section: ManualSection,
  identifier: string
): ManualChunk | undefined {
  return resolveChunk(identifier, section.id);
}

export function sectionSummary(section: ManualSection) {
  return {
    id: section.id,
    titulo: section.title,
    ancora: section.anchor,
    linhas: [section.lineStart, section.lineEnd] as [number, number],
    subsecoes: section.subsections.map((sub) => ({
      id: sub.id,
      titulo: sub.title,
      ancora: sub.anchor,
    })),
  };
}

export interface BestiaryMonster {
  id: string;
  nome: string;
  nivel: number;
  tipo: string;
  xp: number | null;
  xpLabel: string;
  pv: number | null;
  corpo: number | null;
  mente: number | null;
  espirito: number | null;
  def: number | null;
  mag: number | null;
  res: number | null;
  atk: string;
  descricao: string;
  especial: string;
  loot: string;
  extras: string[];
  linhas: [number, number];
  ancora: string;
  raw: string;
}

function firstNumber(value: string): number | null {
  const match = /\d+/.exec(value);
  return match ? Number(match[0]) : null;
}

function parseAttributeBlock(value: string) {
  const corpo = /Corpo:\s*(\d+)/i.exec(value);
  const mente = /Mente:\s*(\d+)/i.exec(value);
  const espirito = /Espírito:\s*(\d+)/i.exec(value);
  const def = /Def:\s*Fís:\s*(\d+)/i.exec(value);
  const mag = /Mág:\s*(\d+)/i.exec(value);
  const res = /Res:\s*(\d+)/i.exec(value);
  const atk = /Atk:\s*(.+)$/i.exec(value);
  return {
    corpo: corpo ? Number(corpo[1]) : null,
    mente: mente ? Number(mente[1]) : null,
    espirito: espirito ? Number(espirito[1]) : null,
    def: def ? Number(def[1]) : null,
    mag: mag ? Number(mag[1]) : null,
    res: res ? Number(res[1]) : null,
    atk: atk ? atk[1].trim() : '',
  };
}

export const BESTIARY: BestiaryMonster[] = (() => {
  const bestiaryStart = manualLines.findIndex((line) =>
    /^#\s+\*\*Bestiário\*\*/i.test(line)
  );
  if (bestiaryStart < 0) return [];
  let bestiaryEnd = manualLines.length;
  for (let i = bestiaryStart + 1; i < manualLines.length; i += 1) {
    if (/^#\s+/.test(manualLines[i])) {
      bestiaryEnd = i;
      break;
    }
  }

  const monsters: BestiaryMonster[] = [];
  let currentGroupLevel: number | null = null;
  let currentGroupXpLabel = '';

  let i = bestiaryStart + 1;
  while (i < bestiaryEnd) {
    const line = manualLines[i];
    const groupMatch = /^##\s+\*\*Nível\s+(\d+)\s*\(XP:\s*([^)]+)\)/i.exec(line);
    if (groupMatch) {
      currentGroupLevel = Number(groupMatch[1]);
      currentGroupXpLabel = `${groupMatch[2].trim()}`;
      i += 1;
      continue;
    }
    if (/^##\s+/.test(line)) {
      currentGroupLevel = null;
      currentGroupXpLabel = '';
      i += 1;
      continue;
    }

    const headingMatch =
      /^###\s+\*\*(.+?)\*\*\s*\*\((.*?)\)\*\s*$/.exec(line);
    if (!headingMatch) {
      i += 1;
      continue;
    }

    const headingText = headingMatch[1].trim();
    const metaText = headingMatch[2].trim();
    let nome = '';
    let nivel: number | null = null;

    const numbered = /^(\d+)\.\s+(.+)$/.exec(headingText);
    if (numbered) {
      nome = numbered[2].trim();
      nivel = currentGroupLevel;
    } else {
      const namedLevel = /^(.+?)\s+—\s+Nível\s+(\d+)$/i.exec(headingText);
      if (namedLevel) {
        nome = namedLevel[1].trim();
        nivel = Number(namedLevel[2]);
      }
    }

    if (!nome || nivel === null) {
      i += 1;
      continue;
    }

    const metaParts = metaText
      .split('•')
      .map((part) => part.trim())
      .filter(Boolean);
    const tipo = metaParts[0] ?? '';
    let xpLabel = currentGroupXpLabel;
    const metaXp = metaParts.find((part) => /^XP:/i.test(part));
    if (metaXp) xpLabel = metaXp.replace(/^XP:\s*/i, '').trim();

    const bodyLines: string[] = [];
    let j = i + 1;
    while (j < bestiaryEnd && !/^#{1,3}\s+/.test(manualLines[j])) {
      bodyLines.push(manualLines[j]);
      j += 1;
    }

    const descriptionLines: string[] = [];
    let pv: number | null = null;
    let corpo: number | null = null;
    let mente: number | null = null;
    let espirito: number | null = null;
    let def: number | null = null;
    let mag: number | null = null;
    let res: number | null = null;
    let atk = '';
    let especial = '';
    let loot = '';
    const extras: string[] = [];
    let seenBullet = false;

    for (const bodyLine of bodyLines) {
      const bulletMatch = /^\*\s+\*\*(.+?)\*\*\s*:?\s*(.*)$/.exec(bodyLine);
      if (!bulletMatch) {
        if (!seenBullet && bodyLine.trim()) {
          descriptionLines.push(bodyLine.trim());
        }
        continue;
      }
      seenBullet = true;
      const rawLabel = bulletMatch[1].trim().replace(/:$/, '');
      const value = bulletMatch[2].trim();
      if (/^PV$/i.test(rawLabel)) {
        pv = firstNumber(value);
      } else if (/^Atributos/i.test(rawLabel)) {
        const parsed = parseAttributeBlock(value);
        corpo = parsed.corpo;
        mente = parsed.mente;
        espirito = parsed.espirito;
        def = parsed.def;
        mag = parsed.mag;
        res = parsed.res;
        atk = parsed.atk;
      } else if (/^Especial$/i.test(rawLabel)) {
        especial = value;
      } else if (/^Loot$/i.test(rawLabel)) {
        loot = value;
      } else {
        extras.push(`${rawLabel}: ${value}`);
      }
    }

    const descricao = descriptionLines.join('\n').trim();
    if (!xpLabel) {
      const xpMatch = /XP:\s*([^)*]+)/i.exec(`${metaText}\n${descricao}`);
      if (xpMatch) xpLabel = xpMatch[1].trim();
    }
    const xp = firstNumber(xpLabel || metaText || '');

    const stillLines = bodyLines.length;
    monsters.push({
      id: normalizeKey(nome),
      nome,
      nivel,
      tipo,
      xp,
      xpLabel: xpLabel ? `XP: ${xpLabel}` : '',
      pv,
      corpo,
      mente,
      espirito,
      def,
      mag,
      res,
      atk,
      descricao,
      especial,
      loot,
      extras,
      linhas: [i + 1, i + 1 + stillLines],
      ancora: 'bestiário',
      raw: manualLines.slice(i, j).join('\n'),
    });

    i = j;
  }

  return monsters;
})();

export interface BestiaryLore {
  id: string;
  nome: string;
  referencia: string;
  contexto: string;
  adaptacao: string;
  cuidados: string;
}

/**
 * Curiosidades culturais do Bestiário. Fonte única: seção 4 de docs/DESIGN.md.
 * O bestiário do manual é in-world; estas notas só saem do MCP sob pedido.
 */
export const BESTIARY_LORE: Record<string, BestiaryLore> = (() => {
  const lines = DESIGN_NOTES.split('\n');
  const start = lines.findIndex((line) =>
    /^##\s+4\.\s+Referências culturais e cuidados do bestiário/i.test(line)
  );
  if (start < 0) return {};
  const lore: Record<string, BestiaryLore> = {};
  let inTable = false;
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^##\s+/.test(line)) break;
    if (!line.trim().startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length < 4) continue;
    if (cells.every((cell) => /^:?-{2,}:?$/.test(cell.replace(/\s/g, '')))) {
      continue;
    }
    if (cells[0].toLowerCase() === 'criatura') {
      inTable = true;
      continue;
    }
    if (!inTable) continue;
    const [nome, referencia, contexto, adaptacao, cuidados = ''] = cells;
    if (!nome) continue;
    const id = normalizeKey(nome);
    lore[id] = {
      id,
      nome,
      referencia,
      contexto,
      adaptacao,
      cuidados,
    };
  }
  return lore;
})();

export function formatMonsterBlock(monster: BestiaryMonster): string {
  const attrs = [
    monster.corpo !== null ? `Corpo: ${monster.corpo}` : null,
    monster.mente !== null ? `Mente: ${monster.mente}` : null,
    monster.espirito !== null ? `Espírito: ${monster.espirito}` : null,
    monster.def !== null ? `Def: Fís: ${monster.def}` : null,
    monster.mag !== null ? `Mág: ${monster.mag}` : null,
    monster.res !== null ? `Res: ${monster.res}` : null,
    monster.atk ? `Atk: ${monster.atk}` : null,
  ]
    .filter(Boolean)
    .join(' | ');

  return [
    `### ${monster.nome} — Nível ${monster.nivel} *(${monster.tipo})*`,
    monster.descricao,
    monster.pv !== null ? `- **PV:** ${monster.pv}` : null,
    attrs ? `- **Atributos:** ${attrs}` : null,
    monster.especial ? `- **Especial:** ${monster.especial}` : null,
    monster.loot ? `- **Loot:** ${monster.loot}` : null,
    ...monster.extras.map((extra) => `- ${extra}`),
  ]
    .filter(Boolean)
    .join('\n');
}
