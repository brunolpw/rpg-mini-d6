import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';
import { GLOSSARY } from '../../src/data/glossary';
import { calculatePhysicalDefense } from '../../src/shared/rules';
import { generateNpc } from '../../functions/_lib/mcp/characters';
import { validateItemInput } from '../../functions/_lib/mcp/items';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);
const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');

const shield = (name: string) =>
  OFFICIAL_ITEMS.find((item) => item.category === 'escudo' && item.name === name)!;

describe('Escudos e remoção do teto de +5 — v4.0 rodada 2', () => {
  it('rebalanceia os escudos na régua de +1 a +5 por item', () => {
    const escudos = OFFICIAL_ITEMS.filter((item) => item.category === 'escudo');
    expect(escudos).toHaveLength(15);

    expect(shield('Escudo Madeira').defBonus).toBe(1);
    expect(shield('Escudo Torre').defBonus).toBe(2);
    expect(shield('Escudo Torre').effect).toContain('+2 Defesa Física');
    expect(shield('Escudo de Casca').defBonus).toBe(2);
    expect(shield('Escudo do Cruzado').defBonus).toBe(2);
    expect(shield('Escudo de Batalha').defBonus).toBe(3);
    expect(shield('Escudo de Batalha').effect).toContain('+1 Resistência Física');
    expect(shield('Escudo Espelhado').defBonus).toBe(3);
    expect(shield('Escudo De Vidro').defBonus).toBe(4);
    expect(shield('Escudo De Mithril').defBonus).toBe(4);
    expect(shield('Proteção de Dysenai').defBonus).toBe(5);
    expect(shield('Broquel Leve').defBonus).toBe(1);
    expect(shield('Adaga de Parada (Main-gauche)').defBonus).toBe(1);
    expect(shield('Capa de Duelo').defBonus).toBe(1);
    expect(shield('Broquel Entalhado').defBonus).toBe(1);
    expect(shield('Símbolo Sagrado Fortificado').defBonus).toBe(1);
    expect(shield('Símbolo Sagrado Fortificado').effect).toContain(
      '+1 Defesa Mágica'
    );

    for (const escudo of escudos) {
      expect(escudo.defBonus ?? 0, escudo.name).toBeGreaterThanOrEqual(0);
      expect(escudo.defBonus ?? 0, escudo.name).toBeLessThanOrEqual(5);
    }
  });

  it('mantém o Tomo Guardião como item apenas de Defesa Mágica', () => {
    const tomo = shield('Tomo Guardião');
    expect(tomo.defBonus).toBe(0);
    expect(tomo.effect).toBe(
      '+3 Defesa Mágica; pode gastar 1 PP como Reação para absorver 1d6 de dano mágico'
    );
    expect(tomo.effect).not.toContain('Defesa Física');
    expect(tomo.price).toBe(155);
  });

  it('remove o corte de +5 das regras e do MCP', () => {
    const semCorte = calculatePhysicalDefense('corpo', 10, 5, 12);
    expect(semCorte.external).toBe(12);
    expect(semCorte.total).toBe(32);

    const npc = generateNpc({
      nome: 'Teste Lendário',
      raca: 'Humano',
      classe: 'Guerreiro',
      equipamento: ['Capa de Dysenai', 'Proteção de Dysenai'],
    });
    expect(npc.detalhes.bonus_externo_defesa).toBe(10);
    expect(npc.detalhes.bonus_externo_defesa_aplicado).toBe(10);
    expect(npc.detalhes.defesa_fisica).toBe(
      10 + npc.personagem.atributos.corpo + 10
    );
  });

  it('atualiza a orientação do validador de itens', () => {
    const validated = validateItemInput({
      name: 'Escudo do Fim',
      category: 'escudo',
      attribute: 'corpo',
      hands: '1 Mão',
      isMagic: true,
      effect: '+6 Defesa Física',
      price: 1950,
      defBonus: 6,
      description: 'Item de teste.',
    });
    expect(validated.item.defBonus).toBe(6);
    expect(validated.contexto.orientacao_balanceamento.join(' ')).toContain(
      'régua atual dos itens oficiais vai até +5 por item'
    );
    expect(validated.contexto.orientacao_balanceamento.join(' ')).not.toContain(
      'manual limita o bônus externo total'
    );
  });

  it('sincroniza manual, README, glossário e DESIGN', () => {
    expect(manual).toContain(
      '| Escudo | Escudo Torre | Corpo | Não | \\+2 Defesa Física, \\+1 em testes contra ataques e magias em área | 80 |'
    );
    expect(manual).toContain(
      '| Escudo | Escudo Espelhado | Corpo | Sim | \\+3 Defesa Física; Vantagem em testes de resistência contra magias em linha/cone | 390 |'
    );
    expect(manual).toContain(
      '| Escudo | Escudo De Mithril | Corpo | Sim | \\+4 Defesa Física; Reduz pela metade o dano sofrido de magias em área | 585 |'
    );
    expect(manual).toContain(
      '| Escudo | Proteção de Dysenai | Corpo | Sim | \\+5 Defesa Física; Não ocupa mão; Ignora o primeiro dano mágico ou elemental sofrido no combate | 1950 |'
    );
    expect(manual).toContain(
      '| Secundário | Tomo Guardião | Espírito | Sim | \\+3 Defesa Mágica; pode gastar 1 PP como Reação para absorver 1d6 de dano mágico | 155 |'
    );
    expect(manual).not.toContain(
      '| Escudo | Escudo Torre | Corpo | Não | \\+3 Defesa Física'
    );
    expect(manual).not.toContain(
      '| Escudo | Proteção de Dysenai | Corpo | Sim | \\+7 Defesa Física'
    );
    expect(manual).not.toContain('| Secundário | Tomo Guardião | Espírito | Sim | \\+2 Defesa Mágica');
    expect(manual).not.toContain('**Limite de defesa:**');
    expect(manual).not.toContain(', até \\+5)');
    expect(manual).toContain('**Sem teto externo:**');
    expect(manual).toContain(
      'Escudos seguem a mesma régua de raridade/preço das armaduras'
    );

    expect(readme).not.toContain('até +5');
    expect(readme).toContain('sem teto externo');
    expect(readme).toContain(
      'Os escudos seguem a mesma régua (+1 a +5 por item)'
    );

    expect(GLOSSARY['defesa-fisica'].details).not.toContain('até +5');
    expect(GLOSSARY['defesa-fisica'].details).toContain('sem teto externo');
    expect(GLOSSARY['defesa-magica'].details).not.toContain('até +5');
    expect(GLOSSARY['defesa-bonus'].details).toContain('Não há teto externo');
    expect(GLOSSARY['defesa-bonus'].details).toContain('de +1 a +5 por item');

    expect(design).toContain(
      '### 1.26 Remoção do teto externo de +5 e recalibração dos escudos'
    );
    expect(design).toContain('Régua por item +7/+10 para raros/lendários');
    expect(design).toContain('RELATORIO_ESCUDOS_V4.0.md');
    expect(design).toContain('Tomo Guardião');
    expect(design).toContain('+3 Defesa Mágica');
  });
});
