export const OPEN_MANUAL_EVENT = 'mini-d6:open-manual';

/** Abre o manual na seção indicada, trocando de aba quando necessário. */
export function openManual(anchor: string): void {
  window.dispatchEvent(
    new CustomEvent(OPEN_MANUAL_EVENT, { detail: { anchor } })
  );
}
