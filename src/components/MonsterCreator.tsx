import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Dices,
  Download,
  Link2,
  Plus,
  Printer,
  RefreshCw,
  Share2,
  Skull,
  Swords,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  calculateEncounter,
  getMonsterTier,
  getTierForLevel,
  MONSTER_RANGES,
  MONSTER_TIERS,
  MONSTER_TYPES,
  suggestLoot,
  suggestMonster,
  validateMonster,
  type CustomMonster,
  type MonsterAttackAttr,
  type MonsterRange,
  type MonsterRole,
} from '../data/monsterData';
import { ShareModal } from './ShareModal';
import { ShareImportModal } from './ShareImportModal';
import type { SharePayload } from '../utils/share';

const STORAGE_KEY = 'mini-d6-monsters-v1';

type MonsterDraft = Omit<CustomMonster, 'id' | 'createdAt'> & {
  id: string | null;
};

function emptyDraft(): MonsterDraft {
  const tier = getMonsterTier('n1');
  return {
    id: null,
    name: '',
    type: MONSTER_TYPES[0],
    tierId: tier.id,
    level: tier.levelMin,
    role: 'comum',
    corpo: 7,
    mente: 7,
    espirito: 7,
    pv: 12,
    def: 10,
    mag: 11,
    res: tier.resMin,
    atk: tier.atk,
    xp: tier.xpMin,
    attackAttr: 'corpo',
    range: 'corpo',
    multiattack: 1,
    description: '',
    special: '',
    loot: '',
    notes: '',
  };
}

function draftToMonster(
  draft: MonsterDraft,
  id = draft.id ?? crypto.randomUUID(),
  createdAt = new Date().toISOString()
): CustomMonster {
  const { id: _draftId, ...rest } = draft;
  return { ...rest, id, createdAt };
}

function loadMonsters(): CustomMonster[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((raw) => normalizeMonster(raw))
      .filter((monster): monster is CustomMonster => monster !== null);
  } catch {
    return [];
  }
}

function normalizeMonster(raw: any): CustomMonster | null {
  if (!raw || typeof raw.name !== 'string' || !raw.name.trim()) return null;
  const level = Math.max(1, Number(raw.level) || 1);
  const tipoByLevel = getTierForLevel(level);
  return {
    id: raw.id || crypto.randomUUID(),
    name: raw.name.trim(),
    type: typeof raw.type === 'string' ? raw.type : MONSTER_TYPES[0],
    tierId:
      typeof raw.tierId === 'string'
        ? getMonsterTier(raw.tierId).id
        : tipoByLevel.id,
    level,
    role: raw.role === 'chefe' ? 'chefe' : 'comum',
    corpo: Math.max(0, Number(raw.corpo) || 0),
    mente: Math.max(0, Number(raw.mente) || 0),
    espirito: Math.max(0, Number(raw.espirito) || 0),
    pv: Math.max(1, Number(raw.pv) || 1),
    def: Math.max(0, Number(raw.def) || 0),
    mag: Math.max(0, Number(raw.mag) || 0),
    res: Math.max(0, Number(raw.res) || 0),
    atk: typeof raw.atk === 'string' ? raw.atk : '',
    xp: Math.max(0, Number(raw.xp) || 0),
    attackAttr:
      raw.attackAttr === 'mente' || raw.attackAttr === 'espirito'
        ? raw.attackAttr
        : 'corpo',
    range:
      raw.range === 'curta' || raw.range === 'media' || raw.range === 'longa'
        ? raw.range
        : 'corpo',
    multiattack: Math.max(1, Number(raw.multiattack) || 1),
    description:
      typeof raw.description === 'string' ? raw.description : '',
    special: typeof raw.special === 'string' ? raw.special : '',
    loot: typeof raw.loot === 'string' ? raw.loot : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt
        : new Date().toISOString(),
    visibility: raw.visibility === 'public' ? 'public' : 'private',
    authorSignature:
      typeof raw.authorSignature === 'string' ? raw.authorSignature : undefined,
  };
}

function saveMonsters(monsters: CustomMonster[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(monsters));
    window.dispatchEvent(new Event('mini-d6:monsters-updated'));
  } catch {
    // ignore storage quota errors
  }
}

function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

function rollDiceExpression(
  expression: string
): { dice: number[]; total: number; label: string } | null {
  const match = /(\d+)d(\d+)(?:\s*\+\s*(\d+))?/i.exec(expression);
  if (!match) return null;
  const count = Math.min(20, Math.max(1, Number(match[1])));
  const sides = Math.min(100, Math.max(2, Number(match[2])));
  const bonus = Number(match[3] || 0);
  const dice = Array.from({ length: count }, () => rollDie(sides));
  return {
    dice,
    total: dice.reduce((sum, die) => sum + die, 0) + bonus,
    label: match[0],
  };
}

const difficultyColor: Record<string, string> = {
  'Sem encontro': 'border-slate-700 bg-slate-900/60 text-slate-300',
  Fácil: 'border-emerald-600/50 bg-emerald-950/40 text-emerald-300',
  Médio: 'border-sky-600/50 bg-sky-950/40 text-sky-300',
  Difícil: 'border-amber-600/50 bg-amber-950/40 text-amber-300',
  Mortal: 'border-rose-600/50 bg-rose-950/40 text-rose-300',
};

export function MonsterCreator() {
  const [monsters, setMonsters] = useState<CustomMonster[]>(loadMonsters);

  useEffect(() => {
    const reload = () => setMonsters(loadMonsters());
    window.addEventListener('mini-d6:monsters-updated', reload);
    return () => window.removeEventListener('mini-d6:monsters-updated', reload);
  }, []);

  const handleToggleVisibility = (monster: CustomMonster) => {
    const visibility: 'private' | 'public' =
      monster.visibility === 'public' ? 'private' : 'public';
    const nextMonsters = monsters.map((item) =>
      item.id === monster.id ? { ...item, visibility } : item
    );
    setMonsters(nextMonsters);
    saveMonsters(nextMonsters);
  };
  const [draft, setDraft] = useState<MonsterDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [partySize, setPartySize] = useState(4);
  const [partyLevel, setPartyLevel] = useState(1);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [shareMonster, setShareMonster] = useState<CustomMonster | null>(null);
  const [showShareImport, setShowShareImport] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterTier, setFilterTier] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'level'>('recent');
  const [monsterRoll, setMonsterRoll] = useState<{
    monster: string;
    title: string;
    dice: number[];
    total: number;
    detail: string;
  } | null>(null);

  useEffect(() => {
    const handleImported = (event: Event) => {
      const detail = (
        event as CustomEvent<{ kind?: string; id?: string }>
      ).detail;
      if (detail?.kind !== 'monster') return;
      setMonsters(loadMonsters());
    };
    window.addEventListener('mini-d6:data-imported', handleImported);
    return () =>
      window.removeEventListener('mini-d6:data-imported', handleImported);
  }, []);

  const tier = getMonsterTier(draft.tierId);
  const warnings = useMemo(
    () => validateMonster(draftToMonster(draft)),
    [draft]
  );

  const encounterInputs = monsters
    .map((monster) => ({
      monster,
      count: Math.max(0, Number(counts[monster.id]) || 0),
    }))
    .filter((input) => input.count > 0);

  const encounter = useMemo(
    () => calculateEncounter(partySize, partyLevel, encounterInputs),
    [partySize, partyLevel, encounterInputs]
  );

  const filteredMonsters = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = monsters.filter((monster) => {
      if (
        term &&
        !monster.name.toLowerCase().includes(term) &&
        !monster.type.toLowerCase().includes(term)
      ) {
        return false;
      }
      if (filterType && monster.type !== filterType) return false;
      if (filterTier && monster.tierId !== filterTier) return false;
      return true;
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) =>
        a.name.localeCompare(b.name, 'pt-BR')
      );
    }
    if (sortBy === 'level') {
      return [...list].sort(
        (a, b) =>
          a.level - b.level || a.name.localeCompare(b.name, 'pt-BR')
      );
    }
    return list;
  }, [monsters, search, filterType, filterTier, sortBy]);

  const updateDraft = (patch: Partial<MonsterDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleTierChange = (tierId: string) => {
    const nextTier = getMonsterTier(tierId);
    updateDraft({
      tierId: nextTier.id,
      level: nextTier.levelMin,
      atk: nextTier.atk,
      xp: nextTier.xpMin,
    });
  };

  const handleGenerate = () => {
    const suggestion = suggestMonster(draft.tierId);
    setDraft((prev) => ({ ...prev, ...suggestion }));
    setFeedback('Valores sugeridos pelo Gerador de Monstros Express.');
    window.setTimeout(() => setFeedback(''), 3500);
  };

  const handleRecalculateDefense = () => {
    const def = draft.level === 1 ? draft.corpo + 3 : draft.corpo + 5;
    updateDraft({ def, mag: def + 1 });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setFeedback('Dê um nome ao monstro antes de salvar.');
      return;
    }

    const existing = editingId
      ? monsters.find((monster) => monster.id === editingId)
      : undefined;
    const monster = draftToMonster(
      draft,
      editingId ?? crypto.randomUUID(),
      existing?.createdAt
    );

    const nextMonsters = editingId
      ? monsters.map((item) => (item.id === editingId ? monster : item))
      : [monster, ...monsters];

    setMonsters(nextMonsters);
    saveMonsters(nextMonsters);
    setFeedback(
      editingId
        ? `Monstro "${monster.name}" atualizado.`
        : `Monstro "${monster.name}" criado e salvo no navegador.`
    );
    setDraft(emptyDraft());
    setEditingId(null);
    window.setTimeout(() => setFeedback(''), 4000);
  };

  const handleEdit = (monster: CustomMonster) => {
    setDraft({ ...monster, id: monster.id });
    setEditingId(monster.id);
    setFeedback(`Editando "${monster.name}".`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicate = (monster: CustomMonster) => {
    const copy: CustomMonster = {
      ...monster,
      id: crypto.randomUUID(),
      name: `${monster.name} (Cópia)`,
      createdAt: new Date().toISOString(),
    };
    const nextMonsters = [copy, ...monsters];
    setMonsters(nextMonsters);
    saveMonsters(nextMonsters);
    setFeedback(`"${monster.name}" duplicado.`);
    window.setTimeout(() => setFeedback(''), 3000);
  };

  const handleDelete = (monster: CustomMonster) => {
    if (!window.confirm(`Excluir o monstro "${monster.name}"?`)) return;
    const nextMonsters = monsters.filter((item) => item.id !== monster.id);
    setMonsters(nextMonsters);
    saveMonsters(nextMonsters);
    setCounts((prev) => {
      const next = { ...prev };
      delete next[monster.id];
      return next;
    });
    setFeedback(`"${monster.name}" excluído.`);
    window.setTimeout(() => setFeedback(''), 3000);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(monsters, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bestiario-mini-d6.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const imported = Array.isArray(parsed) ? parsed : [parsed];
        const normalized = imported
          .map((raw) => normalizeMonster(raw))
          .filter((monster): monster is CustomMonster => monster !== null);

        if (normalized.length === 0) {
          setFeedback('Nenhum monstro válido encontrado no arquivo.');
          return;
        }

        const nextMonsters = [...normalized, ...monsters];
        setMonsters(nextMonsters);
        saveMonsters(nextMonsters);
        setFeedback(`${normalized.length} monstro(s) importado(s).`);
      } catch {
        setFeedback('Arquivo JSON inválido.');
      }
      window.setTimeout(() => setFeedback(''), 4000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportShare = (payload: SharePayload) => {
    if (payload.kind !== 'monster') return;
    const imported = payload.data as CustomMonster;
    const next: CustomMonster = {
      ...imported,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const nextMonsters = [next, ...monsters];
    setMonsters(nextMonsters);
    saveMonsters(nextMonsters);
    setShowShareImport(false);
    setFeedback(`Monstro "${next.name}" importado.`);
    window.setTimeout(() => setFeedback(''), 4000);
  };

  const handleResetForm = () => {
    setDraft(emptyDraft());
    setEditingId(null);
    setFeedback('');
  };

  const handleRollAttack = (monster: CustomMonster) => {
    const attrLabel =
      monster.attackAttr === 'mente'
        ? 'Mente'
        : monster.attackAttr === 'espirito'
          ? 'Espírito'
          : 'Corpo';
    const attrValue =
      monster.attackAttr === 'mente'
        ? monster.mente
        : monster.attackAttr === 'espirito'
          ? monster.espirito
          : monster.corpo;
    const dice = [rollDie(6), rollDie(6), rollDie(6)];
    setMonsterRoll({
      monster: monster.name,
      title: 'Ataque',
      dice,
      total: dice.reduce((sum, die) => sum + die, 0) + attrValue,
      detail: `3d6 + ${attrLabel} (${attrValue})`,
    });
  };

  const handleRollDamage = (monster: CustomMonster) => {
    const result = rollDiceExpression(monster.atk);
    setMonsterRoll({
      monster: monster.name,
      title: 'Dano',
      dice: result?.dice ?? [],
      total: result?.total ?? 0,
      detail: result
        ? `${result.label} (${monster.atk})`
        : `Dano especial: ${monster.atk || 'role manualmente'}`,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="no-print border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-600/20 text-rose-400">
            <Skull className="h-6 w-6" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-100">
              Criador de Monstros
              <span className="rounded-full border border-rose-500/40 bg-rose-500/20 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                Bestiário da campanha
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Use o Gerador de Monstros Express para criar criaturas dentro das
              faixas do manual. Os monstros ficam salvos no navegador e podem
              ser impressos ou usados na calculadora de encontros.
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="no-print mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-300">
          <Dices className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Formulário */}
        <form
          onSubmit={handleSubmit}
          className="no-print lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
              <Plus className="h-4 w-4 text-rose-400" />
              {editingId ? 'Editar Monstro' : 'Novo Monstro'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={handleResetForm}
                className="text-[11px] font-semibold text-slate-400 hover:text-slate-200"
              >
                Cancelar edição
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              Nome do Monstro *
            </label>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) => updateDraft({ name: e.target.value })}
              placeholder="Ex: Hidra do Pântano"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Tipo
              </label>
              <select
                value={draft.type}
                onChange={(e) => updateDraft({ type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
              >
                {MONSTER_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Papel
              </label>
              <select
                value={draft.role}
                onChange={(e) =>
                  updateDraft({ role: e.target.value as MonsterRole })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
              >
                <option value="comum">Comum</option>
                <option value="chefe">Chefe</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Tier / Desafio
              </label>
              <select
                value={draft.tierId}
                onChange={(e) => handleTierChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
              >
                {MONSTER_TIERS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Nível
              </label>
              <input
                type="number"
                min={1}
                max={15}
                value={draft.level}
                onChange={(e) =>
                  updateDraft({ level: Math.max(1, Number(e.target.value)) })
                }
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs font-bold text-slate-100 focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-[11px] text-slate-400">
            <span className="font-semibold text-slate-300">{tier.label}:</span>{' '}
            Atrib. {tier.attrMin}–{tier.attrMax} • PV {tier.pvMin}–{tier.pvMax} •
            Def {tier.defMin}–{tier.defMax} • Res {tier.resMin}–{tier.resMax} •{' '}
            {tier.xpLabel}
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-600/50 bg-rose-950/40 px-3 py-2 text-xs font-bold text-rose-200 transition-colors hover:bg-rose-900/50"
          >
            <Dices className="h-4 w-4" /> Gerar valores do nível
          </button>

          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'corpo' as const, label: 'Corpo' },
              { key: 'mente' as const, label: 'Mente' },
              { key: 'espirito' as const, label: 'Espírito' },
            ].map((attr) => (
              <div key={attr.key}>
                <label className="block text-[11px] font-semibold text-slate-400">
                  {attr.label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={draft[attr.key]}
                  onChange={(e) =>
                    updateDraft({ [attr.key]: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-center text-xs font-bold text-slate-100"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'pv' as const, label: 'PV', min: 1 },
              { key: 'def' as const, label: 'Defesa', min: 0 },
              { key: 'mag' as const, label: 'Defesa Mágica', min: 0 },
              { key: 'res' as const, label: 'Resistência', min: 0 },
              { key: 'xp' as const, label: 'XP', min: 0 },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] font-semibold text-slate-400">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={field.min}
                  value={draft[field.key]}
                  onChange={(e) =>
                    updateDraft({ [field.key]: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-center text-xs font-bold text-slate-100"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400">
              Ataque / Dano (Atk)
            </label>
            <input
              type="text"
              value={draft.atk}
              onChange={(e) => updateDraft({ atk: e.target.value })}
              placeholder="Ex: 2d6 + 4"
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400">
                Atributo de Ataque
              </label>
              <select
                value={draft.attackAttr}
                onChange={(e) =>
                  updateDraft({
                    attackAttr: e.target.value as MonsterAttackAttr,
                  })
                }
                className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
              >
                <option value="corpo">Corpo</option>
                <option value="mente">Mente</option>
                <option value="espirito">Espírito</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400">
                Alcance
              </label>
              <select
                value={draft.range}
                onChange={(e) =>
                  updateDraft({ range: e.target.value as MonsterRange })
                }
                className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-100"
              >
                {MONSTER_RANGES.map((range) => (
                  <option key={range.id} value={range.id}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400">
                Ataques por turno
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={draft.multiattack}
                onChange={(e) =>
                  updateDraft({
                    multiattack: Math.max(1, Number(e.target.value)),
                  })
                }
                className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-center text-xs font-bold text-slate-100"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={handleRecalculateDefense}
                className="flex w-full items-center justify-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
                title="Recalcula Def = Corpo + 5 e Mág = Def + 1"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Recalcular Def/Mág
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              Descrição / Lore
            </label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => updateDraft({ description: e.target.value })}
              placeholder="Aparência, comportamento, habitat..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              Especial
            </label>
            <textarea
              rows={2}
              value={draft.special}
              onChange={(e) => updateDraft({ special: e.target.value })}
              placeholder="Ex: uma vez por combate, testa Espírito ou fica Amedrontado..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Loot
              </label>
              <button
                type="button"
                onClick={() =>
                  updateDraft({ loot: suggestLoot(draft.level, draft.role) })
                }
                className="text-[10px] font-semibold text-amber-400 hover:text-amber-300"
              >
                Sugerir pelo nível
              </button>
            </div>
            <input
              type="text"
              value={draft.loot}
              onChange={(e) => updateDraft({ loot: e.target.value })}
              placeholder="Ex: 1d6 × 25 PO"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400">
              Anotações do mestre
            </label>
            <textarea
              rows={2}
              value={draft.notes}
              onChange={(e) => updateDraft({ notes: e.target.value })}
              placeholder="Táticas, ganchos, variantes..."
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:outline-none"
            />
          </div>

          {warnings.length > 0 && (
            <div className="rounded-lg border border-amber-600/40 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" /> Fora da faixa do tier
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow transition-colors hover:bg-rose-500"
          >
            <Plus className="h-4 w-4" />
            {editingId ? 'Salvar Alterações' : 'Criar Monstro'}
          </button>
        </form>

        {/* Lista + calculadora */}
        <div className="lg:col-span-7 space-y-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
              <Skull className="h-4 w-4 text-rose-400" /> Monstros criados (
              {filteredMonsters.length}
              {filteredMonsters.length !== monsters.length
                ? ` de ${monsters.length}`
                : ''}
              )
            </h3>
            <div className="no-print flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleExport}
                disabled={monsters.length === 0}
                className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" /> Exportar
              </button>
              <label className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700">
                <Upload className="h-3.5 w-3.5" /> Importar
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setShowShareImport(true)}
                className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-700"
              >
                <Link2 className="h-3.5 w-3.5" /> Importar link
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                disabled={monsters.length === 0}
                className="flex items-center gap-1 rounded border border-emerald-700/60 bg-emerald-950/50 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-900/50 disabled:opacity-40"
              >
                <Printer className="h-3.5 w-3.5" /> Imprimir cards
              </button>
            </div>
          </div>

          <div className="no-print grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome ou tipo..."
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-rose-500 focus:outline-none"
            />
            <select
              value={filterType}
              onChange={(event) => setFilterType(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
            >
              <option value="">Todos os tipos</option>
              {MONSTER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <select
              value={filterTier}
              onChange={(event) => setFilterTier(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
            >
              <option value="">Todos os tiers</option>
              {MONSTER_TIERS.map((tierItem) => (
                <option key={tierItem.id} value={tierItem.id}>
                  {tierItem.label}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value as 'recent' | 'name' | 'level'
                )
              }
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-100 focus:border-rose-500 focus:outline-none"
            >
              <option value="recent">Mais recentes</option>
              <option value="name">Nome A–Z</option>
              <option value="level">Nível</option>
            </select>
          </div>

          {(search || filterType || filterTier || sortBy !== 'recent') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterType('');
                setFilterTier('');
                setSortBy('recent');
              }}
              className="no-print text-left text-[11px] font-semibold text-rose-300 hover:text-rose-200"
            >
              Limpar filtros
            </button>
          )}

          <h1 className="hidden text-xl font-bold text-black print:block">
            Bestiário da Campanha — Mini-d6
          </h1>

          {monsters.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-8 text-center text-slate-400">
              <Skull className="mx-auto mb-2 h-8 w-8 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">
                Nenhum monstro criado ainda.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Preencha o formulário ou use “Gerar valores do nível” para
                começar.
              </p>
            </div>
          ) : filteredMonsters.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-8 text-center text-slate-400">
              <Skull className="mx-auto mb-2 h-8 w-8 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">
                Nenhum monstro encontrado.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ajuste a busca ou limpe os filtros.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredMonsters.map((monster) => {
                const monsterWarnings = validateMonster(monster);
                const monsterTier = getMonsterTier(monster.tierId);
                const rangeLabel =
                  MONSTER_RANGES.find((range) => range.id === monster.range)
                    ?.label ?? monster.range;

                return (
                  <div
                    key={monster.id}
                    className="print-monster-card rounded-xl border border-rose-900/30 bg-slate-900/60 p-4 transition-colors hover:border-rose-700/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-100">
                            {monster.name}
                          </span>
                          <span className="rounded border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                            {monster.type}
                          </span>
                          <span className="rounded border border-slate-600/60 bg-slate-800/60 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                            {monsterTier.label} • Nv {monster.level}
                          </span>
                          {monster.role === 'chefe' && (
                            <span className="rounded border border-amber-500/40 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                              Chefe
                            </span>
                          )}
                          {monster.authorSignature && (
                            <span className="rounded border border-slate-600/60 bg-slate-800/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-300">
                              {monster.authorSignature}
                            </span>
                          )}
                          {monsterWarnings.length > 0 && (
                            <span
                              className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300"
                              title={monsterWarnings.join(' ')}
                            >
                              fora da faixa
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          {monster.description || 'Sem descrição.'}
                        </p>
                      </div>

                      <div className="no-print flex shrink-0 items-center gap-1">
                        {monster.authorSignature && (
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(monster)}
                            className={`rounded border px-1.5 py-1 text-[10px] font-semibold transition-colors ${
                              monster.visibility === 'public'
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                                : 'border-slate-600/60 bg-slate-800/60 text-slate-400 hover:bg-slate-800'
                            }`}
                            title="Quem pode ver no catálogo"
                          >
                            {monster.visibility === 'public' ? 'Público' : 'Privado'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShareMonster(monster)}
                          className="rounded p-1 text-violet-300 hover:bg-violet-950/60 hover:text-violet-200"
                          title="Compartilhar monstro"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(monster)}
                          className="rounded px-1.5 py-1 text-[10px] font-semibold text-sky-300 hover:bg-sky-950/60"
                          title="Editar"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(monster)}
                          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                          title="Duplicar"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(monster)}
                          className="rounded p-1 text-slate-500 hover:bg-rose-950/50 hover:text-rose-400"
                          title="Excluir"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 rounded border border-slate-800 bg-slate-950/70 p-2 text-[11px] text-slate-300 sm:grid-cols-4">
                      <span>
                        <strong className="text-slate-400">PV:</strong> {monster.pv}
                      </span>
                      <span>
                        <strong className="text-slate-400">Def:</strong>{' '}
                        {monster.def} / <strong className="text-slate-400">Mág:</strong>{' '}
                        {monster.mag}
                      </span>
                      <span>
                        <strong className="text-slate-400">Res:</strong>{' '}
                        {monster.res}
                      </span>
                      <span>
                        <strong className="text-slate-400">XP:</strong>{' '}
                        {monster.xp}
                      </span>
                      <span className="col-span-2 sm:col-span-4">
                        <strong className="text-slate-400">Atributos:</strong>{' '}
                        Corpo {monster.corpo} | Mente {monster.mente} | Espírito{' '}
                        {monster.espirito}
                      </span>
                      <span className="col-span-2 sm:col-span-4">
                        <strong className="text-slate-400">Atk:</strong>{' '}
                        {monster.atk} • {monster.multiattack} ataque(s) •{' '}
                        {rangeLabel}
                      </span>
                    </div>

                    <div className="no-print mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleRollAttack(monster)}
                        className="flex items-center gap-1 rounded border border-sky-700/60 bg-sky-950/40 px-2 py-1 text-[10px] font-semibold text-sky-300 hover:bg-sky-900/50"
                      >
                        <Dices className="h-3 w-3" /> Ataque 3d6+
                        {monster.attackAttr === 'mente'
                          ? 'Mente'
                          : monster.attackAttr === 'espirito'
                            ? 'Esp.'
                            : 'Corpo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRollDamage(monster)}
                        className="flex items-center gap-1 rounded border border-rose-700/60 bg-rose-950/40 px-2 py-1 text-[10px] font-semibold text-rose-300 hover:bg-rose-900/50"
                      >
                        <Dices className="h-3 w-3" /> Dano
                      </button>
                    </div>

                    {monster.special && (
                      <p className="mt-2 text-[11px] text-slate-300">
                        <strong className="text-sky-300">Especial:</strong>{' '}
                        {monster.special}
                      </p>
                    )}
                    {monster.loot && (
                      <p className="mt-1 text-[11px] text-slate-400">
                        <strong className="text-amber-300">Loot:</strong>{' '}
                        {monster.loot}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Calculadora de encontro */}
          <div className="no-print rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-300">
              <Users className="h-4 w-4 text-sky-400" /> Calculadora de Encontro
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Orçamento do manual: 1 monstro = fácil, 2 = médio, 3–4 = difícil,
              5+ = mortal. Monstros um nível acima contam como 2; um abaixo,
              como 1/2. Cada ataque extra conta como um monstro.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400">
                  Personagens no grupo
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={partySize}
                  onChange={(e) =>
                    setPartySize(Math.max(1, Number(e.target.value)))
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-center text-xs font-bold text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400">
                  Nível do grupo
                </label>
                <input
                  type="number"
                  min={1}
                  max={15}
                  value={partyLevel}
                  onChange={(e) =>
                    setPartyLevel(Math.max(1, Number(e.target.value)))
                  }
                  className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-center text-xs font-bold text-slate-100"
                />
              </div>
            </div>

            {monsters.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                Crie monstros para montar um encontro.
              </p>
            ) : (
              <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto pr-1">
                {monsters.map((monster) => (
                  <div
                    key={monster.id}
                    className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-slate-950/60 px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="truncate font-semibold text-slate-200">
                        {monster.name}
                      </span>
                      <span className="ml-2 text-[10px] text-slate-500">
                        Nv {monster.level} • {monster.xp} XP
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={counts[monster.id] ?? 0}
                      onChange={(e) =>
                        setCounts((prev) => ({
                          ...prev,
                          [monster.id]: Math.max(0, Number(e.target.value)),
                        }))
                      }
                      className="w-14 rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-center text-xs font-bold text-slate-100"
                      title="Quantidade no encontro"
                    />
                  </div>
                ))}
              </div>
            )}

            <div
              className={`mt-3 rounded-lg border p-3 ${
                difficultyColor[encounter.difficulty]
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  {encounter.difficulty}
                </span>
                <span className="text-xs">
                  {encounter.effectiveCount} monstro(s) efetivo(s) •{' '}
                  {encounter.xpPerPlayer} XP por jogador
                </span>
              </div>
              {encounter.notes.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] opacity-90">
                  {encounter.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="no-print rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs text-slate-400">
            <div className="flex items-center gap-2 font-semibold text-slate-300">
              <Swords className="h-4 w-4 text-rose-400" /> Como o manual calcula
            </div>
            <p className="mt-1">
              A defesa física de uma criatura é <strong>Def</strong>; a mágica é{' '}
              <strong>Mág</strong> (ou <strong>Def + 1</strong> quando ausente).
              O ataque é <code>3d6 + atributo principal</code> contra a Defesa,
              e o valor de <strong>Atk</strong> já inclui o atributo. O XP é
              concedido a cada jogador presente.
            </p>
          </div>
        </div>
      </div>

      {monsterRoll && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setMonsterRoll(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-lg font-bold text-slate-100">
                  {monsterRoll.monster}
                </h4>
                <p className="text-xs text-slate-400">
                  {monsterRoll.title} • {monsterRoll.detail}
                </p>
              </div>
              <button
                onClick={() => setMonsterRoll(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 flex flex-col items-center gap-4">
              {monsterRoll.dice.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {monsterRoll.dice.map((die, index) => (
                    <span
                      key={index}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-emerald-600/60 bg-slate-800 text-lg font-extrabold text-white"
                    >
                      {die}
                    </span>
                  ))}
                </div>
              )}
              {monsterRoll.dice.length > 0 ? (
                <p className="text-center text-sm font-semibold text-slate-200">
                  Total:{' '}
                  <strong className="text-emerald-300">
                    {monsterRoll.total}
                  </strong>
                </p>
              ) : (
                <p className="text-center text-xs font-semibold text-amber-300">
                  Sem expressão de dados; role o dano manualmente.
                </p>
              )}
              <button
                onClick={() => setMonsterRoll(null)}
                className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {shareMonster && (
        <ShareModal
          payload={{ v: 1, kind: 'monster', data: shareMonster }}
          onClose={() => setShareMonster(null)}
        />
      )}

      {showShareImport && (
        <ShareImportModal
          expectedKind="monster"
          onConfirm={handleImportShare}
          onClose={() => setShowShareImport(false)}
        />
      )}
    </div>
  );
}
