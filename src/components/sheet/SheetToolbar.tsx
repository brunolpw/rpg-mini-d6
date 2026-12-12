import {
  Copy,
  Download,
  Link2,
  Lock,
  Plus,
  Printer,
  Share2,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';

import { InfoHint } from '../ui/InfoHint';
import { useSheet } from './context';

export function SheetToolbar() {
  const { active, sheets, setActiveId, handleNew, handleDuplicate, handleDelete, updateActive, handleExport, setSharePayload, handleImport, setShowShareImport, setShowPrintModal } = useSheet();

  return (
    <>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Ficha ativa"
            value={active.id}
            onChange={(e) => setActiveId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-100 focus:border-indigo-500 focus:outline-none"
          >
            {sheets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name || 'Sem Nome'} (Nv. {s.level})
              </option>
            ))}
          </select>

          <button
            onClick={handleNew}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            title="Nova Ficha"
          >
            <Plus className="h-4 w-4" /> Nova
          </button>

          <button
            onClick={handleDuplicate}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700"
            title="Duplicar Ficha"
            aria-label="Duplicar ficha"
          >
            <Copy className="h-4 w-4" />
          </button>

          {sheets.length > 1 && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300 hover:bg-red-900/50"
              title="Excluir Ficha"
              aria-label="Excluir ficha"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          {/* Botão de Travar / Salvar Ficha */}
          <button
            type="button"
            onClick={() => {
              const nextState = !active.isLocked;
              updateActive({ isLocked: nextState });
            }}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-bold transition-colors ${
              active.isLocked
                ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/60 shadow'
                : 'border-amber-500/60 bg-amber-950/60 text-amber-300 hover:bg-amber-900/60'
            }`}
            title={active.isLocked ? 'Destravar ficha' : 'Travar ficha'}
          >
            {active.isLocked ? (
              <>
                <Lock className="h-4 w-4 text-emerald-400" />
                <span>Ficha Travada</span>
              </>
            ) : (
              <>
                <Unlock className="h-4 w-4 text-amber-400" />
                <span>Modo Edição (Travar)</span>
              </>
            )}
          </button>
          <InfoHint term="ficha-travada" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700"
          >
            <Download className="h-4 w-4" /> Exportar
          </button>

          <button
            onClick={() =>
              setSharePayload({ v: 1, kind: 'sheet', data: active })
            }
            className="flex items-center gap-1.5 rounded-lg border border-violet-700/60 bg-violet-950/40 px-3 py-2 text-sm text-violet-200 hover:bg-violet-900/50"
          >
            <Share2 className="h-4 w-4" /> Compartilhar
          </button>

          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700">
            <Upload className="h-4 w-4" /> Importar
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </label>

          <button
            onClick={() => setShowShareImport(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 hover:bg-slate-700"
          >
            <Link2 className="h-4 w-4" /> Importar link
          </button>

          <button
            onClick={() => setShowPrintModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600"
          >
            <Printer className="h-4 w-4" /> Imprimir / PDF
          </button>
        </div>
      </div>
    </>
  );
}
