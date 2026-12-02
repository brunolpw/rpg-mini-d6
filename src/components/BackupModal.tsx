import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Database,
  Download,
  Upload,
  X,
} from 'lucide-react';
import {
  backupCounts,
  buildBackup,
  downloadBackup,
  getCurrentBackupCounts,
  importBackup,
  validateBackup,
  type BackupData,
  type BackupCounts,
} from '../utils/backup';

interface BackupModalProps {
  onClose: () => void;
}

function CountsView({ counts }: { counts: BackupCounts }) {
  return (
    <div className="grid grid-cols-3 gap-2 text-center text-xs">
      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
        <div className="text-lg font-bold text-slate-100">{counts.sheets}</div>
        <div className="text-[10px] text-slate-400">Fichas</div>
      </div>
      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
        <div className="text-lg font-bold text-slate-100">{counts.monsters}</div>
        <div className="text-[10px] text-slate-400">Monstros</div>
      </div>
      <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
        <div className="text-lg font-bold text-slate-100">
          {counts.customItems}
        </div>
        <div className="text-[10px] text-slate-400">Itens custom</div>
      </div>
    </div>
  );
}

export function BackupModal({ onClose }: BackupModalProps) {
  const [currentCounts] = useState<BackupCounts>(getCurrentBackupCounts);
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);
  const [pendingCounts, setPendingCounts] = useState<BackupCounts | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleExport = () => {
    const backup = buildBackup();
    downloadBackup(backup);
    setError('');
    setMessage('Backup exportado. Guarde o arquivo em um lugar seguro.');
  };

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const backup = validateBackup(parsed);
        setPendingBackup(backup);
        setPendingCounts(backupCounts(backup));
        setError('');
        setMessage('');
      } catch (fileError) {
        setPendingBackup(null);
        setPendingCounts(null);
        setError(
          fileError instanceof Error
            ? fileError.message
            : 'Arquivo de backup inválido.'
        );
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleConfirmImport = () => {
    if (!pendingBackup) return;
    try {
      importBackup(pendingBackup);
      setError('');
      setMessage('Backup importado. Recarregando os dados...');
      window.setTimeout(() => window.location.reload(), 700);
    } catch {
      setError(
        'Não foi possível importar o backup. O armazenamento local pode estar cheio.'
      );
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-600/20 text-sky-300">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-100">
                Backup da campanha
              </h4>
              <p className="text-xs text-slate-400">
                Exporte ou importe fichas, monstros e itens customizados.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Fechar backup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Dados atuais neste navegador
          </div>
          <div className="mt-2">
            <CountsView counts={currentCounts} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-xs font-bold text-white hover:bg-sky-500"
          >
            <Download className="h-4 w-4" /> Baixar backup JSON
          </button>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700">
            <Upload className="h-4 w-4" /> Selecionar backup
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleFile}
              className="hidden"
            />
          </label>
        </div>

        {message && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-600/40 bg-emerald-950/30 p-2.5 text-[11px] text-emerald-200">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-600/40 bg-rose-950/30 p-2.5 text-[11px] text-rose-200">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {pendingBackup && pendingCounts && (
          <div className="mt-4 rounded-lg border border-amber-600/40 bg-amber-950/20 p-3">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Backup selecionado
            </div>
            <p className="mt-1 text-[11px] text-amber-100/80">
              Exportado em{' '}
              {new Date(pendingBackup.exportedAt).toLocaleString('pt-BR')}.
            </p>
            <div className="mt-2">
              <CountsView counts={pendingCounts} />
            </div>
            <p className="mt-2 text-[11px] text-amber-200">
              A importação substitui todos os dados atuais deste navegador.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleConfirmImport}
                className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-500"
              >
                Confirmar importação
              </button>
              <button
                type="button"
                onClick={() => {
                  setPendingBackup(null);
                  setPendingCounts(null);
                }}
                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-slate-800 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
