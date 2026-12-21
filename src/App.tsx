import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  FileText,
  Download,
  X,
  Sparkles,
  Skull,
  Database,
  Users,
} from 'lucide-react';
import { DocsViewer } from './components/DocsViewer';
import { CharacterSheet } from './components/CharacterSheet';
import { ItemCreator } from './components/ItemCreator';
import { MonsterCreator } from './components/MonsterCreator';
import { AiPromptButton } from './components/AiPromptButton';
import { BackupModal } from './components/BackupModal';
import { ShareImportModal } from './components/ShareImportModal';
import { AuthModal } from './components/auth/AuthModal';
import { AccountMenu } from './components/auth/AccountMenu';
import { RoomsView } from './components/rooms/RoomsView';
import { useSession } from './hooks/useSession';
import { startSync } from './utils/sheetSync';
import { startCreationSync } from './utils/creationSync';
import { parseClassPowers } from './utils/markdownParser';
import { OPEN_MANUAL_EVENT } from './utils/manual';
import {
  clearShareHash,
  readShareFromHash,
  type SharePayload,
} from './utils/share';

type Tab = 'docs' | 'sheet' | 'items' | 'monsters' | 'rooms';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [tab, setTab] = useState<Tab>('docs');
  const [markdown, setMarkdown] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState<boolean>(false);
  const [shareImport, setShareImport] = useState<{
    payload: SharePayload | null;
    error: string;
  } | null>(null);
  const [showBackup, setShowBackup] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null);
  const [manualTarget, setManualTarget] = useState<{
    anchor: string;
    nonce: number;
  } | null>(null);
  const session = useSession();
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (session.loading) return;
    startSync(session.account?.id ?? null);
    startCreationSync(session.account?.id ?? null);
  }, [session.account?.id, session.loading]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('room') || params.get('archive')) {
      setTab('rooms');
    }
  }, []);

  useEffect(() => {
    const handleOpenManual = (event: Event) => {
      const anchor = (event as CustomEvent<{ anchor?: string }>).detail?.anchor;
      if (!anchor) return;
      setTab('docs');
      setManualTarget({ anchor, nonce: Date.now() });
    };
    window.addEventListener(OPEN_MANUAL_EVENT, handleOpenManual);
    return () =>
      window.removeEventListener(OPEN_MANUAL_EVENT, handleOpenManual);
  }, []);

  useEffect(() => {
    const element = headerRef.current;
    if (!element) return;
    const updateHeight = () => {
      document.documentElement.style.setProperty(
        '--header-height',
        `${element.getBoundingClientRect().height}px`
      );
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    window.addEventListener('resize', updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const changeTab = (next: Tab) => {
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const checkHash = () => {
      const result = readShareFromHash();
      if (result) setShareImport(result);
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const handleShareImport = (payload: SharePayload) => {
    const storageKey =
      payload.kind === 'monster'
        ? 'mini-d6-monsters-v1'
        : 'mini-d6-sheets-v1';

    let current: unknown[] = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(parsed)) current = parsed;
    } catch {
      current = [];
    }

    const nextList = [payload.data, ...current];

    try {
      localStorage.setItem(storageKey, JSON.stringify(nextList));
    } catch {
      window.alert(
        'Não foi possível salvar o compartilhamento. O armazenamento local pode estar cheio.'
      );
      return;
    }

    const importedId = (payload.data as { id?: string }).id;

    // Marca a novidade para o sync da conta, mesmo sem abrir a aba.
    if (payload.kind === 'sheet') {
      window.dispatchEvent(
        new CustomEvent('mini-d6:sheets-changed', {
          detail: { sheets: nextList },
        })
      );
    } else {
      window.dispatchEvent(new Event('mini-d6:monsters-updated'));
    }

    window.dispatchEvent(
      new CustomEvent('mini-d6:data-imported', {
        detail: { kind: payload.kind, id: importedId },
      })
    );
    changeTab(payload.kind === 'monster' ? 'monsters' : 'sheet');
    clearShareHash();
    setShareImport(null);
  };

  const closeShareImport = () => {
    clearShareHash();
    setShareImport(null);
  };

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const dismissed = localStorage.getItem('pwa-install-dismissed') === '1';

    if (isStandalone || dismissed) return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setShowInstallBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Fallback para navegadores mobile (ex: iOS Safari) que não disparam beforeinstallprompt
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) {
      setShowInstallBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setShowInstallBanner(false);
      }
      setInstallPrompt(null);
    }
  };

  const dismissInstallBanner = () => {
    setShowInstallBanner(false);
    localStorage.setItem('pwa-install-dismissed', '1');
  };

  useEffect(() => {
    fetch('./mini-d6.md')
      .then((res) => {
        if (!res.ok) throw new Error('Não foi possível carregar o manual.');
        return res.text();
      })
      .then((text) => {
        setMarkdown(text);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const classPowers = useMemo(() => parseClassPowers(markdown), [markdown]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header
        ref={headerRef}
        className="no-print sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src="./icon.svg"
              alt="Mini-d6 RPG"
              className="h-9 w-9 shrink-0 rounded-lg shadow"
            />
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-100">
                Mini-d6 RPG
              </h1>
              <p className="text-xs text-slate-400">Versão 3.10 • PWA Offline</p>
            </div>
          </div>

          <nav className="flex min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
            <button
              onClick={() => changeTab('docs')}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
                tab === 'docs'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Manual de Regras</span>
              <span className="sm:hidden">Manual</span>
            </button>

            <button
              onClick={() => changeTab('sheet')}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
                tab === 'sheet'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Ficha de Personagem</span>
              <span className="sm:hidden">Ficha</span>
            </button>

            <button
              onClick={() => changeTab('items')}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
                tab === 'items'
                  ? 'bg-amber-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span className="hidden sm:inline">Criador de Itens</span>
              <span className="sm:hidden">Itens</span>
            </button>

            <button
              onClick={() => changeTab('monsters')}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
                tab === 'monsters'
                  ? 'bg-rose-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Skull className="h-4 w-4 text-rose-300" />
              <span className="hidden sm:inline">Criador de Monstros</span>
              <span className="sm:hidden">Monstros</span>
            </button>

            <button
              onClick={() => changeTab('rooms')}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
                tab === 'rooms'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Mesas</span>
            </button>

            <AiPromptButton />

            <button
              type="button"
              onClick={() => setShowBackup(true)}
              title="Backup da campanha"
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800"
            >
              <Database className="h-4 w-4 text-sky-300" />
              <span className="hidden md:inline">Backup</span>
            </button>

            <AccountMenu
              account={session.account}
              loading={session.loading}
              onLogin={() => setAuthMode('login')}
              onRegister={() => setAuthMode('register')}
              onLogout={() => {
                void session.signOut();
              }}
            />
          </nav>
        </div>
      </header>


      {showInstallBanner && (
        <div className="no-print border-b border-indigo-500/30 bg-indigo-950/70 px-4 py-2.5 text-xs text-indigo-100">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 shrink-0 text-indigo-400" />
              <span>
                <strong>Instale o Mini-d6 RPG</strong> na tela inicial do seu celular ou computador para acessar o manual e suas fichas offline!
                {!installPrompt && (
                  <span className="ml-1 text-indigo-300">
                    (No menu do navegador, toque em &ldquo;Adicionar à tela inicial&rdquo;)
                  </span>
                )}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="rounded-md bg-indigo-600 px-3 py-1 font-semibold text-white transition-colors hover:bg-indigo-500"
                >
                  Instalar
                </button>
              )}
              <button
                type="button"
                onClick={dismissInstallBanner}
                className="rounded p-1 text-indigo-300 hover:bg-indigo-900/60 hover:text-white"
                aria-label="Fechar aviso de instalação"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main>
        {tab === 'docs' && (
          <DocsViewer
            markdown={markdown}
            loading={loading}
            error={error}
            target={manualTarget}
          />
        )}
        {tab === 'sheet' && <CharacterSheet classPowers={classPowers} />}
        {tab === 'items' && <ItemCreator />}
        {tab === 'monsters' && <MonsterCreator />}
        {tab === 'rooms' && (
          <RoomsView
            account={session.account}
            loading={session.loading}
            onRequireLogin={() => setAuthMode('login')}
          />
        )}
      </main>

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={() => setAuthMode(null)}
          onSwitch={setAuthMode}
          onLogin={session.signIn}
          onRegister={session.signUp}
        />
      )}

      {shareImport && (
        <ShareImportModal
          initialPayload={shareImport.payload}
          initialError={shareImport.error}
          onConfirm={handleShareImport}
          onClose={closeShareImport}
        />
      )}

      {showBackup && <BackupModal onClose={() => setShowBackup(false)} />}
    </div>
  );
}

export default App;
