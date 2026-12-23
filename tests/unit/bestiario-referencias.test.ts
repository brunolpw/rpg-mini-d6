import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BESTIARY, BESTIARY_LORE, formatMonsterBlock } from '../../functions/_lib/mcp/manual';
import { listMonsters, searchMonsters } from '../../functions/_lib/mcp/queries';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const start = manual.indexOf('# **Bestiário**');
const end = manual.indexOf('# **Itens e Equipamentos**');
const bestiary = manual.slice(start, end);

// Remove apenas os títulos das criaturas: nomes próprios podem ser mantidos.
const bestiaryText = bestiary
  .split('\n')
  .filter((line) => !line.startsWith('### '))
  .join('\n');

const REAL_WORLD_TERMS = [
  'folclore',
  'mitologia',
  'pernambuco',
  'alagoas',
  'bahia',
  'maranhao',
  'goias',
  'minas gerais',
  'sao paulo',
  'parana',
  'santa catarina',
  'ceara',
  'piaui',
  'amazonia',
  'amazonico',
  'nordeste',
  'nordestino',
  'guarani',
  'tupi',
  'tukano',
  'banto',
  'afro-brasileiro',
  'indigena',
  'fernando de noronha',
  'sao francisco',
  'tapajos',
  'paranagua',
  'brasil',
  'brasileiro',
  'centro-oeste',
  'sudeste',
  'sertao',
  'banzeiro',
  'cacimba',
  'igapo',
  'tropeiro',
  'engenho',
];

const FOLKLORE_MONSTERS = [
  'Perna Cabeluda',
  'Mão-de-Cabelo',
  'Tutu-Marambá',
  'Chibamba',
  'Rasga-Mortalha',
  'Cabra Cabriola',
  'Bradador',
  'Alamoa',
  'Papa-Figo',
  "Caboclo d'Água",
  'Pisadeira',
  'Corpo-Seco',
  'Barba-Ruiva',
  'Pé-de-Garrafa',
  'Gorjala',
  'Cumacanga',
  'Capelobo',
  'Romãozinho',
  'Porca dos Sete Leitões',
  'Matinta Perera',
  'Quibungo',
  'Anhangá',
  'Kurupi',
  'Lobisomem do Sertão',
  'Mãe-do-Ouro',
  'Mapinguari',
  'Ao Ao',
  'Labatut',
  'Jurupari',
  'Teju-Jagua',
  'Boiuna (Cobra-Grande)',
  "Mbói Tu'ĩ",
  'Uakti',
  'Moñái',
  'Tau',
];

describe('Bestiário in-world e referências no DESIGN', () => {
  it('remove referências ao mundo real do Bestiário do manual', () => {
    expect(normalize(bestiaryText)).not.toContain('lendas autenticas do folclore');
    expect(normalize(bestiaryText)).toContain(
      'descricao fisica, o comportamento e o ambiente de cada criatura'
    );
    for (const term of REAL_WORLD_TERMS) {
      expect(normalize(bestiaryText), term).not.toContain(term);
    }
    expect(bestiaryText).not.toMatch(/\bPará\b/);
  });

  it('mantém os nomes, estatísticas e mecânicas das criaturas', () => {
    expect(BESTIARY).toHaveLength(70);
    for (const name of FOLKLORE_MONSTERS) {
      const monster = BESTIARY.find((entry) => entry.nome === name);
      expect(monster, name).toBeDefined();
      expect(monster?.pv).not.toBeNull();
      expect(monster?.atk).toBeTruthy();
      expect(monster?.especial).toBeTruthy();
      expect(monster?.loot).toBeTruthy();
    }
    const porca = BESTIARY.find(
      (entry) => entry.nome === 'Porca dos Sete Leitões'
    )!;
    expect(porca.extras.join(' ')).toContain('Leitões Espectrais');
  });

  it('documenta as 35 referências e os cuidados no DESIGN', () => {
    expect(design).toContain(
      '## 4. Referências culturais e cuidados do bestiário'
    );
    expect(design).toContain('### 4.1 Referências por criatura');
    expect(design).toContain('### 4.2 Diretrizes de cuidado');
    for (const name of FOLKLORE_MONSTERS) {
      expect(design, name).toContain(`| ${name} |`);
    }
    expect(design).toContain('### 4.3 Uso no MCP');
    expect(design).toContain('não representações oficiais, antropológicas ou religiosas');
    expect(design).toContain('retorno padrão do Bestiário');
  });

  it('expõe curiosidade cultural no MCP somente quando pedida', () => {
    expect(Object.keys(BESTIARY_LORE)).toHaveLength(35);
    for (const [id, lore] of Object.entries(BESTIARY_LORE)) {
      expect(BESTIARY.some((monster) => monster.id === id), id).toBe(true);
      expect(lore.referencia).toBeTruthy();
      expect(lore.contexto).toBeTruthy();
      expect(lore.cuidados).toBeTruthy();
    }

    const normal = searchMonsters({ nome: 'Perna Cabeluda' });
    expect(normal.monstros[0]).not.toHaveProperty('curiosidade_origem');
    expect(JSON.stringify(normal)).not.toContain('Pernambuco');

    const curiosity = searchMonsters({
      nome: 'Perna Cabeluda',
      incluir_curiosidade: true,
    });
    const returnEntry = curiosity.monstros[0] as {
      curiosidade_origem?: {
        referencia: string;
        contexto: string;
        adaptacao: string;
        cuidados: string;
      };
    };
    expect(returnEntry.curiosidade_origem?.referencia).toContain('Pernambuco');
    expect(returnEntry.curiosidade_origem?.cuidados).toContain('Evitar caricaturar');

    const withoutLore = searchMonsters({
      nome: 'Rato Gigante',
      incluir_curiosidade: true,
    });
    expect(withoutLore.monstros[0]).not.toHaveProperty('curiosidade_origem');

    const list = listMonsters();
    expect(JSON.stringify(list)).not.toContain('Pernambuco');
    expect(JSON.stringify(list)).not.toContain('folclore');

    const block = formatMonsterBlock(
      BESTIARY.find((entry) => entry.nome === 'Perna Cabeluda')!
    );
    expect(block).not.toContain('Pernambuco');
    expect(block).not.toContain('folclore');
  });
});
