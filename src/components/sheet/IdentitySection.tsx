import { AlertTriangle, Lock } from 'lucide-react';
import { CLASSES, RACES } from '../../data/gameData';
import { getInitialPowersCount, type PowerSlot } from './model';
import { CREATION_PP_BONUS, CREATION_PV_BONUS } from '../../shared/rules';

import { InfoHint } from '../ui/InfoHint';
import { useSheet } from './context';

export function IdentitySection() {
  const { active, updateActive, selectedRace, selectedClass, blankPrint, printDataHidden } = useSheet();

  return (
    <>
        {/* Cabeçalho */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Nome do Personagem
            </label>
            <input
              type="text"
              aria-label="Nome do personagem"
              value={blankPrint ? '' : active.name}
              onChange={(e) => updateActive({ name: e.target.value })}
              className="print-input mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-lg font-bold text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 sm:w-72">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                Nível
              </label>
              <input
                type="number"
                aria-label="Nível"
                min={1}
                max={15}
                value={printDataHidden ? '' : active.level}
                onChange={(e) =>
                  updateActive({ level: Math.max(1, Number(e.target.value)) })
                }
                className="print-input mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-center font-bold text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                XP
              </label>
              <input
                type="number"
                aria-label="Experiência (XP)"
                min={0}
                value={printDataHidden ? '' : active.xp}
                onChange={(e) =>
                  updateActive({ xp: Math.max(0, Number(e.target.value)) })
                }
                className="print-input mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-center text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-400">
                PO
              </label>
              <input
                type="number"
                aria-label="Pontos de Ouro (PO)"
                min={0}
                value={printDataHidden ? '' : active.gold}
                onChange={(e) =>
                  updateActive({ gold: Math.max(0, Number(e.target.value)) })
                }
                className="print-input mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-center text-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Raça e Classe */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <label className="block text-xs font-semibold uppercase text-slate-400">
                  Raça
                </label>
                <InfoHint term="raca" />
              </span>
              {!printDataHidden && active.isLocked && (
                <span className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                  <Lock className="h-3 w-3 text-slate-500" /> Travado
                </span>
              )}
            </div>
            <select
              aria-label="Raça"
              disabled={!printDataHidden && active.isLocked}
              value={blankPrint ? '' : active.raceId}
              onChange={(e) => {
                const nextRaceId = e.target.value;
                const hasSelectedPowers = active.powers.some((p) => p.name.trim() !== '');
                if (hasSelectedPowers) {
                  const confirmChange = window.confirm(
                    'Você já possui poderes selecionados. Mudar a raça pode alterar o bônus de poderes (ex: Elfo). Deseja continuar?'
                  );
                  if (!confirmChange) return;
                }
                const targetSlots = getInitialPowersCount(active.classId, nextRaceId);
                let nextPowers = [...active.powers];
                if (nextPowers.length < targetSlots) {
                  while (nextPowers.length < targetSlots) {
                    nextPowers.push({ name: '', level: 1, pp: '0', notes: '' });
                  }
                }
                updateActive({ raceId: nextRaceId, powers: nextPowers });
              }}
              className={`print-input mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-100 ${
                active.isLocked && !printDataHidden ? 'cursor-not-allowed opacity-80' : ''
              }`}
            >
              {blankPrint ? (
                <option value=""> </option>
              ) : printDataHidden ? (
                <option value={active.raceId}>{selectedRace.name}</option>
              ) : (
                RACES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))
              )}
            </select>
            {!printDataHidden && (
              <>
                <p className="mt-1.5 text-xs text-slate-300">
                  {selectedRace.description}
                </p>
                <div className="mt-2 rounded bg-amber-950/40 border border-amber-800/40 p-2 text-xs">
                  <span className="font-bold text-amber-300">
                    Traço Racial ({selectedRace.traitName}):
                  </span>{' '}
                  <span className="text-slate-300">{selectedRace.trait}</span>
                </div>
              </>
            )}
          </div>

          <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <label className="block text-xs font-semibold uppercase text-slate-400">
                  Classe
                </label>
                <InfoHint term="classe" />
              </span>
              {!printDataHidden && (active.isLocked ? (
                <span className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                  <Lock className="h-3 w-3 text-slate-500" /> Travado
                </span>
              ) : active.powers.some((p) => p.name.trim() !== '') ? (
                <span className="flex items-center gap-1 text-[10px] text-amber-400 font-semibold">
                  <AlertTriangle className="h-3 w-3 text-amber-400" /> Poder selecionado
                </span>
              ) : null)}
            </div>
            <select
              aria-label="Classe"
              disabled={!printDataHidden && active.isLocked}
              value={blankPrint ? '' : active.classId}
              onChange={(e) => {
                const nextClassId = e.target.value;
                const hasSelectedPowers = active.powers.some((p) => p.name.trim() !== '');
                if (hasSelectedPowers) {
                  const confirmChange = window.confirm(
                    'Você já possui poderes selecionados desta classe. Ao mudar a classe, os poderes anteriores serão redefinidos. Deseja continuar?'
                  );
                  if (!confirmChange) return;
                }
                const targetSlots = getInitialPowersCount(nextClassId, active.raceId);
                const nextPowers: PowerSlot[] = Array.from({ length: targetSlots }, () => ({
                  name: '',
                  level: 1,
                  pp: '0',
                  notes: '',
                }));
                updateActive({ classId: nextClassId, powers: nextPowers });
              }}
              className={`print-input mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm font-semibold text-slate-100 ${
                active.isLocked && !printDataHidden ? 'cursor-not-allowed opacity-80' : ''
              }`}
            >
              {blankPrint ? (
                <option value=""> </option>
              ) : printDataHidden ? (
                <option value={active.classId}>
                  {selectedClass.name} — {selectedClass.style}
                </option>
              ) : (
                CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.style}
                  </option>
                ))
              )}
            </select>
            {!printDataHidden && (
              <>
                <p className="mt-1.5 text-xs text-slate-300">
                  {selectedClass.description}
                </p>
                <div className="mt-2 rounded bg-indigo-950/50 border border-indigo-800/50 p-2 text-xs">
                  <span className="font-bold text-indigo-300">
                    Passiva Natural ({selectedClass.naturalTraitName}):
                  </span>{' '}
                  <span className="text-slate-300">{selectedClass.naturalTrait}</span>
                </div>
                <p className="mt-2 text-[11px] text-slate-400">
                  Modificadores: Corpo ({selectedClass.baseMod.corpo >= 0 ? '+' : ''}
                  {selectedClass.baseMod.corpo}), Mente (
                  {selectedClass.baseMod.mente >= 0 ? '+' : ''}
                  {selectedClass.baseMod.mente}), Espírito (
                  {selectedClass.baseMod.espirito >= 0 ? '+' : ''}
                  {selectedClass.baseMod.espirito}) | PV: {selectedClass.pvFormula} +{' '}
                  {CREATION_PV_BONUS} de criação | PP: {selectedClass.ppFormula} +{' '}
                  {CREATION_PP_BONUS} de criação | Poderes Iniciais:{' '}
                  {getInitialPowersCount(selectedClass.id, selectedRace.id)}
                </p>
              </>
            )}
          </div>
        </div>
    </>
  );
}
