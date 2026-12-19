import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { ARMORS, SHIELDS_AND_FOCI, WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const druida = parseClassPowers(manual).druida ?? [];
const find = (name: string) => druida.find((power) => power.name === name);

describe('Druida v3.8 — poderes', () => {
  it('Forma Selvagem foi redesenhada sem duração fixa e sem dano excedente', () => {
    const forma = find('Forma Selvagem')!;
    expect(forma.effect).toContain('não pode conjurar poderes');
    expect(forma.effect).toContain('PV Temporário chega a 0');
    expect(forma.effect).toContain('decide encerrar');
    expect(forma.effect).toContain('dano excedente não é transferido');
    expect(forma.effect).toContain('turno seguinte');
    expect(forma.effect).toContain('metade do seu nível');
    expect(forma.effect).not.toContain('3 turnos');
    expect(forma.level1).toContain('Forma Ágil');
    expect(forma.level2).toContain('Forma Predador');
    expect(forma.level3).toContain('Forma Robusta');
  });

  it('tabela de formas tem características próprias e nota de PV atualizada', () => {
    expect(manual).toContain('Voo, Escalada ou Furtividade');
    expect(manual).toContain('+2 de Defesa Física contra ataques à distância');
    expect(manual).toContain('Vantagem em Furtividade/rastreamento');
    expect(manual).toContain('+2 em testes de Corpo para empurrar, derrubar ou agarrar');
    expect(manual).toMatch(/dano excedente\s+\*\*não\*\*\s+é transferido ao PV real/);
  });

  it('Pele de Árvore e Bordão Místico estão esclarecidos', () => {
    const pele = find('Pele de Árvore')!;
    expect(pele.effect).toContain('Não pode usar armadura de Corpo ou Mente');
    expect(pele.effect).toContain('armaduras de Espírito são permitidos');
    expect(pele.level1).toContain('10 + Espírito');
    expect(pele.level2).toContain('Resistência Física natural');

    const bordao = find('Bordão Místico')!;
    expect(bordao.effect).toContain('armas mágicas');
    expect(bordao.effect).toContain('madeira');
    expect(bordao.level1).toContain('Espírito no Ataque e Dano');
  });

  it('Líder da Matilha escala por nível e não soma Espírito', () => {
    const lobos = find('Líder da Matilha')!;
    expect(lobos.effect).toContain('Defesa 12 + metade do seu nível');
    expect(lobos.effect).toContain('PV 6 + 2× seu nível');
    expect(lobos.effect).toContain('não soma Espírito');
    expect(lobos.level1).toBe('1 lobo');
    expect(lobos.level2).toBe('2 lobos');
    expect(lobos.level3).toBe('3 lobos');
  });

  it('poderes de dano, cura e controle estão fechados', () => {
    const chicote = find('Chicote de Espinhos')!;
    expect(chicote.effect).toContain('Ataque mágico');
    expect(chicote.effect).toContain('dano perfurante');
    expect(chicote.effect).toContain('meta 13 + Espírito');

    const esquentar = find('Esquentar Metal')!;
    expect(esquentar.effect).toContain('não soma Espírito');
    expect(esquentar.effect).toContain('9m');
    expect(esquentar.level2).toContain('-2 de Resistência Física');

    const enredar = find('Enredar')!;
    expect(enredar.effect).toContain('Concentração, 3 turnos');
    expect(enredar.effect).toContain('meta 13 + Espírito');
    expect(enredar.effect).toContain('terreno difícil');
    expect(enredar.level3).toContain('1d3');

    const muralha = find('Muralha de Vento')!;
    expect(muralha.effect).toContain('Desvantagem');
    expect(muralha.effect).toContain('4m de largura');
    expect(muralha.level3).toContain('empurradas 2m');

    const relampagos = find('Convocar Relâmpagos')!;
    expect(relampagos.effect).toContain('1 PP');
    expect(relampagos.effect).toContain('Concentração, até 3 turnos');
    expect(relampagos.level1).toBe('3d6 elétrico');
  });

  it('não usa horas nem minutos nas durações do Druida', () => {
    for (const power of druida) {
      const text = [
        power.effect,
        power.level1,
        power.level2,
        power.level3,
      ]
        .join(' ')
        .toLowerCase();
      expect(text).not.toMatch(/\b(minuto|minutos|hora|horas)\b/);
    }
  });

  it('kit inicial vira Manto da Floresta + Foice Druídica', () => {
    expect(manual).toContain(
      'Kit inicial sugerido (100 PO): Manto da Floresta (65 PO) + Foice Druídica (25 PO) = 90 PO (restam 10 PO para suprimentos).'
    );
  });
});

describe('Druida v3.8 — itens sem metal', () => {
  const expected: Array<
    [string, number, 'arma' | 'foco' | 'escudo' | 'armadura']
  > = [
    ['Chicote de Videira', 45, 'arma'],
    ['Foice de Pedra', 65, 'arma'],
    ['Escudo de Casca', 95, 'escudo'],
    ['Manto de Musgo', 155, 'armadura'],
    ['Cajado Florido', 285, 'arma'],
    ['Totem Ancestral', 390, 'foco'],
    ['Foice de Dysenai', 1950, 'arma'],
    ['Totem de Dysenai', 1950, 'foco'],
  ];

  it('estão no catálogo oficial com preço e categoria corretos', () => {
    for (const [name, price, category] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe(category);
      expect(manual).toContain(name);
    }
  });

  it('itens Dysenai do Druida são mágicos e lendários (1.950 PO)', () => {
    for (const name of ['Foice de Dysenai', 'Totem de Dysenai']) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item?.isMagic).toBe(true);
      expect(item?.price).toBe(1950);
    }
  });

  it('não há ids duplicados no catálogo oficial', () => {
    const ids = OFFICIAL_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('presets incluem os itens novos', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Cajado Florido'))
        ?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Foice de Dysenai'))
        ?.twoHanded
    ).toBe(false);
    expect(
      ARMORS.some((armor) => armor.label.startsWith('Manto de Musgo'))
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.find((shield) =>
        shield.label.startsWith('Escudo de Casca')
      )?.defBonus
    ).toBe(2);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Totem Ancestral')
      )
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Totem de Dysenai')
      )
    ).toBe(true);
  });
});
