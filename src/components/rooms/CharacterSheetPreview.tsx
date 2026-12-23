import { useEffect, useState } from 'react';
import { Loader2, Shield, Sparkles, X } from 'lucide-react';
import { CLASSES, RACES } from '../../data/gameData';
import { ApiError } from '../../api/http';
import { getSharedSheet, type SheetSnapshot } from '../../api/rooms';
import { computeSheetDefenses } from '../../shared/equipment';
import { migrateCharacterSheet } from '../../shared/sheetMigration';

interface CharacterSheetPreviewProps {
  code: string;
  characterId: string;
  fallbackName: string;
  onClose: () => void;
}

function labelRace(id?: string): string {
  return RACES.find((race) => race.id === id)?.name ?? id ?? '—';
}

function labelClass(id?: string): string {
  return CLASSES.find((cls) => cls.id === id)?.name ?? id ?? '—';
}

function num(value: number | undefined): number {
  return Number.isFinite(value) ? Number(value) : 0;
}

function signed(value: number): string {
  return `${value >= 0 ? '+' : ''}${value}`;
}

export function CharacterSheetPreview({
  code,
  characterId,
  fallbackName,
  onClose,
}: CharacterSheetPreviewProps) {
  const [sheet, setSheet] = useState<{
    name: string;
    data: SheetSnapshot;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getSharedSheet(code, characterId)
      .then((response) => {
        if (alive) setSheet(response.character);
      })
      .catch((loadError) => {
        if (alive) {
          setError(
            loadError instanceof ApiError
              ? loadError.message
              : 'Não foi possível carregar a ficha.'
          );
        }
      });
    return () => {
      alive = false;
    };
  }, [code, characterId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const data = sheet?.data
    ? (migrateCharacterSheet(sheet.data) as SheetSnapshot)
    : undefined;
  const defenses = data ? computeSheetDefenses(data) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/85 px-3 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-400">
              Ficha compartilhada
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-100">
              {sheet?.name ?? fallbackName}
            </h2>
            {data && (
              <p className="text-xs text-slate-400">
                Nv {num(data.level) || 1} · {labelRace(data.raceId)} ·{' '}
                {labelClass(data.classId)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        {!sheet && !error && (
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando ficha…
          </p>
        )}

        {data && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(['corpo', 'mente', 'espirito'] as const).map((attr) => (
                <div
                  key={attr}
                  className="rounded-lg border border-slate-800 bg-slate-950/50 px-2 py-2 text-center"
                >
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">
                    {attr}
                  </p>
                  <p className="text-lg font-bold text-slate-100">
                    {num(data[attr])}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2">
                <p className="text-slate-500">PV</p>
                <p className="font-mono text-slate-100">
                  {num(data.pvCurrent)}/{num(data.pvMax)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2">
                <p className="text-slate-500">PP</p>
                <p className="font-mono text-slate-100">
                  {num(data.ppCurrent)}/{num(data.ppMax)}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2">
                <p className="text-slate-500">Defesa</p>
                <p className="font-mono text-slate-100">
                  {defenses?.defense ?? 10}
                </p>
                {defenses && (
                  <p className="text-[10px] text-slate-500">
                    10 + {defenses.attribute === 'mente' ? 'Mente' : 'Corpo'} (
                    {defenses.base}) + externos ({signed(defenses.external)})
                  </p>
                )}
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2">
                <p className="text-slate-500">Defesa Mágica</p>
                <p className="font-mono text-slate-100">
                  {defenses?.magicDefense ?? 10 + num(data.espirito)}
                </p>
                {defenses && (
                  <p className="text-[10px] text-slate-500">
                    10 + Espírito ({num(data.espirito)}) + externos (
                    {signed(defenses.magicDefense - 10 - num(data.espirito))})
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs">
              <p className="mb-1 flex items-center gap-1.5 font-semibold text-slate-300">
                <Shield className="h-3.5 w-3.5" />
                Equipamento
              </p>
              <p className="text-slate-400">
                {[data.weaponMain, data.weaponSec, data.armorDesc, data.shieldDesc]
                  .filter(Boolean)
                  .join(' · ') || 'Nada equipado.'}
              </p>
            </div>

            {Array.isArray(data.powers) && data.powers.length > 0 && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-slate-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Poderes
                </p>
                <ul className="space-y-1 text-slate-400">
                  {data.powers
                    .filter((power) => power?.name)
                    .map((power, index) => (
                      <li key={index}>
                        <span className="text-slate-200">{power.name}</span> ·
                        Nv {power.level ?? 1} · {power.pp ?? '0'} PP
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {data.notes && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-xs">
                <p className="mb-1 font-semibold text-slate-300">Anotações</p>
                <p className="whitespace-pre-wrap text-slate-400">{data.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
