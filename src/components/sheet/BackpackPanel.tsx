import { Package, Store } from 'lucide-react';

import { EmptyState } from '../ui/EmptyState';
import { SectionHeader } from '../ui/SectionHeader';
import { useSheet } from './context';

export function BackpackPanel() {
  const { active, updateActive, backpack, handleEquipItem, setShowShopModal, printDataHidden } = useSheet();

  return (
    <>
          {/* Mochila e Inventário */}
          <div className="print-card flex flex-col rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <SectionHeader
              className="mb-2.5"
              icon={<Package className="h-4 w-4 text-amber-400" />}
              title={
                printDataHidden
                  ? 'Mochila & Inventário'
                  : `Mochila & Inventário (${backpack.length})`
              }
              hint="mochila"
              actions={
                <div className="no-print flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShopModal(true)}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-amber-500 transition-colors"
                  >
                    <Store className="h-3.5 w-3.5" /> Abrir Loja ({active.gold} PO)
                  </button>
                </div>
              }
            />

            {/* Itens na Mochila */}
            {printDataHidden ? (
              <div className="mb-2 space-y-1.5">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="print-blank-line" />
                ))}
              </div>
            ) : backpack.length === 0 ? (
              <EmptyState
                className="my-auto"
                icon={<Package className="h-6 w-6" />}
                title="Sua mochila está vazia"
                description="Visite a Loja para comprar armas, armaduras e itens."
              />
            ) : (
              <div className="mb-2 max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {backpack.map((item, idx) => {
                  const isEquipped =
                    active.weaponMain === item.name ||
                    active.weaponSec === item.name ||
                    active.armorDesc === item.name ||
                    active.shieldDesc === item.name;

                  return (
                    <div
                      key={item.id || idx}
                      className={`flex flex-col gap-1 rounded border px-2.5 py-1.5 text-xs transition-colors ${
                        isEquipped
                          ? 'border-indigo-600/60 bg-indigo-950/30'
                          : item.isCustom
                          ? 'border-amber-900/40 bg-slate-900/60'
                          : 'border-slate-800 bg-slate-900/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <span className="truncate font-semibold text-slate-100">
                            {item.name}
                          </span>
                          {item.attribute && (
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                                item.attribute.includes('corpo')
                                  ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                                  : item.attribute.includes('mente')
                                  ? 'bg-sky-500/20 border border-sky-500/40 text-sky-300'
                                  : item.attribute.includes('espirito')
                                  ? 'bg-purple-500/20 border border-purple-500/40 text-purple-300'
                                  : 'bg-slate-700/40 border border-slate-600/40 text-slate-300'
                              }`}
                            >
                              {item.attribute}
                            </span>
                          )}
                          {item.isCustom && (
                            <span className="shrink-0 rounded bg-amber-500/20 border border-amber-500/30 px-1 py-0.2 text-[9px] font-bold text-amber-300">
                              Custom
                            </span>
                          )}
                          {isEquipped && (
                            <span className="shrink-0 rounded bg-indigo-500/20 border border-indigo-500/40 px-1.5 py-0.2 text-[9px] font-bold text-indigo-300">
                              Equipado
                            </span>
                          )}
                        </div>

                        <div className="no-print flex items-center gap-1">
                          {/* Botão rápido Equipar/Desequipar para armas, armaduras e escudos */}
                          {item.category === 'arma' && !isEquipped && (
                            <button
                              type="button"
                              onClick={() => handleEquipItem(item, 'weaponMain')}
                              className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:bg-slate-700"
                              title="Equipar como Arma Principal"
                            >
                              Equipar
                            </button>
                          )}
                          {item.category === 'armadura' && !isEquipped && (
                            <button
                              type="button"
                              onClick={() => handleEquipItem(item, 'armor')}
                              className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-slate-700"
                              title="Vestir Armadura"
                            >
                              Vestir
                            </button>
                          )}
                          {(item.category === 'escudo' || item.category === 'foco') && !isEquipped && (
                            <button
                              type="button"
                              onClick={() => handleEquipItem(item, 'shield')}
                              className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-slate-700"
                              title="Equipar na mão secundária"
                            >
                              Equipar
                            </button>
                          )}

                          {/* Quantidade */}
                          <button
                            type="button"
                            aria-label={`Descartar uma unidade de ${item.name}`}
                            onClick={() => {
                              const nextItems = backpack
                                .map((it, i) =>
                                  i === idx ? { ...it, qty: it.qty - 1 } : it
                                )
                                .filter((it) => it.qty > 0);
                              updateActive({ backpackItems: nextItems });
                            }}
                            className="rounded bg-slate-800 px-1.5 py-0.5 text-rose-300 hover:bg-rose-900/60"
                            title="Descartar ou usar 1 unidade"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-bold text-slate-100">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Adicionar uma unidade de ${item.name}`}
                            onClick={() => {
                              const nextItems = backpack.map((it, i) =>
                                i === idx ? { ...it, qty: it.qty + 1 } : it
                              );
                              updateActive({ backpackItems: nextItems });
                            }}
                            className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300 hover:bg-emerald-900/60"
                            title="Adicionar mais 1"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {item.effect && (
                        <div className="text-[11px] text-slate-400">
                          {item.effect}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <textarea
              value={printDataHidden ? '' : active.backpack}
              aria-label="Anotações extras da mochila"
              onChange={(e) => updateActive({ backpack: e.target.value })}
              placeholder={
                printDataHidden
                  ? ''
                  : 'Anotações extras da mochila (cartas, pergaminhos, itens de missão)...'
              }
              rows={2}
              className="print-input w-full rounded border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100"
            />
          </div>
    </>
  );
}
