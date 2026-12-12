import { Dices, HeartPulse, Swords } from 'lucide-react';
import { useSheet } from './context';

export function MobileActionBar() {
  const { setSheetTab } = useSheet();

  const goToCombat = (focusId: 'combat-power-select' | 'damage-input') => {
    setSheetTab('combat');
    window.setTimeout(() => {
      const element = document.getElementById(focusId);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (element as HTMLInputElement | HTMLSelectElement | null)?.focus?.();
    }, 100);
  };

  const openRoller = () => {
    const details = document.getElementById(
      'dice-roller'
    ) as HTMLDetailsElement | null;
    if (!details) return;
    details.open = true;
    details.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur sm:hidden">
      <div className="mx-auto flex max-w-md gap-2">
        <button
          type="button"
          onClick={() => goToCombat('combat-power-select')}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-700 px-3 py-2 text-xs font-bold text-white hover:bg-sky-600"
        >
          <Swords className="h-4 w-4" aria-hidden="true" />
          Atacar
        </button>
        <button
          type="button"
          onClick={() => goToCombat('damage-input')}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-3 py-2 text-xs font-bold text-white hover:bg-rose-600"
        >
          <HeartPulse className="h-4 w-4" aria-hidden="true" />
          Dano
        </button>
        <button
          type="button"
          onClick={openRoller}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-100 hover:bg-slate-700"
        >
          <Dices className="h-4 w-4" aria-hidden="true" />
          Rolar
        </button>
      </div>
    </div>
  );
}
