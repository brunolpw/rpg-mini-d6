import { describe, expect, it } from 'vitest';
import {
  PROGRESSION_TABLE,
  calculateDamageTool,
  calculateEncounterTool,
  lootTool,
  parseDiceExpression,
  progressionTool,
  roll,
  rollExpression,
} from '../../functions/_lib/mcp/calculators';
import {
  ITEM_CATEGORIES,
  buildItem,
  validateItemInput,
} from '../../functions/_lib/mcp/items';
import {
  generateMonster,
  validateMonsterInput,
} from '../../functions/_lib/mcp/monsters';
import {
  generateNpc,
  validateCharacterInput,
} from '../../functions/_lib/mcp/characters';
import { RACES } from '../../src/data/gameData';

describe('rolagens', () => {
  it('rola 3d6 com modificador e dificuldade', () => {
    const result = roll({
      modo: '3d6',
      modificador: 5,
      dificuldade: 12,
      rotulo: 'Teste de Corpo',
    });
    expect(result.dados).toHaveLength(3);
    expect(result.dados_mantidos).toHaveLength(3);
    expect(result.total).toBe(
      result.dados_mantidos.reduce((sum, die) => sum + die, 0) + 5
    );
    expect(typeof result.sucesso).toBe('boolean');
    expect(result.rotulo).toBe('Teste de Corpo');
  });

  it('vantagem e desvantagem rolam 4d6 e mantêm 3', () => {
    const adv = roll({ modo: 'vantagem' });
    expect(adv.dados).toHaveLength(4);
    expect(adv.dados_mantidos).toHaveLength(3);
    expect(adv.dado_descartado).toBe(Math.min(...adv.dados));
    const dis = roll({ modo: 'desvantagem' });
    expect(dis.dado_descartado).toBe(Math.max(...dis.dados!));
  });

  it('Mm converte 1–3 em menor (+1) e 4–6 em maior (+2)', () => {
    for (let index = 0; index < 100; index += 1) {
      const result = roll({ modo: 'mm' });
      if (result.dado! <= 3) {
        expect(result.resultado).toBe('menor');
        expect(result.valor).toBe(1);
      } else {
        expect(result.resultado).toBe('maior');
        expect(result.valor).toBe(2);
      }
    }
  });

  it('rola expressões de dano', () => {
    const terms = parseDiceExpression('2d6 + 1d3 + 2');
    expect(terms).toHaveLength(3);
    expect(terms[0]).toMatchObject({ sign: 1, count: 2, sides: 6 });
    expect(terms[1]).toMatchObject({ sign: 1, count: 1, sides: 3 });
    expect(terms[2]).toMatchObject({ sign: 1, constant: 2 });
    const result = rollExpression('2d6 + 3');
    expect(result.total).toBe(
      result.grupos[0].dados.reduce((sum, die) => sum + die, 0) + 3
    );
    expect(() => parseDiceExpression('banana')).toThrow();
    expect(() => parseDiceExpression('999d6')).toThrow();
    const viaRoll = roll({ expressao: '1d3 + 1' });
    expect(viaRoll.modo).toBe('expressao');
    expect(viaRoll.total).toBeGreaterThanOrEqual(2);
    expect(viaRoll.total).toBeLessThanOrEqual(4);
  });
});

describe('cálculos de regras', () => {
  it('calcula dano com resistência e mínimo de 1', () => {
    const fisico = calculateDamageTool({
      dano: 30,
      tipo: 'fisico',
      resistencia_fisica: 10,
    });
    expect(fisico.dano_final).toBe(20);
    expect(fisico.minimo).toBe(1);

    const minimo = calculateDamageTool({
      dano: 9,
      tipo: 'fisico',
      resistencia_fisica: 100,
    });
    expect(minimo.dano_final).toBe(1);
    expect(minimo.minimo).toBe(1);
    expect(minimo.formula).toBe('dano_final = max(1, dano_original - reducao)');

    const empate = calculateDamageTool({
      dano: 8,
      tipo: 'fisico',
      resistencia_fisica: 8,
    });
    expect(empate.dano_final).toBe(1);
    expect(empate.observacao).toContain('mínimo de 1');

    const elemental = calculateDamageTool({
      dano: 10,
      tipo: 'elemental',
      resistencia_magica: 4,
    });
    expect(elemental.dano_final).toBe(6);

    const psiquico = calculateDamageTool({
      dano: 10,
      tipo: 'psiquico',
      resistencia_magica: 5,
    });
    expect(psiquico.reducao).toBe(2);
    expect(psiquico.dano_final).toBe(8);

    const zero = calculateDamageTool({ dano: 0, tipo: 'fisico' });
    expect(zero.dano_final).toBe(0);
  });

  it('calcula orçamento de encontro', () => {
    const facil = calculateEncounterTool({
      tamanho_grupo: 4,
      nivel_grupo: 1,
      monstros: [{ nome: 'Rato Gigante', nivel: 1, xp: 2 }],
    });
    expect(facil.resultado.dificuldade).toBe('Fácil');
    expect(facil.resultado.xp_por_jogador).toBe(2);

    const medio = calculateEncounterTool({
      tamanho_grupo: 4,
      nivel_grupo: 1,
      monstros: [{ nivel: 1, xp: 2, quantidade: 2 }],
    });
    expect(medio.resultado.dificuldade).toBe('Médio');
    expect(medio.resultado.xp_por_jogador).toBe(4);

    const dificil = calculateEncounterTool({
      tamanho_grupo: 4,
      nivel_grupo: 1,
      monstros: [
        { nivel: 1, xp: 2, quantidade: 2 },
        { nivel: 1, xp: 2, quantidade: 1 },
      ],
    });
    expect(dificil.resultado.dificuldade).toBe('Difícil');
    expect(dificil.resultado.xp_por_jogador).toBe(6);

    const mortal = calculateEncounterTool({
      tamanho_grupo: 4,
      nivel_grupo: 1,
      monstros: [{ nivel: 1, xp: 2, quantidade: 5 }],
    });
    expect(mortal.resultado.dificuldade).toBe('Mortal');

    const acima = calculateEncounterTool({
      tamanho_grupo: 4,
      nivel_grupo: 1,
      monstros: [{ nivel: 2, xp: 3, quantidade: 1 }],
    });
    expect(acima.resultado.monstros_efetivos).toBe(2);
    expect(acima.resultado.dificuldade).toBe('Médio');
  });

  it('consulta progressão e simula sobra de XP', () => {
    expect(PROGRESSION_TABLE).toHaveLength(15);
    const nivel1 = progressionTool({ nivel: 1, xp: 10 });
    expect(nivel1.nivel_atual).toBe(2);
    expect(nivel1.xp_atual).toBe(0);
    expect(nivel1.niveis_alcancados?.[0]).toMatchObject({
      nivel: 2,
      ganhos: 'PV/PP',
    });
    expect(nivel1.xp_para_proximo).toBe(15);

    const salto = progressionTool({ nivel: 1, xp: 27 });
    expect(salto.nivel_atual).toBe(3);
    expect(salto.xp_atual).toBe(2);
    expect(salto.niveis_alcancados?.map((entry) => entry.nivel)).toEqual([
      2, 3,
    ]);
    expect(salto.niveis_alcancados?.[1].ganhos).toContain('atributo');

    const maximo = progressionTool({ nivel: 15 });
    expect(maximo.xp_para_proximo).toBeNull();
  });

  it('rola loot com faixa e raridade máxima por nível', () => {
    const semRolar = lootTool({ nivel: 5, rolar: false });
    expect(semRolar.rolagem_po).toBeUndefined();
    expect(semRolar.faixa_po).toEqual([25, 150]);
    expect(semRolar.raridade_maxima.nome).toBe('Raro');

    const comum = lootTool({ nivel: 1 });
    expect(comum.rolagem_po!.total).toBeGreaterThanOrEqual(1);
    expect(comum.rolagem_po!.total).toBeLessThanOrEqual(6);
    expect(comum.raridade_maxima.nome).toBe('Comum');

    const chefe = lootTool({ nivel: 10, papel: 'chefe', jogadores: 4 });
    expect(chefe.faixa_po).toEqual([400, 2400]);
    expect(chefe.raridade_maxima.nome).toBe('Lendário');

    const nivel10Comum = lootTool({ nivel: 10, papel: 'comum' });
    expect(nivel10Comum.raridade_maxima.nome).toBe('Muito raro');

    for (const nivel of [1, 3, 6, 9, 12]) {
      const result = lootTool({ nivel, rolar: false });
      expect(result.faixa_po[1]).toBe(6 * nivel * nivel);
    }
  });
});

describe('itens', () => {
  it('monta item de arma pronto para o app', () => {
    const result = buildItem({
      nome: 'Espada do Crepúsculo',
      categoria: 'arma',
      efeito: '1d6 + 2 cortante',
      preco: 120,
      atributo: 'corpo',
      maos: '1 Mão',
      magico: true,
      descricao: 'Uma lâmina que brilha ao anoitecer.',
    });
    expect(result.validacao.ok).toBe(true);
    expect(result.item).toMatchObject({
      name: 'Espada do Crepúsculo',
      category: 'arma',
      attribute: 'corpo',
      hands: '1 Mão',
      isTwoHanded: false,
      isMagic: true,
      effect: '1d6 + 2 cortante',
      price: 120,
      isCustom: true,
    });
    expect(result.item.id).toMatch(/^custom-/);
    expect(result.contexto.raridade.nome).toBe('Incomum');
    expect(result.contexto.itens_semelhantes.length).toBeGreaterThan(0);
    expect(result.item).not.toHaveProperty('res');
    expect(result.item).not.toHaveProperty('defBonus');
  });

  it('preenche res e defBonus só nas categorias certas', () => {
    const armadura = buildItem({
      nome: 'Couro Reforçado',
      categoria: 'armadura',
      efeito: '+2 Resistência Física',
      preco: 45,
      res: 2,
      bonus_defesa: 1,
    });
    expect(armadura.validacao.ok).toBe(true);
    expect(armadura.item.res).toBe(2);
    expect(armadura.item.defBonus).toBe(1);
    expect(armadura.item.hands).toBe('N/A');

    const espadaComRes = buildItem({
      nome: 'Espada Estranha',
      categoria: 'arma',
      efeito: '1d6',
      preco: 25,
      res: 2,
    });
    expect(espadaComRes.validacao.ok).toBe(true);
    expect(espadaComRes.item).not.toHaveProperty('res');
    expect(
      espadaComRes.validacao.avisos.some((w) => w.includes('res'))
    ).toBe(true);
  });

  it('valida erros e avisos', () => {
    const invalido = buildItem({
      nome: '',
      categoria: 'arma',
      efeito: '',
      preco: -1,
      maos: 'N/A',
    });
    expect(invalido.validacao.ok).toBe(false);
    expect(invalido.validacao.erros.length).toBeGreaterThanOrEqual(3);

    const dysenai = buildItem({
      nome: 'Lâmina de Dysenai',
      categoria: 'arma',
      efeito: '3d6 + 2',
      preco: 100,
    });
    expect(dysenai.validacao.ok).toBe(true);
    expect(
      dysenai.validacao.avisos.some((w) => w.includes('Dysenai'))
    ).toBe(true);
    expect(dysenai.contexto.raridade.nome).toBe('Incomum');

    const lendario = buildItem({
      nome: 'Relíquia Lendária',
      categoria: 'foco',
      efeito: '+4 Espírito',
      preco: 1950,
    });
    expect(lendario.contexto.raridade.nome).toBe('Lendário');
  });

  it('aceita JSON do app (inglês) e português no validar_item', () => {
    const fromApp = validateItemInput({
      id: 'custom-12345678',
      name: 'Adaga Rápida',
      category: 'arma',
      attribute: 'mente',
      hands: '1 Mão',
      isMagic: false,
      effect: '1d3 + 1',
      price: 30,
    });
    expect(fromApp.validacao.ok).toBe(true);
    expect(fromApp.item.id).toBe('custom-12345678');
    expect(fromApp.item.isTwoHanded).toBe(false);

    const fromPortuguese = validateItemInput({
      nome: 'Escudo Leve',
      categoria: 'escudo',
      efeito: '+1 Defesa Física',
      preco: 15,
      bonus_defesa: 1,
    });
    expect(fromPortuguese.validacao.ok).toBe(true);
    expect(fromPortuguese.item.category).toBe('escudo');
    expect(fromPortuguese.item.defBonus).toBe(1);
    expect(ITEM_CATEGORIES).toContain(fromPortuguese.item.category);
  });
});

describe('monstros', () => {
  it('gera monstro válido pelo Gerador Express', () => {
    const result = generateMonster({
      nome: 'Draco Jovem',
      nivel: 3,
      tipo: 'Dragão',
      papel: 'comum',
    });
    expect(result.monstro.name).toBe('Draco Jovem');
    expect(result.monstro.level).toBe(3);
    expect(result.monstro.tierId).toBe('n3');
    expect(result.monstro.type).toBe('Dragão');
    expect(result.validacao.ok).toBe(true);
    expect(result.ficha_markdown).toContain('Draco Jovem');
    expect(result.ficha_markdown).toContain('**PV:**');
    expect(result.monstro.loot).toBe('1d6 × 9 PO');
  });

  it('permite sobrescritas e sinaliza faixas fora do tier', () => {
    const result = generateMonster({
      nivel: 2,
      pv: 999,
      mag: 5,
      xp: 2,
    });
    expect(result.monstro.pv).toBe(999);
    expect(result.validacao.ok).toBe(false);
    expect(
      result.validacao.avisos.some((w) => w.includes('PV fora da faixa'))
    ).toBe(true);
    expect(
      result.validacao.avisos.some((w) => w.includes('Defesa Mágica sugerida'))
    ).toBe(true);
  });

  it('valida monstro no formato do app', () => {
    const generated = generateMonster({ nivel: 1, nome: 'Bicho' });
    const validated = validateMonsterInput(
      generated.monstro as unknown as Record<string, unknown>
    );
    expect(validated.validacao.ok).toBe(true);
    expect(validated.monstro.name).toBe('Bicho');

    const broken = validateMonsterInput({
      name: 'Quebrado',
      level: 3,
      type: 'Besta',
      corpo: 10,
      mente: 10,
      espirito: 10,
      pv: 20,
      def: 12,
      mag: 16,
      res: 3,
      atk: '2d6',
      xp: 5,
    });
    expect(broken.validacao.ok).toBe(false);
    expect(
      broken.validacao.avisos.some((w) => w.includes('Defesa sugerida'))
    ).toBe(true);
    expect(
      broken.validacao.avisos.some((w) => w.includes('Defesa Mágica sugerida'))
    ).toBe(true);
  });

  it('rejeita tier inválido', () => {
    expect(() => generateMonster({ tier: 'inexistente' })).toThrow();
  });
});

describe('personagens e NPCs', () => {
  it('gera Humano Guerreiro válido com as regras de criação', () => {
    const result = generateNpc({
      nome: 'Aldric',
      raca: 'Humano',
      classe: 'Guerreiro',
    });
    expect(result.validacao.ok).toBe(true);
    expect(result.personagem.nivel).toBe(1);
    expect(result.personagem.raca).toBe('humano');
    expect(result.personagem.classe).toBe('guerreiro');
    expect(result.personagem.bonus_humano).toBe('espirito');
    expect(result.personagem.poderes).toHaveLength(2);
    expect(result.detalhes.ouro.gasto).toBe(85);
    expect(result.detalhes.ouro.restante).toBe(15);
    expect(result.detalhes.defesa_fisica).toBeGreaterThanOrEqual(
      10 + result.personagem.atributos.corpo
    );
    for (const value of Object.values(result.personagem.atributos)) {
      expect(value).toBeGreaterThanOrEqual(4);
      expect(value).toBeLessThanOrEqual(10);
    }
    const validated = validateCharacterInput(
      result.personagem as unknown as Record<string, unknown>
    );
    expect(validated.ok).toBe(true);
  });

  it('Elfo recebe poder ativo extra e valida', () => {
    const result = generateNpc({
      nome: 'Lira',
      raca: 'Elfo',
      classe: 'Mago',
    });
    expect(result.validacao.ok).toBe(true);
    expect(result.personagem.poderes).toHaveLength(4);
    const extra = result.detalhes.poderes.find((p) => p.extra_elfo);
    expect(extra).toBeDefined();
    expect(extra!.tipo).toBe('Ativa');
  });

  it('gera e valida todas as combinações de raça e classe', () => {
    for (const race of RACES) {
      for (const cls of [
        'barbaro',
        'guerreiro',
        'paladino',
        'mago',
        'druida',
        'clerigo',
        'ladino',
        'ranger',
        'bardo',
      ]) {
        const result = generateNpc({ raca: race.id, classe: cls });
        expect(result.validacao.ok, `${race.name} ${cls}`).toBe(true);
        expect(result.validacao.erros).toEqual([]);
      }
    }
  });

  it('rejeita bônus do Humano em atributo com bônus da classe', () => {
    expect(() =>
      generateNpc({
        raca: 'Humano',
        classe: 'Guerreiro',
        bonus_humano: 'corpo',
      })
    ).toThrow();
  });

  it('valida erros de ficha', () => {
    const base = generateNpc({
      nome: 'Validador',
      raca: 'Anão',
      classe: 'Guerreiro',
    });
    const personagem = structuredClone(base.personagem);
    personagem.atributos.corpo = 11;
    personagem.pv = 999;
    personagem.poderes = [...personagem.poderes, 'Poder Inventado'];
    personagem.equipamento = [
      ...personagem.equipamento,
      'Cota de Malha',
      'Placas',
    ];
    const result = validateCharacterInput(
      personagem as unknown as Record<string, unknown>
    );
    expect(result.ok).toBe(false);
    expect(result.erros.some((e) => e.includes('limite de criação'))).toBe(true);
    expect(result.erros.some((e) => e.includes('PV'))).toBe(true);
    expect(result.erros.some((e) => e.includes('Quantidade de poderes'))).toBe(
      true
    );
    expect(result.erros.some((e) => e.includes('Poder'))).toBe(true);
    expect(result.erros.some((e) => e.includes('armadura'))).toBe(true);
    expect(result.erros.some((e) => e.includes('100 PO'))).toBe(true);
  });
});
