import { ArrowRight, ExternalLink } from 'lucide-react';

const NEW_HOME = 'https://mini-d6.pages.dev';

/**
 * Aviso exibido apenas no GitHub Pages: o app continua no ar, mas o
 * novo endereço tem contas, sincronização e mesas.
 */
export function MigrationBanner() {
  const isLegacyHost =
    typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');

  if (!isLegacyHost) return null;

  return (
    <div className="no-print border-b border-emerald-500/40 bg-emerald-950/70">
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-emerald-100">
              O Mini-d6 mudou de casa
            </p>
            <p className="mt-1 text-xs text-emerald-200/90">
              Agora com contas, sincronização de fichas e mesas de jogo em{' '}
              <span className="font-mono">mini-d6.pages.dev</span>.
            </p>
          </div>
          <a
            href={NEW_HOME}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-emerald-500"
          >
            Ir para o novo site
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <details className="mt-3 text-xs text-emerald-200/90">
          <summary className="cursor-pointer select-none font-semibold text-emerald-100">
            Como levar minhas fichas para o novo endereço
          </summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>
              Abra <strong>Ficha de Personagem</strong>, escolha a ficha e clique
              em <strong>Compartilhar</strong> para copiar o link.
            </li>
            <li>
              No novo site, crie sua conta (e-mail e senha). É rápido e não pede
              verificação.
            </li>
            <li>
              Abra o link copiado: a ficha é importada e salva automaticamente na
              sua conta.
            </li>
          </ol>
          <p className="mt-2 flex items-center gap-1.5">
            <ExternalLink className="h-3.5 w-3.5" />
            Suas fichas continuam salvas neste navegador; nada é apagado.
          </p>
        </details>
      </div>
    </div>
  );
}
