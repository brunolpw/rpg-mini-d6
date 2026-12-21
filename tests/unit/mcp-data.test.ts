import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DESIGN_NOTES,
  MANUAL_MARKDOWN,
  PACKAGE_VERSION,
} from '../../functions/_lib/mcp/generated-data';
import {
  BESTIARY,
  MANUAL_SECTIONS,
  normalizeText,
  resolveSection,
} from '../../functions/_lib/mcp/manual';
import {
  CLASS_POWERS,
  consultGlossary,
  getClass,
  getPower,
  getRace,
  getSection,
  listMonsters,
  listSections,
  searchItems,
  searchMonsters,
  searchRules,
} from '../../functions/_lib/mcp/queries';
import { GLOSSARY_ENTRIES } from '../../src/data/glossary';
import { CLASSES, RACES } from '../../src/data/gameData';
import { OFFICIAL_ITEMS } from '../../src/data/itemsData';

describe('dados gerados do MCP', () => {
  it('estão sincronizados com docs/mini-d6.md, docs/DESIGN.md e package.json', () => {
    const manual = readFileSync(
      new URL('../../docs/mini-d6.md', import.meta.url),
      'utf8'
    );
    const design = readFileSync(
      new URL('../../docs/DESIGN.md', import.meta.url),
      'utf8'
    );
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
    );
    expect(MANUAL_MARKDOWN).toBe(manual);
    expect(DESIGN_NOTES).toBe(design);
    expect(PACKAGE_VERSION).toBe(pkg.version);
  });
});

describe('parser do manual', () => {
  it('encontra as 17 seções principais e os anchors do glossário', () => {
    expect(MANUAL_SECTIONS).toHaveLength(17);
    for (const entry of GLOSSARY_ENTRIES) {
      if (!entry.manualAnchor) continue;
      expect(resolveSection(entry.manualAnchor)).toBeDefined();
    }
  });

  it('mantém raças, classes e a maior parte dos itens sincronizados com o manual', () => {
    const manual = normalizeText(MANUAL_MARKDOWN);
    for (const race of RACES) {
      expect(manual).toContain(normalizeText(race.name));
    }
    for (const cls of CLASSES) {
      expect(manual).toContain(normalizeText(cls.name));
    }
    const found = OFFICIAL_ITEMS.filter((item) =>
      manual.includes(normalizeText(item.name))
    ).length;
    expect(found / OFFICIAL_ITEMS.length).toBeGreaterThanOrEqual(0.9);
  });

  it('extrai os poderes de todas as classes', () => {
    for (const cls of getClass().classes) {
      expect((CLASS_POWERS[cls.id] ?? []).length).toBeGreaterThan(0);
    }
    const guerreiro = CLASS_POWERS.guerreiro ?? [];
    expect(
      guerreiro.some((power) => power.name === 'Crítico Aprimorado')
    ).toBe(true);
    const mago = CLASS_POWERS.mago ?? [];
    expect(mago.some((power) => power.name === 'Bola de Fogo')).toBe(true);
  });

  it('extrai as 70 criaturas do bestiário com estatísticas', () => {
    expect(BESTIARY).toHaveLength(70);
    expect(BESTIARY.filter((m) => m.nivel >= 6)).toHaveLength(15);
    for (const monster of BESTIARY) {
      expect(monster.nome).toBeTruthy();
      expect(monster.tipo).toBeTruthy();
      expect(monster.pv).not.toBeNull();
      expect(monster.corpo).not.toBeNull();
      expect(monster.mente).not.toBeNull();
      expect(monster.espirito).not.toBeNull();
      expect(monster.def).not.toBeNull();
      expect(monster.mag).not.toBeNull();
      expect(monster.res).not.toBeNull();
      expect(monster.atk).toBeTruthy();
      expect(monster.especial).toBeTruthy();
      expect(monster.loot).toBeTruthy();
    }

    const rato = BESTIARY.find((m) => m.nome === 'Rato Gigante')!;
    expect(rato.nivel).toBe(1);
    expect(rato.tipo).toBe('Besta');
    expect(rato.xp).toBe(2);
    expect(rato.pv).toBe(12);
    expect(rato.corpo).toBe(7);
    expect(rato.mente).toBe(8);
    expect(rato.espirito).toBe(7);
    expect(rato.def).toBe(9);
    expect(rato.mag).toBe(10);
    expect(rato.res).toBe(2);
    expect(rato.atk).toBe('1d3 + 1');

    const hidra = BESTIARY.find((m) => m.nome === 'Hidra')!;
    expect(hidra.nivel).toBe(6);
    expect(hidra.pv).toBe(75);
    expect(hidra.def).toBe(20);
    expect(hidra.mag).toBe(20);
    expect(hidra.res).toBe(11);
    expect(hidra.atk).toContain('2d3 + 4');
    expect(hidra.xp).toBe(15);
    expect(hidra.xpLabel).toContain('por cabeça');

    const uakti = BESTIARY.find((m) => m.nome === 'Uakti')!;
    expect(uakti.nivel).toBe(9);
    expect(uakti.xp).toBe(35);

    const porca = BESTIARY.find((m) => m.nome === 'Porca dos Sete Leitões')!;
    expect(porca.pv).toBe(32);
    expect(porca.extras.join(' ')).toContain('Leitões Espectrais');
  });
});

describe('consultas de regras', () => {
  it('busca crítico caótico e cita a seção', () => {
    const result = searchRules({ consulta: 'crítico caótico' });
    expect(result.total).toBeGreaterThan(0);
    expect(
      result.resultados.some(
        (r) => r.secao_id === 'rolagem-de-dados' && r.ancora
      )
    ).toBe(true);
    expect(result.resultados[0].trecho.length).toBeGreaterThan(10);
  });

  it('busca no glossário e nas notas de design', () => {
    const glossary = searchRules({ consulta: 'ficha travada' });
    expect(glossary.resultados.some((r) => r.tipo === 'glossario')).toBe(true);

    const design = searchRules({ consulta: 'Guerreiro crítico aprimorado' });
    expect(design.resultados.some((r) => r.tipo === 'design')).toBe(true);
  });

  it('restringe a busca por seção', () => {
    const result = searchRules({
      consulta: 'teste de morte',
      secao: 'danos-e-condições',
    });
    expect(result.total).toBeGreaterThan(0);
    for (const item of result.resultados) {
      expect(item.secao_id).toBe('danos-e-condições');
    }
  });

  it('obtém seção e subseção do manual', () => {
    const combat = getSection('combate');
    expect(combat.titulo).toBe('Combate');
    expect(combat.conteudo).toContain('Iniciativa');

    const attack = getSection('combate', 'Ataque');
    expect(attack.titulo).toBe('Ataque');
    expect(attack.conteudo).toContain('3d6');

    const rato = getSection('bestiário', 'Rato Gigante');
    expect(rato.conteudo).toContain('Rato Gigante');
    expect(rato.conteudo).toContain('**PV:** 12');

    expect(() => getSection('seção-que-não-existe')).toThrow();
  });

  it('lista seções', () => {
    const list = listSections();
    expect(list.total).toBe(17);
    expect(list.secoes.some((s) => s.titulo === 'Rolagem de dados')).toBe(true);
  });

  it('consulta glossário por termo e lista tudo sem termo', () => {
    const all = consultGlossary();
    expect(all.total).toBeGreaterThan(20);
    const result = consultGlossary('resistência');
    expect(result.total).toBeGreaterThan(0);
    expect(result.entradas[0].ancora_manual).toBeTruthy();
  });
});

describe('catálogos', () => {
  it('consulta raças e classes oficiais', () => {
    expect(getRace().total).toBe(RACES.length);
    const anao = getRace('Anão');
    expect(anao.raca.bonus.corpo).toBe(1);
    expect(anao.fonte.secao).toBe('Raças');
    expect(() => getRace('inexistente')).toThrow();

    const classes = getClass();
    expect(classes.total).toBe(9);
    const mago = getClass('mago');
    expect(mago.classe.pvFormula).toBe('Corpo + 1d3 + 1');
    expect(mago.poderes.some((p) => p.name === 'Bola de Fogo')).toBe(true);
    const magoResumo = getClass('mago', false);
    expect(magoResumo.poderes[0]).not.toHaveProperty('effect');
  });

  it('consulta poderes por nome e classe', () => {
    const fúria = getPower('Fúria');
    expect(fúria.total).toBe(1);
    expect(fúria.poderes[0].classe_id).toBe('barbaro');
    const bola = getPower('bola de fogo', 'Mago');
    expect(bola.total).toBe(1);
    const todos = getPower(undefined, 'guerreiro');
    expect(todos.total).toBeGreaterThan(5);
    const índice = getPower();
    expect(índice.classes).toHaveLength(9);
    expect(() => getPower('poder inexistente')).toThrow();
  });

  it('busca itens com filtros e raridade', () => {
    const todas = searchItems({});
    expect(todas.total).toBeGreaterThan(150);
    const adagas = searchItems({ termo: 'adaga' });
    expect(adagas.itens.some((i) => i.name === 'Adaga')).toBe(true);
    expect(adagas.itens[0].raridade).toBe('Comum');

    const armaduras = searchItems({ categoria: 'armadura' });
    expect(armaduras.total).toBeGreaterThan(10);
    for (const item of armaduras.itens) {
      expect(item.category).toBe('armadura');
    }

    const baratas = searchItems({ preco_max: 50, categoria: 'arma' });
    for (const item of baratas.itens) {
      expect(item.price).toBeLessThanOrEqual(50);
    }

    const lendarios = searchItems({ raridade: 'Lendário', limite: 50 });
    expect(lendarios.total).toBeGreaterThan(0);
    for (const item of lendarios.itens) {
      expect(item.price).toBeGreaterThanOrEqual(1301);
    }

    const magicos = searchItems({ magico: true, limite: 50 });
    for (const item of magicos.itens) {
      expect(item.isMagic).toBe(true);
    }
  });

  it('busca e lista monstros do bestiário', () => {
    const dragoes = searchMonsters({ tipo: 'Dragão' });
    expect(dragoes.total).toBeGreaterThan(3);
    for (const monster of dragoes.monstros) {
      expect(monster.tipo).toBe('Dragão');
      expect(monster.bloco_markdown).toContain(monster.nome);
    }
    const goblin = searchMonsters({ nome: 'Goblin' });
    expect(goblin.monstros[0].pv).toBe(14);
    const list = listMonsters({ nivel: 1 });
    expect(list.total).toBe(11);
    expect(list.monstros[0]).not.toHaveProperty('bloco_markdown');
  });
});
