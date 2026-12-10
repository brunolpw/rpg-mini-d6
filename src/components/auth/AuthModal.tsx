import { useEffect, useState } from 'react';
import { Loader2, LogIn, UserPlus, X } from 'lucide-react';
import { ApiError } from '../../api/http';

interface AuthModalProps {
  mode: 'login' | 'register';
  onClose: () => void;
  onSwitch: (mode: 'login' | 'register') => void;
  onLogin: (email: string, password: string) => Promise<unknown>;
  onRegister: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<unknown>;
}

export function AuthModal({
  mode,
  onClose,
  onSwitch,
  onLogin,
  onRegister,
}: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const isRegister = mode === 'register';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        await onRegister(email.trim(), password, displayName.trim());
      } else {
        await onLogin(email.trim(), password);
      }
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof ApiError
          ? submitError.message
          : 'Não foi possível concluir. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="auth-title" className="text-lg font-bold text-slate-100">
              {isRegister ? 'Criar conta' : 'Entrar'}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Sua conta guarda as fichas e libera as mesas de jogo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {isRegister && (
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-300">
                Nome na mesa
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                required
                minLength={2}
                maxLength={40}
                autoComplete="nickname"
                placeholder="Como te chamam na mesa?"
                className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-indigo-500"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-300">
              E-mail
            </span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="voce@exemplo.com"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-indigo-500"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-300">
              Senha
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder="Pelo menos 8 caracteres"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-indigo-500"
            />
          </label>
        </div>

        {error && (
          <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : isRegister ? (
            <UserPlus className="h-4 w-4" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {isRegister ? 'Criar conta' : 'Entrar'}
        </button>

        <p className="mt-4 text-center text-xs text-slate-400">
          {isRegister ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
          <button
            type="button"
            onClick={() => {
              setError(null);
              onSwitch(isRegister ? 'login' : 'register');
            }}
            className="font-semibold text-indigo-300 hover:text-indigo-200"
          >
            {isRegister ? 'Entrar' : 'Criar agora'}
          </button>
        </p>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
          Não enviamos e-mail de verificação nesta versão. Suas fichas também
          continuam salvas offline neste navegador.
        </p>
      </form>
    </div>
  );
}
