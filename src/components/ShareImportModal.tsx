import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ClipboardPaste,
  Download,
  FileJson,
  X,
} from 'lucide-react';
import {
  decodeShare,
  getSharePreview,
  type ShareKind,
  type SharePayload,
} from '../utils/share';

interface ShareImportModalProps {
  initialPayload?: SharePayload | null;
  initialError?: string;
  expectedKind?: ShareKind;
  onConfirm: (payload: SharePayload) => void;
  onClose: () => void;
}

export function ShareImportModal({
  initialPayload,
  initialError,
  expectedKind,
  onConfirm,
  onClose,
}: ShareImportModalProps) {
  const [payload, setPayload] = useState<SharePayload | null>(
    initialPayload ?? null
  );
  const [error, setError] = useState(initialError ?? '');
  const [text, setText] = useState('');

  useEffect(() => {
    if (initialPayload) {
      setPayload(initialPayload);
      setError('');
    } else if (initialError) {
      setPayload(null);
      setError(initialError);
    }
  }, [initialPayload, initialError]);

  const mismatch =
    payload && expectedKind && payload.kind !== expectedKind
      ? expectedKind === 'sheet'
        ? 'Este link contém um monstro. Abra a aba “Criador de Monstros” para importar.'
        : 'Este link contém uma ficha. Abra a aba “Ficha de Personagem” para importar.'
      : '';

  const preview = payload ? getSharePreview(payload) : null;

  const handleDecode = () => {
    try {
      const decoded = decodeShare(text);
      if (expectedKind && decoded.kind !== expectedKind) {
        setPayload(decoded);
        setError('');
        return;
      }
      setPayload(decoded);
      setError('');
    } catch (decodeError) {
      setError(
        decodeError instanceof Error
          ? decodeError.message
          : 'Não foi possível ler o link.'
      );
    }
  };

  const handleConfirm = () => {
    if (!payload || mismatch) return;
    onConfirm(payload);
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
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600/20 text-emerald-300">
              <FileJson className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-100">
                Importar compartilhamento
              </h4>
              <p className="text-xs text-slate-400">
                Cole o link recebido ou abra o link diretamente.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Fechar importação"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!payload ? (
          <div className="mt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Link ou código
            </label>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={5}
              placeholder="Cole aqui o link com #share=... ou apenas o código"
              className="mt-1 w-full resize-none rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            {error && (
              <div className="mt-2 flex items-start gap-2 rounded-lg border border-rose-600/40 bg-rose-950/30 p-2.5 text-[11px] text-rose-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDecode}
                disabled={!text.trim()}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-40"
              >
                <ClipboardPaste className="h-4 w-4" /> Analisar link
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            {preview && (
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <div className="text-sm font-bold text-slate-100">
                  {preview.name}
                </div>
                <div className="text-xs text-slate-400">{preview.subtitle}</div>
                <ul className="mt-2 space-y-0.5 text-[11px] text-slate-300">
                  {preview.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </div>
            )}

            {(error || mismatch) && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-600/40 bg-rose-950/30 p-2.5 text-[11px] text-rose-200">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{mismatch || error}</span>
              </div>
            )}

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-600/40 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                A importação cria uma cópia com novo identificador. O original
                não é alterado.
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={Boolean(mismatch)}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-500 disabled:opacity-40"
              >
                <Download className="h-4 w-4" /> Importar
              </button>
              <button
                type="button"
                onClick={() => {
                  setPayload(null);
                  setError('');
                  setText('');
                }}
                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Colar outro link
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
