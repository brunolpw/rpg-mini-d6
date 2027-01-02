import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { SHIELDS_AND_FOCI, WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
const classes = parseClassPowers(manual);
const clerigo = classes.clerigo ?? [];
const paladino = classes.paladino ?? [];
const findClerigo = (name: string) =>
  clerigo.find((power) => power.name === name);
const findPaladino = (name: string) =>
  paladino.find((power) => power.name === name);

describe('Clérigo v3.8 — poderes', () => {
  it('Chama Sagrada passa a custar 3 PP e Escudo da Fé vira Bênção da Guarda', () => {
    expect(findClerigo('Chama Sagrada')).toMatchObject({
      type: 'Ativa',
      pp: '3',
    });
    expect(findClerigo('Chama Sagrada')?.level3).toContain('2Mm + 2');
    expect(findClerigo('Escudo da Fé')).toBeUndefined();
    expect(findClerigo('Bênção da Guarda')).toMatchObject({
      type: 'Ativa',
      pp: '3',
    });
  });

  it('Anjo da Guarda, Arma Espiritual, Paz e Espíritos Guardiões estão fechados', () => {
    const anjo = findClerigo('Anjo da Guarda')!;
    expect(anjo.effect).toContain('Reação');
    expect(anjo.effect).toContain('1×/combate');
    expect(anjo.level1).toContain('Espírito + 1d6');
    expect(anjo.level3).toContain('anula o dano');

    const arma = findClerigo('Arma Espiritual')!;
    expect(arma.effect).toContain('não soma Espírito');
    expect(arma.level1).toContain('2Mm + 1');
    expect(arma.level3).toContain('6Mm - 1');

    const paz = findClerigo('Paz')!;
    expect(paz.effect).toContain('poder hostil');
    expect(paz.level2).toContain('não quebra');
    expect(paz.level3).toContain('+2');

    const guardioes = findClerigo('Espíritos Guardiões')!;
    expect(guardioes.effect).toContain('Concentração, 3 turnos');
    expect(guardioes.level1).toContain('2Mm - 1');
  });

  it('Onda de Trovão, Luz Sagrada, Martelo da Fé e Coluna de Chamas definem área/teste', () => {
    const onda = findClerigo('Onda de Trovão')!;
    expect(onda.level1).toContain('Cone pequeno (2m)');
    expect(onda.level1).toContain('empurra 2m');

    const luz = findClerigo('Luz Sagrada')!;
    expect(luz.effect).toContain('meta 13 + Espírito');
    expect(luz.effect).toContain('Cegos por 1 turno');

    const martelo = findClerigo('Martelo da Fé')!;
    expect(martelo.effect).toContain('radiante ou concussão');

    const coluna = findClerigo('Coluna de Chamas')!;
    expect(coluna.level3).toContain('Em Chamas');
    expect(coluna.level3).toContain('Fogo natural');
  });

  it('não usa horas nem minutos nas durações do Clérigo', () => {
    for (const power of clerigo) {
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

  it('Destruidor de Mortos-Vivos usa Corruptores (Fiends)', () => {
    expect(findClerigo('Destruidor de Mortos-Vivos')?.effect).toContain(
      'Corruptores (Fiends)'
    );
  });
});

describe('Paladino v3.8 — poderes', () => {
  it('Lança de Luz passa a custar 2 PP e Escudo da Fé continua com o Paladino', () => {
    expect(findPaladino('Lança de Luz')).toMatchObject({
      type: 'Ativa',
      pp: '2',
    });
    expect(findPaladino('Lança de Luz')?.effect).toContain('12m');
    expect(findPaladino('Escudo da Fé')).toMatchObject({
      type: 'Ativa',
      pp: '3',
    });
  });

  it('Aura de Fé, Voto de Justiça e Sacrifício estão claros', () => {
    const aura = findPaladino('Aura de Fé')!;
    expect(aura.effect).not.toContain('resistência a feitiços');
    expect(aura.effect).toContain('Defesa Mágica');

    const voto = findPaladino('Voto de Justiça')!;
    expect(voto.effect).toContain('Corruptores (Fiends)');
    expect(voto.level3).toContain('+3 no Ataque');

    const sacrificio = findPaladino('Sacrifício')!;
    expect(sacrificio.effect).toContain('Reação, 1×/rodada');
    expect(sacrificio.level3).toContain('Espírito');
  });

  it('Desafiar, Expulsar o Profano, Destruição Divina e Círculo de Poder estão fechados', () => {
    const desafiar = findPaladino('Desafiar')!;
    expect(desafiar.effect).toContain('meta 12 + Espírito');
    expect(desafiar.effect).toContain('9m');

    const expulsar = findPaladino('Expulsar o Profano')!;
    expect(expulsar.effect).toContain('meta 13 + Espírito');
    expect(expulsar.level1).toContain('1 turno');
    expect(expulsar.level3).toContain('falharem por 5 ou mais');

    const divina = findPaladino('Destruição Divina')!;
    expect(divina.effect).toContain('não soma Espírito');

    const circulo = findPaladino('Círculo de Poder')!;
    expect(circulo.effect).toContain('Concentração');
    expect(circulo.effect).toContain('+2 de Defesa Mágica');
    expect(circulo.level3).toContain('-2');
  });

  it('Zelo, Determinação e Reviver estão claros e sem horas/minutos', () => {
    const zelo = findPaladino('Zelo')!;
    expect(zelo.effect).toContain('sem gastar Ação');
    expect(zelo.level3).toContain('2×/combate');

    const determinacao = findPaladino('Determinação')!;
    expect(determinacao.effect).toContain('aliados');

    const reviver = findPaladino('Reviver')!;
    expect(reviver.effect).toContain('1×/combate');

    for (const power of paladino) {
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

  it('README descreve o Clérigo como suporte resistente', () => {
    expect(readme).toContain('Suporte resistente focado em curas');
    expect(readme).not.toContain('Clérigo** | Sacerdote de linha de frente');
  });
});

describe('Itens sagrados v3.8', () => {
  const expected: Array<[string, number, 'arma' | 'foco' | 'escudo' | 'consumivel']> = [
    ['Água Benta (frasco)', 25, 'consumivel'],
    ['Símbolo Sagrado de Prata', 60, 'foco'],
    ['Escudo do Cruzado', 130, 'escudo'],
    ['Relicário do Amparo', 155, 'foco'],
    ['Maça do Alvorecer', 285, 'arma'],
    ['Martelo da Aurora', 455, 'arma'],
    ['Maça de Dysenai', 1950, 'arma'],
    ['Símbolo de Dysenai', 1950, 'foco'],
  ];

  it('estão no catálogo oficial com preço e categoria corretos', () => {
    for (const [name, price, category] of expected) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item, `item ausente: ${name}`).toBeDefined();
      expect(item?.price).toBe(price);
      expect(item?.category).toBe(category);
    }
  });

  it('itens Dysenai são mágicos e lendários (1.950 PO)', () => {
    for (const name of ['Maça de Dysenai', 'Símbolo de Dysenai']) {
      const item = OFFICIAL_ITEMS.find((entry) => entry.name === name);
      expect(item?.isMagic).toBe(true);
      expect(item?.price).toBe(1950);
    }
  });

  it('não há ids duplicados no catálogo oficial', () => {
    const ids = OFFICIAL_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('presets incluem as armas, escudo e focos novos', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Maça do Alvorecer'))
        ?.twoHanded
    ).toBe(false);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Martelo da Aurora'))
        ?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Maça de Dysenai'))
        ?.twoHanded
    ).toBe(false);
    expect(
      SHIELDS_AND_FOCI.find((shield) =>
        shield.label.startsWith('Escudo do Cruzado')
      )?.defBonus
    ).toBe(2);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Símbolo Sagrado de Prata')
      )
    ).toBe(true);
    expect(
      SHIELDS_AND_FOCI.some((focus) =>
        focus.label.startsWith('Símbolo de Dysenai')
      )
    ).toBe(true);
  });

  it('armas sagradas novas aparecem no manual em ordem de preço', () => {
    const positions = [
      'Maça do Alvorecer',
      'Martelo da Aurora',
      'Maça de Dysenai',
    ].map((name) => manual.indexOf(`| Arma | ${name} |`));
    expect(positions.every((position) => position > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});
