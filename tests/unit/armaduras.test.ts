import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARMORS } from '../../src/data/gameData';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import {
  normalizeCharacter,
  SHEET_VERSION,
} from '../../src/components/sheet/model';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);
const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');

describe('Recalibração das armaduras v4.0', () => {
  it('sincroniza o manual com os novos valores e remove os antigos', () => {
    expect(manual).toContain(
      '| Armadura | Couro Trabalhado | Corpo | Não | \\+1 Defesa Física e \\+1 Resistência Física | 45 |'
    );
    expect(manual).toContain(
      '| Armadura | Placas | Corpo | Não | \\+3 Defesa Física e \\+4 Resistência Física | 260 |'
    );
    expect(manual).toContain(
      '| Armadura | Mithril | Corpo | Sim | \\+4 Defesa Física, \\+3 Resistência Física e \\+2 Res Mágica | 455 |'
    );
    expect(manual).toContain(
      '| Armadura | Capa de Runas | Espírito | Sim | \\+2 Defesa Mágica e \\+1 Resistência Mágica | 105 |'
    );
    expect(manual).toContain(
      '| Armadura | Manto Astral de Dysenai | Espírito | Sim | \\+5 Defesa Mágica, \\+1 Resistência Mágica e regenera 1 PP/turno | 1560 |'
    );
    expect(manual).toContain(
      '| Armadura | Capa de Dysenai | Corpo | Sim | \\+5 Defesa Física, \\+5 Resistência, \\+5 Res Mágica e Luz pequena | 1560 |'
    );
    expect(manual).not.toContain(
      '| Armadura | Placas | Corpo | Não | \\+8 Resistência Física | 260 |'
    );
    expect(manual).not.toContain(
      '| Armadura | Capa de Runas | Espírito | Sim | \\+2 Defesa Mágica | 105 |'
    );
    expect(manual).toContain(
      'Escudos seguem a mesma régua de raridade/preço das armaduras'
    );
  });

  it('diferencia Capa de Runas e alinha a Capa de Dysenai ao preço lendário', () => {
    const capaRunas = OFFICIAL_ITEMS.find((item) => item.name === 'Capa de Runas')!;
    const mantoFloresta = OFFICIAL_ITEMS.find(
      (item) => item.name === 'Manto da Floresta'
    )!;
    expect(capaRunas.effect).toBe('+2 Defesa Mágica e +1 Resistência Mágica');
    expect(mantoFloresta.effect).not.toContain('Resistência Mágica');
    expect(capaRunas.price).toBe(105);
    expect(mantoFloresta.price).toBe(65);

    const capaDysenai = OFFICIAL_ITEMS.find((item) => item.name === 'Capa de Dysenai')!;
    expect(capaDysenai.price).toBe(1560);
    expect(capaDysenai.defBonus).toBe(5);
    expect(capaDysenai.res).toBe(5);
    expect(capaDysenai.attribute).toBe('corpo');
    expect(capaDysenai.magicResBonus).toBe(5);
  });

  it('mantém os presets de armadura completos e com defBonus', () => {
    expect(ARMORS).toHaveLength(27);
    const couro = ARMORS.find((armor) => armor.label.startsWith('Couro Trabalhado'))!;
    expect(couro.res).toBe(1);
    expect(couro.defBonus).toBe(1);
    const runas = ARMORS.find((armor) => armor.label.startsWith('Capa de Runas'))!;
    expect(runas.label).toContain('+1 Res Mágica');
    const astral = ARMORS.find((armor) =>
      armor.label.startsWith('Manto Astral de Dysenai')
    )!;
    expect(astral.label).toContain('+5 Def Mágica');
  });

  it('aceita armorDefBonus em fichas antigas ou novas', () => {
    expect(
      normalizeCharacter({ sheetVersion: SHEET_VERSION, armorDefBonus: 3 })
        .armorDefBonus
    ).toBe(3);
    expect(normalizeCharacter({}).armorDefBonus).toBe(0);
  });

  it('registra as ideias futuras e o teste no DESIGN e no README', () => {
    expect(design).toContain('### 1.25 Teste de recalibração das armaduras');
    expect(design).toContain('Pacote Base 5');
    expect(design).toContain('Remoção da regra explícita do limite de +5');
    expect(design).toContain('Escudos e equipamentos secundários ficam como estão');
    expect(design).toContain('RELATORIO_ARMADURAS_V4.0.md');
    expect(readme).toContain('[manual](docs/mini-d6.md)'); // detalhe de regra no manual, não no README
    expect(readme).not.toContain('**Armaduras:** Não aumentam a Defesa da ficha');
  });
});
