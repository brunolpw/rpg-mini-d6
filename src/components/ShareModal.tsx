import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Link2,
  QrCode,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  buildShareUrl,
  getSharePreview,
  SHARE_QR_MAX_LENGTH,
  type SharePayload,
} from '../utils/share';

interface ShareModalProps {
  payload: SharePayload;
  onClose: () => void;
}

export function ShareModal({ payload, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const url = useMemo(() => buildShareUrl(payload), [payload]);
  const preview = useMemo(() => getSharePreview(payload), [payload]);
  const canUseQr = url.length <= SHARE_QR_MAX_LENGTH;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(url);
    setCopied(ok);
    if (ok) {
      window.setTimeout(() => setCopied(false), 2500);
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
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-300">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">
                Compartilhar {preview.kind === 'monster' ? 'monstro' : 'ficha'}
              </h3>
              <p className="text-xs text-slate-400">
                O link carrega os dados dentro dele; não precisa de servidor.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Fechar compartilhamento"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="text-sm font-bold text-slate-100">{preview.name}</div>
          <div className="text-xs text-slate-400">{preview.subtitle}</div>
          <ul className="mt-2 space-y-0.5 text-[11px] text-slate-300">
            {preview.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Link de compartilhamento
          </label>
          <textarea
            readOnly
            value={url}
            rows={4}
            onFocus={(event) => event.currentTarget.select()}
            className="mt-1 w-full resize-none rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-[11px] leading-relaxed text-slate-200 focus:border-indigo-500 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-white transition-colors ${
                copied
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-indigo-600 hover:bg-indigo-500'
              }`}
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? 'Link copiado!' : 'Copiar link'}
            </button>
            <span className="text-[10px] text-slate-500">
              {url.length.toLocaleString('pt-BR')} caracteres
            </span>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <QrCode className="h-4 w-4" /> QR Code
          </div>
          {canUseQr ? (
            <div className="mt-3 flex flex-col items-center gap-2">
              <div className="rounded-lg bg-white p-3">
                <QRCodeSVG
                  value={url}
                  size={180}
                  level="L"
                  bgColor="#ffffff"
                  fgColor="#0f172a"
                  title="QR Code para compartilhar"
                />
              </div>
              <p className="text-center text-[10px] text-slate-500">
                Aponte a câmera do celular para importar.
              </p>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-amber-300">
              Este link é longo demais para um QR Code confiável. Use o botão
              “Copiar link”.
            </p>
          )}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-600/40 bg-amber-950/30 p-2.5 text-[11px] text-amber-200">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Qualquer pessoa com este link consegue ler os dados compartilhados.
            Não envie segredos, senhas ou informações pessoais.
          </span>
        </div>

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
