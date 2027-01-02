import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { ARMORS, WEAPONS } from '../../src/data/gameData';
import { parseClassPowers } from '../../src/utils/markdownParser';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const barbaro = parseClassPowers(manual).barbaro ?? [];
const find = (name: string) => barbaro.find((power) => power.name === name);

describe('Bárbaro v3.8 — poderes', () => {
  it('passivas defensivas e ofensivas estão claras', () => {
    const pele = find('Pele Grossa')!;
    expect(pele.effect).toContain('acumula com escudo');
    expect(pele.level1).toBe('+1 na Defesa Física');

    const inabalavel = find('Inabalável')!;
    expect(inabalavel.effect).toContain('Resistência Física natural');
    expect(inabalavel.effect).toContain('Não acumula com Fúria');
    expect(inabalavel.level3).toBe('-3 de dano físico');

    expect(find('Sangue Fervente')?.effect).toContain('metade dos PVs');
    expect(find('Sentido Selvagem')?.level1).toContain('Vantagem em testes de Percepção');
    expect(find('Força Bruta')?.effect).toContain('escudo na outra');
  });

  it('Ataque Imprudente, Crítico Brutal e Fúria estão fechados', () => {
    const imprudente = find('Ataque Imprudente')!;
    expect(imprudente.effect).toContain('Vantagem (4d6)');
    expect(imprudente.effect).toContain('Defesa Física');
    expect(imprudente.effect).toContain('não acumula');
    expect(imprudente.level3).toContain('+2Mm - 1 de dano');

    const critico = find('Crítico Brutal')!;
    expect(critico.level1).toContain('+2Mm - 1');
    expect(critico.level1).toContain('ignora 2 de armadura');
    expect(critico.level2).toContain('+1d6');
    expect(critico.level2).toContain('substitui o +2Mm - 1');
    expect(critico.level2).toContain('Triplo 6 transborda');
    expect(critico.level3).toContain('+2d6');
    expect(critico.level3).toContain('derruba o alvo');

    const furia = find('Fúria')!;
    expect(furia.effect).toContain('Ação Menor');
    expect(furia.effect).toContain('não acumula com Inabalável');
    expect(furia.level1).toContain('2 turnos');
    expect(furia.level2).toContain('3 turnos');
    expect(furia.level3).toContain('combate');
  });

  it('Salto Heroico, Pisotear, Rugido e Golpe Esmagador estão fechados', () => {
    const salto = find('Salto Heroico')!;
    expect(salto.effect).toContain('sem provocar Golpe de Oportunidade');
    expect(salto.level2).toContain('+1 de dano');
    expect(salto.level3).toContain('derruba o alvo');

    const pisotear = find('Pisotear')!;
    expect(pisotear.effect).toContain('meta 12 + seu Corpo');
    expect(pisotear.effect).toContain('fica Caído');
    expect(pisotear.effect).toContain('metade do dano');
    expect(pisotear.level1).toBe('2 + seu Corpo de dano');
    expect(pisotear.level2).toBe('3 + seu Corpo de dano');
    expect(pisotear.level3).toBe('4 + seu Corpo de dano e empurra 2m');

    const rugido = find('Rugido Assustador')!;
    expect(rugido.effect).toContain('meta 13 + Espírito');
    expect(rugido.effect).toContain('Desvantagem');
    expect(rugido.level3).toContain('reduz 2m de deslocamento');

    const esmagador = find('Golpe Esmagador')!;
    expect(esmagador.effect).toContain('causa dano normal');
    expect(esmagador.effect).toContain('não acumula');
    expect(esmagador.effect).toContain('1× por alvo por combate');
    expect(esmagador.level3).toBe('Reduz 4 de Defesa Física');
  });

  it('Cabeçada e Ataque Circular estão fechados e sem horas/minutos', () => {
    const cabecada = find('Cabeçada')!;
    expect(cabecada.effect).toContain('meta 13 + seu Corpo');
    expect(cabecada.effect).toContain('Atordoado por 1 turno');
    expect(cabecada.level3).toContain('2Mm - 1');

    const circular = find('Ataque Circular')!;
    expect(circular.effect).toContain('única rolagem');
    expect(circular.effect).toContain('1,5m');
    expect(circular.level2).toContain('+1 de dano em cada alvo atingido');
    expect(circular.level3).toContain('+2 de dano em cada alvo atingido');

    for (const power of barbaro) {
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
});

describe('Bárbaro v3.8 — armas e armadura', () => {
  const expected: Array<[string, number, 'arma' | 'armadura']> = [
    ['Pele de Fera', 70, 'armadura'],
    ['Machado do Carrasco', 130, 'arma'],
    ['Martelo Quebra-Escudo', 155, 'arma'],
    ['Machado Selvagem', 285, 'arma'],
    ['Machado Sangrento', 455, 'arma'],
    ['Martelo de Dysenai', 1950, 'arma'],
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

  it('Martelo de Dysenai é mágico e lendário (1.950 PO)', () => {
    const martelo = OFFICIAL_ITEMS.find(
      (entry) => entry.name === 'Martelo de Dysenai'
    );
    expect(martelo?.isMagic).toBe(true);
    expect(martelo?.price).toBe(1950);
    expect(martelo?.effect).toContain('3d6 + 2');
    expect(martelo?.effect).toContain('ignora 3 de armadura');
  });

  it('não há ids duplicados no catálogo oficial', () => {
    const ids = OFFICIAL_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('presets incluem armas e armadura novas', () => {
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Machado do Carrasco'))
        ?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) =>
        weapon.label.startsWith('Martelo Quebra-Escudo')
      )?.twoHanded
    ).toBe(true);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Machado Selvagem'))
        ?.twoHanded
    ).toBe(false);
    expect(
      WEAPONS.find((weapon) => weapon.label.startsWith('Martelo de Dysenai'))
        ?.twoHanded
    ).toBe(true);
    expect(
      ARMORS.some((armor) => armor.label.startsWith('Pele de Fera'))
    ).toBe(true);
  });

  it('armas novas aparecem no manual em ordem de preço', () => {
    const positions = [
      'Machado do Carrasco',
      'Martelo Quebra-Escudo',
      'Machado Selvagem',
      'Machado Sangrento',
      'Martelo de Dysenai',
    ].map((name) => manual.indexOf(`| Arma | ${name} |`));
    expect(positions.every((position) => position > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});
