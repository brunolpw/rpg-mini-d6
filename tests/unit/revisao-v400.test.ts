import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { ARMORS } from '../../src/data/gameData';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import {
  normalizeCharacter,
  SHEET_VERSION,
} from '../../src/components/sheet/model';
import { readSheets } from '../../src/utils/sheetStorage';
import { computeSheetDefenses } from '../../src/shared/equipment';
import {
  isTwoHandedWeapon,
  weaponAttackProfile,
} from '../../src/shared/weapons';
import { validateSharePayload } from '../../src/utils/share';
import { summaryFromSheet } from '../../functions/_lib/rooms';
import { generateNpc } from '../../functions/_lib/mcp/characters';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);
const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
const combatStatus = readFileSync(
  new URL(
    '../../src/components/sheet/CombatStatusSection.tsx',
    import.meta.url
  ),
  'utf8'
);
const combatQuickActions = readFileSync(
  new URL(
    '../../src/components/sheet/CombatQuickActions.tsx',
    import.meta.url
  ),
  'utf8'
);
const characterSheetSource = readFileSync(
  new URL('../../src/components/CharacterSheet.tsx', import.meta.url),
  'utf8'
);

const plainManual = manual.replace(/\\/g, '');

function item(name: string) {
  return OFFICIAL_ITEMS.find((entry) => entry.name === name)!;
}

describe('Revisão v4.0 — bônus mágicos estruturados', () => {
  it('remove o aviso falso de limite de +5 da ficha', () => {
    expect(combatStatus).not.toContain('Limite de +5 aplicado');
    expect(combatStatus).not.toContain('externalDefense > 5');
    expect(combatStatus).not.toContain('externalMagicDefense > 5');
    expect(combatStatus).toContain('externalDefense');
    expect(combatStatus).toContain('externalMagicDefense');
  });

  it('popula Defesa e Resistência Mágica estruturadas no catálogo oficial', () => {
    const expected: Record<
      string,
      { magicDefBonus?: number; magicResBonus?: number; defBonus?: number }
    > = {
      'Túnica do Acólito': { magicDefBonus: 1 },
      'Vestes de Linho Consagrado': { magicDefBonus: 1 },
      'Manto da Floresta': { magicDefBonus: 2 },
      'Capa de Runas': { magicDefBonus: 2, magicResBonus: 1 },
      'Manto Arcano': { magicDefBonus: 2, magicResBonus: 1 },
      'Manto de Musgo': { magicDefBonus: 3 },
      'Hábito do Penitente': { magicDefBonus: 3 },
      'Manto do Estudioso': { magicDefBonus: 3 },
      'Vestimenta do Arquimago': { magicDefBonus: 4 },
      'Manto Astral de Dysenai': { magicDefBonus: 5, magicResBonus: 1 },
      Mithril: { magicResBonus: 2 },
      'Capa de Dysenai': { magicResBonus: 5 },
      'Tomo Guardião': { magicDefBonus: 3, defBonus: 0 },
      'Símbolo Sagrado Fortificado': { magicDefBonus: 1, defBonus: 1 },
      'Anel Escudo': { magicDefBonus: 3 },
      'Anel de Proteção Elemental': { magicDefBonus: 1 },
      'Livro Arcano': { magicDefBonus: 2, defBonus: -1 },
    };
    for (const [name, fields] of Object.entries(expected)) {
      const entry = item(name);
      expect(entry, name).toBeTruthy();
      for (const [key, value] of Object.entries(fields)) {
        expect(entry[key as 'magicDefBonus' | 'magicResBonus' | 'defBonus'], name).toBe(value);
      }
    }
    expect(item('Escudo de Batalha').res).toBe(1);
  });

  it('sincroniza os sete efeitos divergentes entre catálogo e manual', () => {
    const expected: Record<string, string> = {
      'Tomo Guardião':
        '+3 Defesa Mágica; pode gastar 1 PP como Reação para absorver 1d6 de dano mágico',
      'Escudo Espelhado':
        '+3 Defesa Física; Vantagem em testes de resistência contra magias em linha/cone',
      'Escudo De Vidro':
        '+4 Defesa Física; Reduz em -2 todo dano elemental sofrido (Fogo, Gelo, Raio ou Ácido)',
      'Escudo De Mithril':
        '+4 Defesa Física; Reduz pela metade o dano sofrido de magias em área',
      'Proteção de Dysenai':
        '+5 Defesa Física; Não ocupa mão; Ignora o primeiro dano mágico ou elemental sofrido no combate',
      'Capa de Duelo':
        '+1 Defesa Física; pode ser usada para desviar projéteis leves',
      'Manto de Sombras de Dysenai':
        '+5 Defesa Física, +1 Resistência e Invisibilidade por 1 turno (1x por combate)',
    };
    for (const [name, effect] of Object.entries(expected)) {
      expect(item(name).effect, name).toBe(effect);
      expect(plainManual, name).toContain(effect);
    }
  });

  it('mantém a Capa de Dysenai como armadura pura de Corpo', () => {
    expect(item('Capa de Dysenai').attribute).toBe('corpo');
    expect(item('Manto de Sombras de Dysenai').attribute).toBe('mente');
    expect(item('Manto Astral de Dysenai').attribute).toBe('espirito');
    const preset = ARMORS.find((armor) =>
      armor.label.startsWith('Capa de Dysenai')
    )!;
    expect(preset.attribute).toBe('corpo');
    expect(manual).toContain(
      '| Armadura | Capa de Dysenai | Corpo | Sim | \\+5 Defesa Física, \\+5 Resistência, \\+5 Res Mágica e Luz pequena | 1560 |'
    );
    expect(manual).not.toContain('| Armadura | Capa de Dysenai | Corpo Espírito |');
  });

  it('hidrata bônus automáticos em fichas antigas e preserva o -1 do Livro Arcano', () => {
    const manto = normalizeCharacter({ armorDesc: 'Manto Arcano' });
    expect(manto.armorMagicDefBonus).toBe(2);
    expect(manto.armorMagicResBonus).toBe(1);

    const tomo = normalizeCharacter({ shieldDesc: 'Tomo Guardião' });
    expect(tomo.shieldMagicDefBonus).toBe(3);

    const livro = normalizeCharacter({ shieldDesc: 'Livro Arcano' });
    expect(livro.shieldBonus).toBe(-1);
    expect(livro.shieldMagicDefBonus).toBe(2);

    const itemLegado = normalizeCharacter({
      backpackItems: [
        {
          id: 'item-1',
          name: 'Manto Arcano',
          category: 'armadura',
          qty: 1,
        },
      ],
    }).backpackItems![0];
    expect(itemLegado.magicDefBonus).toBe(2);
    expect(itemLegado.magicResBonus).toBe(1);

    const explicito = normalizeCharacter({
      sheetVersion: SHEET_VERSION,
      armorDesc: 'Manto Arcano',
      armorMagicDefBonus: 0,
    });
    expect(explicito.armorMagicDefBonus).toBe(0);
  });

  it('calcula defesas com atributo de classe, armadura de Corpo e bônus mágicos automáticos', () => {
    const ladino = computeSheetDefenses({
      classId: 'ladino',
      corpo: 5,
      mente: 10,
      espirito: 4,
      armorDesc: 'Colete de Couro Leve',
      shieldDesc: 'Tomo Guardião',
      magicDefenseBonus: 1,
    });
    expect(ladino.attribute).toBe('mente');
    expect(ladino.defense).toBe(10 + 10 + 1);
    expect(ladino.magicDefense).toBe(10 + 4 + 3 + 1);

    const ladinoComArmaduraCorpo = computeSheetDefenses({
      classId: 'ladino',
      corpo: 5,
      mente: 10,
      espirito: 4,
      armorDesc: 'Couro Trabalhado',
      armorMagicDefBonus: 0,
    });
    expect(ladinoComArmaduraCorpo.attribute).toBe('corpo');
    expect(ladinoComArmaduraCorpo.defense).toBe(10 + 5 + 1);

    const mage = computeSheetDefenses({
      classId: 'mago',
      corpo: 4,
      mente: 5,
      espirito: 9,
      armorDesc: 'Manto Arcano',
      shieldDesc: 'Tomo Guardião',
      magicDefenseBonus: 1,
    });
    expect(mage.attribute).toBe('corpo');
    expect(mage.defense).toBe(10 + 4);
    expect(mage.magicDefense).toBe(10 + 9 + 2 + 3 + 1);
  });

  it('sincroniza resumo de salas com Mente e bônus automáticos', () => {
    const summary = summaryFromSheet({
      sheetVersion: SHEET_VERSION,
      raceId: 'humano',
      classId: 'ladino',
      level: 3,
      corpo: 5,
      mente: 10,
      espirito: 4,
      armorDesc: 'Colete de Couro Leve',
      shieldDesc: 'Tomo Guardião',
      magicDefenseBonus: 1,
      pvCurrent: 12,
      pvMax: 18,
      ppCurrent: 4,
      ppMax: 6,
      initiativeBonus: 2,
    });
    expect(summary.defense).toBe(10 + 10 + 1);
    expect(summary.magicDefense).toBe(10 + 4 + 3 + 1);

    const bloqueado = summaryFromSheet({
      sheetVersion: SHEET_VERSION,
      classId: 'ladino',
      corpo: 5,
      mente: 10,
      armorDesc: 'Couro Simples',
    });
    expect(bloqueado.defense).toBe(10 + 5 + 1);
  });

  it('preserva bônus automáticos e shieldBonus negativo no compartilhamento', () => {
    const result = validateSharePayload({
      v: 1,
      kind: 'sheet',
      data: {
        sheetVersion: SHEET_VERSION,
        name: 'Aria',
        powers: [],
        corpo: 5,
        mente: 10,
        espirito: 4,
        shieldBonus: -1,
        shieldResBonus: 1,
        armorMagicDefBonus: 2,
        armorMagicResBonus: 1,
        shieldMagicDefBonus: 3,
        shieldMagicResBonus: 4,
        magicDefenseBonus: 1,
      },
    });
    expect(result.kind).toBe('sheet');
    if (result.kind !== 'sheet') return;
    expect(result.data.shieldBonus).toBe(-1);
    expect(result.data.shieldResBonus).toBe(1);
    expect(result.data.armorMagicDefBonus).toBe(2);
    expect(result.data.armorMagicResBonus).toBe(1);
    expect(result.data.shieldMagicDefBonus).toBe(3);
    expect(result.data.shieldMagicResBonus).toBe(4);
    expect(result.data.magicDefenseBonus).toBe(1);
  });
});

describe('Revisão v4.0 — armas nas ações rápidas', () => {
  it('usa o atributo da arma equipada em vez de sempre Corpo', () => {
    const totals = { corpo: 5, mente: 11, espirito: 8 };
    const rapieira = weaponAttackProfile(
      'Rapieira',
      [{ name: 'Rapieira', category: 'arma', attribute: 'mente' }],
      totals
    );
    expect(rapieira.attribute).toBe('mente');
    expect(rapieira.total).toBe(11);
    expect(rapieira.label).toBe('Mente');

    const bordao = weaponAttackProfile('Bordão de Peregrino', [], totals);
    expect(bordao.attribute).toBe('espirito');
    expect(bordao.total).toBe(8);
    expect(bordao.label).toBe('Espírito');

    const adagaMente = weaponAttackProfile('Adaga', [], {
      corpo: 5,
      mente: 9,
      espirito: 2,
    });
    expect(adagaMente.attribute).toBe('mente');
    expect(adagaMente.total).toBe(9);

    const adagaCorpo = weaponAttackProfile('Adaga', [], {
      corpo: 9,
      mente: 5,
      espirito: 2,
    });
    expect(adagaCorpo.attribute).toBe('corpo');
    expect(adagaCorpo.total).toBe(9);
  });

  it('detecta armas de duas mãos por mochila, catálogo e preset legado', () => {
    expect(
      isTwoHandedWeapon('Arco Longo (2Mm + 1) [2 Mãos]', [])
    ).toBe(true);
    expect(
      isTwoHandedWeapon('Cajado Florido', [
        { name: 'Cajado Florido', category: 'arma', twoHanded: true },
      ])
    ).toBe(true);
    expect(
      isTwoHandedWeapon('Arma Curta', [
        { name: 'Arma Curta', category: 'arma', twoHanded: false },
      ])
    ).toBe(false);
    expect(isTwoHandedWeapon('Espada Curta', [])).toBe(false);

    expect(combatQuickActions).toContain('weaponAttackProfile');
    expect(combatQuickActions).not.toContain(
      'Atacou com ${weaponLabel} (3d6 + Corpo ${totalCorpo}).'
    );
    expect(characterSheetSource).toContain('isTwoHandedWeapon');
    expect(characterSheetSource).not.toContain('WEAPONS.some');
  });
});

describe('Revisão v4.0 — MCP e documentação', () => {
  it('soma automaticamente bônus mágicos dos equipamentos no gerar_npc', () => {
    const npc = generateNpc({
      nome: 'Aria',
      raca: 'Humano',
      classe: 'Mago',
      equipamento: ['Manto Arcano', 'Tomo Guardião'],
    });
    expect(npc.detalhes.bonus_defesa_magica_armadura).toBe(2);
    expect(npc.detalhes.bonus_defesa_magica_escudo_foco).toBe(3);
    expect(npc.detalhes.bonus_externo_defesa_magica).toBe(5);
    expect(npc.detalhes.defesa_magica).toBe(
      10 + npc.personagem.atributos.espirito + 5
    );
    expect(npc.detalhes.resistencia_magica_armadura).toBe(1);
    expect(npc.detalhes.bonus_externo_resistencia_magica).toBe(1);
    expect(npc.detalhes.resistencia_magica).toBe(
      1 + Math.floor(npc.personagem.atributos.espirito / 4)
    );
  });

  it('respeita o -1 de Defesa Física do Livro Arcano e a Resistência do escudo no MCP', () => {
    const livro = generateNpc({
      nome: 'Bram',
      raca: 'Humano',
      classe: 'Guerreiro',
      equipamento: ['Couro Simples', 'Livro Arcano'],
    });
    expect(livro.detalhes.bonus_externo_defesa).toBe(0);
    expect(livro.detalhes.defesa_fisica).toBe(
      10 + livro.personagem.atributos.corpo
    );
    expect(livro.detalhes.bonus_externo_defesa_magica).toBe(2);
    expect(livro.detalhes.defesa_magica).toBe(
      10 + livro.personagem.atributos.espirito + 2
    );

    const batalha = generateNpc({
      nome: 'Bram',
      raca: 'Humano',
      classe: 'Guerreiro',
      equipamento: ['Mithril', 'Escudo de Batalha'],
    });
    expect(batalha.detalhes.bonus_externo_defesa).toBe(7);
    expect(batalha.detalhes.resistencia_fisica_armadura).toBe(3);
    expect(batalha.detalhes.resistencia_fisica_escudo_foco).toBe(1);
    expect(batalha.detalhes.resistencia_fisica).toBe(
      4 + Math.floor(batalha.personagem.atributos.corpo / 4)
    );
    expect(batalha.detalhes.resistencia_magica_armadura).toBe(2);
  });

  it('documenta bônus automáticos, extras manuais e cabeçalho da ficha', () => {
    expect(manual).toContain(
      'Defesa Mágica (10 + Espírito + externos)'
    );
    expect(manual).toContain('Bônus estruturados na ficha');
    expect(manual).toContain('Migração de fichas antigas');
    expect(manual).toContain('migra os dados para as regras atuais');
    expect(manual).not.toContain('Defesa Mágica (10 + Espírito)');
    expect(design).toContain(
      '### 1.30 Correções da revisão de documentação e aplicação (v4.0)'
    );
    expect(design).toContain('Nota histórica');
  });

  it('atualiza o README com raças atuais, crítico e tabela de classes', () => {
    expect(readme).toContain('**Meio-Orc:**');
    expect(readme).toContain('**Anão:** **+1 Corpo**');
    expect(readme).toContain('**Elfo:** Sem bônus de atributo');
    expect(readme).toContain('+1d6 de dano');
    expect(readme).toContain(
      '| **Ladino** | Ataques furtivos, infiltração, truques sujos e esquiva ágil | Mente |'
    );
    expect(readme).not.toContain('resistência a venenos');
    expect(readme).not.toContain('imunidade a sono mágico');
    expect(readme).not.toContain('* **Orc:**');
  });
});

describe('Migração de fichas antigas v4.0 (v1 → v2)', () => {
  it('recalcula equipamentos oficiais antigos e zera bônus manuais legados', () => {
    const migrated = normalizeCharacter({
      name: 'Legado',
      raceId: 'humano',
      humanBonusAttr: 'corpo',
      classId: 'guerreiro',
      level: 1,
      corpo: 7,
      mente: 5,
      espirito: 4,
      pvMax: 99,
      pvCurrent: 50,
      ppMax: 99,
      ppCurrent: 4,
      armorDesc: 'Placas',
      armorRes: 8,
      armorDefBonus: 8,
      shieldDesc: 'Escudo De Mithril',
      shieldBonus: 5,
      defenseBonus: 3,
      magicDefenseBonus: 2,
      magicRes: 4,
      backpackItems: [
        {
          id: 'item-placas',
          name: 'Placas',
          category: 'armadura',
          qty: 1,
          res: 8,
          defBonus: 8,
          price: 100,
        },
        {
          id: 'item-escudo',
          name: 'Escudo De Mithril',
          category: 'escudo',
          qty: 1,
          res: 0,
          defBonus: 5,
          price: 100,
        },
        {
          id: 'item-custom',
          name: 'Armadura da Campanha',
          category: 'armadura',
          qty: 1,
          res: 9,
          defBonus: 9,
          isCustom: true,
          price: 50,
        },
      ],
    });

    expect(migrated.sheetVersion).toBe(SHEET_VERSION);
    expect(migrated.armorRes).toBe(4);
    expect(migrated.armorDefBonus).toBe(3);
    expect(migrated.shieldBonus).toBe(4);
    expect(migrated.defenseBonus).toBe(0);
    expect(migrated.magicDefenseBonus).toBe(0);
    expect(migrated.magicRes).toBe(0);

    const placas = migrated.backpackItems?.find(
      (entry) => entry.id === 'item-placas'
    )!;
    expect(placas.catalogId).toBe('arm-placas');
    expect(placas.res).toBe(4);
    expect(placas.defBonus).toBe(3);
    expect(placas.price).toBe(260);

    const escudo = migrated.backpackItems?.find(
      (entry) => entry.id === 'item-escudo'
    )!;
    expect(escudo.defBonus).toBe(4);
    expect(escudo.catalogId).toBe('escudo-mithril');

    const custom = migrated.backpackItems?.find(
      (entry) => entry.id === 'item-custom'
    )!;
    expect(custom.isCustom).toBe(true);
    expect(custom.res).toBe(9);
    expect(custom.defBonus).toBe(9);

    // PV/PP máximos são limitados à rolagem máxima válida da classe atual.
    expect(migrated.pvMax).toBe(8 + 6 + 1 + 5);
    expect(migrated.ppMax).toBe(4 + 3 + 1 + 5);
    expect(migrated.pvCurrent).toBe(migrated.pvMax);
    expect(migrated.ppCurrent).toBe(4);
  });

  it('atualiza automaticamente bônus mágicos e o atributo da Capa de Dysenai', () => {
    const manto = normalizeCharacter({
      name: 'Maga',
      raceId: 'humano',
      humanBonusAttr: 'corpo',
      classId: 'mago',
      corpo: 4,
      mente: 5,
      espirito: 9,
      armorDesc: 'Manto Arcano (+2 Def Mágica, +1 Res Mágica, +1 Atk Mágico)',
      shieldDesc: 'Tomo Guardião (+3 Def Mágica)',
      magicDefenseBonus: 7,
      magicRes: 3,
    });
    expect(manto.armorDesc).toBe('Manto Arcano');
    expect(manto.shieldDesc).toBe('Tomo Guardião');
    expect(manto.armorMagicDefBonus).toBe(2);
    expect(manto.armorMagicResBonus).toBe(1);
    expect(manto.shieldMagicDefBonus).toBe(3);
    expect(manto.magicDefenseBonus).toBe(0);
    expect(manto.magicRes).toBe(0);
    expect(computeSheetDefenses(manto).magicDefense).toBe(10 + 9 + 2 + 3);

    const livro = normalizeCharacter({
      name: 'Maga',
      classId: 'mago',
      shieldDesc: 'Livro Arcano',
      shieldBonus: 5,
    });
    expect(livro.shieldBonus).toBe(-1);
    expect(livro.shieldMagicDefBonus).toBe(2);

    const capa = normalizeCharacter({
      name: 'Ladina',
      classId: 'ladino',
      corpo: 5,
      mente: 10,
      armorDesc: 'Capa de Dysenai',
      armorDefBonus: 1,
    });
    expect(capa.armorDefBonus).toBe(5);
    expect(capa.armorMagicResBonus).toBe(5);
    expect(computeSheetDefenses(capa).attribute).toBe('corpo');
    expect(computeSheetDefenses(capa).defense).toBe(10 + 5 + 5);
  });

  it('é idempotente e preserva bônus manuais em fichas já migradas', () => {
    const current = normalizeCharacter({
      ...normalizeCharacter({
        name: 'Atual',
        classId: 'mago',
        armorDesc: 'Manto Arcano',
      }),
      magicDefenseBonus: 2,
      magicRes: 1,
      defenseBonus: 1,
    });
    expect(current.sheetVersion).toBe(SHEET_VERSION);
    expect(current.magicDefenseBonus).toBe(2);
    expect(current.magicRes).toBe(1);
    expect(current.defenseBonus).toBe(1);
    expect(current.armorMagicDefBonus).toBe(2);
    expect(normalizeCharacter(current)).toEqual(current);
  });

  it('migra resumo de salas, prévia de share e leitura local', () => {
    const summary = summaryFromSheet({
      classId: 'ladino',
      corpo: 5,
      mente: 10,
      espirito: 4,
      armorDesc: 'Capa de Dysenai',
      armorDefBonus: 1,
      armorRes: 1,
      shieldDesc: 'Escudo de Batalha',
      shieldBonus: 3,
      magicDefenseBonus: 9,
      magicRes: 9,
    });
    expect(summary.defense).toBe(10 + 5 + 5 + 3);
    expect(summary.magicDefense).toBe(10 + 4);

    const shared = validateSharePayload({
      v: 1,
      kind: 'sheet',
      data: {
        name: 'Antiga',
        powers: [],
        classId: 'guerreiro',
        corpo: 7,
        espirito: 4,
        armorDesc: 'Placas',
        armorRes: 8,
        armorDefBonus: 8,
        defenseBonus: 3,
        magicDefenseBonus: 2,
        magicRes: 2,
        backpackItems: [
          {
            id: 'item-placas',
            name: 'Placas',
            category: 'armadura',
            qty: 1,
            res: 8,
            defBonus: 8,
          },
        ],
      },
    });
    expect(shared.kind).toBe('sheet');
    if (shared.kind !== 'sheet') return;
    expect(shared.data.sheetVersion).toBe(SHEET_VERSION);
    expect(shared.data.armorDefBonus).toBe(3);
    expect(shared.data.armorRes).toBe(4);
    expect(shared.data.defenseBonus).toBe(0);
    expect(shared.data.magicDefenseBonus).toBe(0);
    expect(shared.data.backpackItems?.[0].defBonus).toBe(3);
  });

  it('migra fichas antigas ao ler o armazenamento local', () => {
    const storage = new Map<string, string>();
    storage.set(
      'mini-d6-sheets-v1',
      JSON.stringify([
        {
          id: 'legado-local',
          name: 'Local',
          classId: 'guerreiro',
          armorDesc: 'Placas',
          armorDefBonus: 8,
          armorRes: 8,
          defenseBonus: 4,
        },
      ])
    );
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
    try {
      const sheets = readSheets();
      expect(sheets).toHaveLength(1);
      expect(sheets[0].sheetVersion).toBe(SHEET_VERSION);
      expect(sheets[0].armorDefBonus).toBe(3);
      expect(sheets[0].armorRes).toBe(4);
      expect(sheets[0].defenseBonus).toBe(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
