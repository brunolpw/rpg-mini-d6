import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BESTIARY } from '../../functions/_lib/mcp/manual';
import { MONSTER_TIERS } from '../../src/data/monsterData';

const manual = readFileSync(
  new URL('../../docs/mini-d6.md', import.meta.url),
  'utf8'
);
const design = readFileSync(
  new URL('../../docs/DESIGN.md', import.meta.url),
  'utf8'
);

const ATAQUES_BASE_ESPERADOS: Record<string, string> = {
  // Nv 5 (+1)
  'Gigante da Colina': '2d6 + 7',
  Wyvern: '2d6 + 6',
  'Beholder Menor': '2d6 + 6',
  'Cavaleiro Negro': '2d6 + 7',
  Quimera: '1d6 + 6',
  'Golem de Ferro': '2d6 + 7',
  Quibungo: '2d6 + 7',
  Anhangá: '2d6 + 6 (Fogo/Psíquico)',
  Kurupi: '2d6 + 7',
  'Lobisomem do Sertão': '2d6 + 7',
  'Mãe-do-Ouro': '2d6 + 6 (Fogo/Radiante)',
  // Elite 6–8 (+2)
  Hidra: '2d3 + 6 (por cabeça)',
  Mapinguari: '3d6 + 7',
  'Ao Ao': '3d6 + 7',
  'Observador (Beholder)': '3d6 + 6',
  Labatut: '3d6 + 8',
  Jurupari: '3d6 + 7 (Necrótico/Psíquico)',
  'Vampiro Ancião': '3d6 + 7',
  'Teju-Jagua': '2d6 + 6 (2x por turno, Fogo)',
  'Boiuna (Cobra-Grande)': '3d6 + 8',
  // Supremos 9–10 (+3)
  Lich: '3d6 + 6',
  "Mbói Tu'ĩ": '3d6 + 7',
  Uakti: '3d6 + 6 (Trovejante/Psíquico)',
  'Dragão Ancestral': '4d6 + 6',
  Moñái: '4d6 + 6',
  Tau: '3d6 + 7 (Necrótico/Fogo)',
};

describe('Ataque base dos inimigos Nv 5+ — v4.0 rodada 4', () => {
  it('aplica +1/+2/+3/+4 por faixa em todos os blocos Nv 5–10', () => {
    expect(BESTIARY).toHaveLength(70);
    const nv5mais = BESTIARY.filter((monster) => monster.nivel >= 5);
    expect(nv5mais).toHaveLength(26);
    expect(Object.keys(ATAQUES_BASE_ESPERADOS)).toHaveLength(26);

    for (const [nome, ataque] of Object.entries(ATAQUES_BASE_ESPERADOS)) {
      const monster = BESTIARY.find((entry) => entry.nome === nome);
      expect(monster, `monstro ausente: ${nome}`).toBeDefined();
      expect(monster?.atk, nome).toBe(ataque);
    }
  });

  it('mantém Nv 1–4 e os danos de habilidades especiais inalterados', () => {
    const rato = BESTIARY.find((monster) => monster.nome === 'Rato Gigante')!;
    const orc = BESTIARY.find((monster) => monster.nome === 'Orc Guerreiro')!;
    const ogro = BESTIARY.find((monster) => monster.nome === 'Ogro')!;
    const troll = BESTIARY.find((monster) => monster.nome === 'Troll')!;
    expect(rato.atk).toBe('1d3 + 1');
    expect(orc.atk).toBe('1d6 + 3');
    expect(ogro.atk).toBe('2d6 + 1');
    expect(troll.atk).toBe('2d6 + 2');

    // Especiais que usam dano continuam com os valores antigos.
    expect(manual).toContain('causando `2d6` de dano de Concussão');
    expect(manual).toContain('causando `2d6 + 4` de dano automático');
    expect(manual).toContain('causando `3d6 + 4` de dano de Fogo');
    expect(manual).toContain('causando `4d6 + 4` de dano');
    expect(manual).toContain('`Atk: 1d6 + 4` por cabeça');
  });

  it('sincroniza o Gerador de Monstros Express e MONSTER_TIERS', () => {
    const tier = (id: string) => MONSTER_TIERS.find((entry) => entry.id === id)!;
    expect(tier('n1').atk).toBe('1d3 + 1 (ou 1d6)');
    expect(tier('n2').atk).toBe('1d6 + 2 (ou 2d3 + 1)');
    expect(tier('n3').atk).toBe('2d6 (ou 2d3 + 3)');
    expect(tier('n4').atk).toBe('2d6 + 2');
    expect(tier('n5').atk).toBe('2d6 + 7 (ou especial)');
    expect(tier('elite').atk).toBe('3d6 + 7');
    expect(tier('supremo').atk).toBe('3d6 + 6 a 4d6 + 6');
    expect(tier('lendario').atk).toBe('4d6 + 10 (ou especial)');

    expect(manual).toContain('| 5 | 11 a 12 | 36 a 45 | 17 a 20 | 8 a 9 | 2d6 \\+ 7 (ou especial) | 10 XP |');
    expect(manual).toContain('| Elite (6-8) | 13 a 15 | 55 a 80 | 19 a 22 | 10 a 12 | 3d6 \\+ 7 | 15 a 20 XP |');
    expect(manual).toContain('| Supremos (9-10) | 16 a 18 | 80 a 115 | 19 a 21 | 10 a 11 | 3d6 \\+ 6 a 4d6 \\+ 6 | 30 a 40 XP |');
    expect(manual).toContain('| Lendários (11-15) | 19 a 22 | 150+ | 24 a 27 | 13 a 16 | 4d6 \\+ 10 ou especial | 50+ XP |');
    expect(manual).toContain('**Ajuste de ataque base (v4.0):**');
    expect(manual).toContain('**+1** no Nv 5, **+2** na Elite (6–8), **+3** nos Supremos (9–10) e **+4** nos Lendários (11–15)');
    expect(manual).toContain('O ajuste vale só para o ataque base; danos de habilidades especiais não mudam.');
  });

  it('registra a decisão e o relatório no DESIGN', () => {
    expect(design).toContain(
      '### 1.28 Ajuste gradual do ataque base dos inimigos (Nv 5+)'
    );
    expect(design).toContain('RELATORIO_ATAQUES_INIMIGOS_V4.0.md');
    expect(design).toContain('**Nv 5 +1**');
    expect(design).toContain('**Elite (6–8) +2**');
    expect(design).toContain('**Supremos (9–10) +3**');
    expect(design).toContain('**Lendários (11–15) +4**');
    expect(design).toContain('Ataque base de inimigos Nv 5+');
  });
});
