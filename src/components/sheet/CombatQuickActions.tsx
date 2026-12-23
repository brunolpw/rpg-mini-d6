

import { InfoHint } from '../ui/InfoHint';
import type { Character } from './model';
import { useSheet } from './context';
import { weaponAttackProfile } from '../../shared/weapons';

export function CombatQuickActions() {
  const { active, classPowers, selectedPowerIdx, setSelectedPowerIdx, updateActive, handleRollAttribute, totalCorpo, totalMente, totalEspirito, naturalPhysRes, naturalMagicRes, totalPhysRes, totalMagicRes, setCombatLog, incomingDamage, setIncomingDamage, damageType, setDamageType, applyDamage, damagePreview, lastDamage, undoDamage, combatLog } = useSheet();

  return (
    <>
      {/* Resolução Rápida de Combate (Magia/PP & Dano Recebido) */}
      <div className="no-print mb-6 grid gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-sky-400">
            Usar Poder / Magia / Ataque (Consome PP & Rola)
            <InfoHint term="pp" />
          </span>
          <div className="flex items-center gap-2">
            <select
              id="combat-power-select"
              aria-label="Poder, magia ou arma para atacar"
              value={selectedPowerIdx}
              onChange={(e) => setSelectedPowerIdx(Number(e.target.value))}
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value={-1}>
                Arma Principal: {active.weaponMain || 'Desarmado (Corpo)'}
              </option>
              {active.weaponSec &&
                active.weaponSec !== 'Ocupada (Arma de 2 Mãos)' && (
                  <option value={-2}>
                    Arma Secundária: {active.weaponSec}
                  </option>
                )}
              {active.powers.map((p, idx) => (
                <option key={idx} value={idx}>
                  {p.name ? `${p.name} (${p.pp || 0} PP)` : `Slot ${idx + 1} (vazio)`}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (selectedPowerIdx === -1) {
                  const weaponLabel = active.weaponMain || 'Ataque Desarmado';
                  const profile = weaponAttackProfile(
                    active.weaponMain,
                    active.backpackItems,
                    {
                      corpo: totalCorpo,
                      mente: totalMente,
                      espirito: totalEspirito,
                    }
                  );
                  handleRollAttribute(`Ataque (${weaponLabel})`, profile.total);
                  setCombatLog(
                    `Atacou com ${weaponLabel} (3d6 + ${profile.label} ${profile.total}).`
                  );
                  return;
                }
                if (selectedPowerIdx === -2) {
                  const profile = weaponAttackProfile(
                    active.weaponSec,
                    active.backpackItems,
                    {
                      corpo: totalCorpo,
                      mente: totalMente,
                      espirito: totalEspirito,
                    }
                  );
                  handleRollAttribute(
                    `Ataque (${active.weaponSec})`,
                    profile.total
                  );
                  setCombatLog(
                    `Atacou com ${active.weaponSec} (3d6 + ${profile.label} ${profile.total}).`
                  );
                  return;
                }
                const p = active.powers[selectedPowerIdx];
                if (!p || !p.name) return;
                const cost = Math.max(0, Number(p.pp) || 0);
                if (active.ppCurrent < cost) {
                  setCombatLog(`PP insuficiente para ${p.name} (custa ${cost} PP).`);
                  return;
                }
                const info = (classPowers[active.classId] ?? []).find(
                  (power) =>
                    power.name.toLowerCase() === p.name.trim().toLowerCase()
                );
                const levelText =
                  p.level === 1
                    ? info?.level1
                    : p.level === 2
                      ? info?.level2
                      : info?.level3;
                const usesConcentration = /concentra/i.test(
                  `${info?.effect ?? ''} ${levelText ?? ''}`
                );
                const patch: Partial<Character> = {
                  ppCurrent: active.ppCurrent - cost,
                };
                if (usesConcentration) {
                  patch.concentration = { name: p.name };
                }
                updateActive(patch);
                handleRollAttribute(p.name, totalEspirito);
                setCombatLog(
                  `Usou ${p.name} (-${cost} PP) • Rolagem 3d6 + Espírito.${
                    usesConcentration ? ' • Concentração ativa.' : ''
                  }`
                );
              }}
              className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
            >
              Atacar / Conjurar
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-rose-400">
            Dano Recebido (Calcula Res. Física / Elementos)
            <InfoHint term="resistencia" />
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="damage-input"
              aria-label="Dano recebido"
              type="number"
              min={0}
              value={incomingDamage}
              onChange={(e) => setIncomingDamage(Math.max(0, Number(e.target.value)))}
              placeholder="Dano"
              className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-center text-xs font-bold text-slate-100"
            />
            <select
              aria-label="Tipo de dano recebido"
              value={damageType}
              onChange={(e) =>
                setDamageType(
                  e.target.value as
                    | 'fisico'
                    | 'elemental'
                    | 'mistico'
                    | 'psiquico'
                    | 'radiante'
                )
              }
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
            >
              <option value="fisico">
                Físico (Res. Física -{totalPhysRes})
              </option>
              <option value="elemental">
                Elemental (Res. Mágica -{totalMagicRes})
              </option>
              <option value="mistico">
                Místico (Res. Mágica -{totalMagicRes})
              </option>
              <option value="psiquico">
                Psíquico (metade da Res. Mágica -
                {Math.floor(totalMagicRes / 2)})
              </option>
              <option value="radiante">
                Radiante (metade da Res. Mágica -
                {Math.floor(totalMagicRes / 2)})
              </option>
            </select>
            <button
              type="button"
              onClick={applyDamage}
              disabled={incomingDamage <= 0}
              className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-40"
            >
              Aplicar Dano
            </button>
            {lastDamage && (
              <button
                type="button"
                onClick={undoDamage}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Desfazer
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-400">
            <span>
              Dano final:{' '}
              <strong className="text-rose-300">{damagePreview.final}</strong>
            </span>
            <span>Mínimo: {damagePreview.minimum}</span>
            <span>Redução: {damagePreview.reduction}</span>
          </div>
          <p className="text-[10px] text-slate-400">
            Dano mínimo: 1, exceto imunidades. Psíquico e Radiante ignoram
            armadura física. Natural: +{naturalPhysRes} Físico (Corpo ÷ 4) e
            +{naturalMagicRes} Mágico (Espírito ÷ 4); some com a resistência
            base.
          </p>
        </div>

        {combatLog && (
          <div className="md:col-span-2 rounded-md border border-slate-800 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-300">
            {combatLog}
          </div>
        )}
      </div>
    </>
  );
}
