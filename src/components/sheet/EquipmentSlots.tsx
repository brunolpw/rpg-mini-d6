import { AlertTriangle } from 'lucide-react';
import { ARMORS, SHIELDS_AND_FOCI } from '../../data/gameData';

import { SectionHeader } from '../ui/SectionHeader';
import { useSheet } from './context';

export function EquipmentSlots() {
  const { active, updateActive, backpack, handleEquipItem, handleUnequipSlot, hasOffHandConflict, printDataHidden } = useSheet();

  return (
    <>
          {/* Equipamentos Preparados (Em Uso) */}
          <div className="print-card rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <SectionHeader
              title="Equipamentos Preparados (Em Uso)"
              hint="equipado"
              subtitle="Apenas itens da mochila"
            />

            {hasOffHandConflict && (
              <div className="no-print mb-3 flex items-start gap-2 rounded-lg border border-amber-600/50 bg-amber-950/40 p-2.5 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong>Arma de duas mãos equipada:</strong> normalmente ocupa os dois espaços de mão (a menos que possua <em>Força Bruta</em> ou regra especial).
                </span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              {/* Arma Principal */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Arma Principal</span>
                  {active.weaponMain && (
                    <button
                      type="button"
                      onClick={() => handleUnequipSlot('weaponMain')}
                      className="no-print text-[10px] text-rose-400 hover:underline"
                    >
                      Desequipar
                    </button>
                  )}
                </div>
                <select
                  aria-label="Arma principal"
                  value={printDataHidden ? '' : active.weaponMain}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      handleUnequipSlot('weaponMain');
                      return;
                    }
                    const item = backpack.find((b) => b.name === val);
                    if (item) {
                      handleEquipItem(item, 'weaponMain');
                    } else {
                      updateActive({ weaponMain: val });
                    }
                  }}
                  className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
                >
                  {printDataHidden ? (
                    <option value=""> </option>
                  ) : (
                    <>
                      <option value="">Nenhuma / Ataque Desarmado</option>
                      {backpack
                        .filter((b) => b.category === 'arma')
                        .map((b) => (
                          <option key={b.id} value={b.name}>
                            {b.name} ({b.effect || 'Arma'}) {b.isCustom ? '★' : ''}
                          </option>
                        ))}
                      {/* Se tem item salvo anteriormente que não tá mais na lista, mantém para não quebrar */}
                      {active.weaponMain &&
                        !backpack.some((b) => b.name === active.weaponMain) && (
                          <option value={active.weaponMain}>
                            {active.weaponMain} (Fora da mochila)
                          </option>
                        )}
                    </>
                  )}
                </select>
              </div>

              {/* Arma Secundária */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Arma Secundária / Arco</span>
                  {active.weaponSec && active.weaponSec !== 'Ocupada (Arma de 2 Mãos)' && (
                    <button
                      type="button"
                      onClick={() => handleUnequipSlot('weaponSec')}
                      className="no-print text-[10px] text-rose-400 hover:underline"
                    >
                      Desequipar
                    </button>
                  )}
                </div>
                {!printDataHidden && active.weaponSec === 'Ocupada (Arma de 2 Mãos)' ? (
                  <div className="mt-1 flex items-center justify-between rounded border border-slate-800 bg-slate-900/40 px-2.5 py-1.5 text-slate-400 italic text-xs">
                    <span>Ocupada (Arma de 2 Mãos)</span>
                    <button
                      type="button"
                      onClick={() => updateActive({ weaponSec: '' })}
                      className="text-[10px] text-amber-400 hover:underline not-italic"
                    >
                      Liberar
                    </button>
                  </div>
                ) : (
                  <select
                    aria-label="Arma secundária ou arco"
                    value={printDataHidden ? '' : active.weaponSec}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        handleUnequipSlot('weaponSec');
                        return;
                      }
                      const item = backpack.find((b) => b.name === val);
                      if (item) {
                        handleEquipItem(item, 'weaponSec');
                      } else {
                        updateActive({ weaponSec: val });
                      }
                    }}
                    className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-slate-100"
                  >
                    {printDataHidden ? (
                      <option value=""> </option>
                    ) : (
                      <>
                        <option value="">Nenhuma</option>
                        {backpack
                          .filter((b) => b.category === 'arma')
                          .map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name} ({b.effect || 'Arma'}) {b.isCustom ? '★' : ''}
                            </option>
                          ))}
                        {active.weaponSec &&
                          !backpack.some((b) => b.name === active.weaponSec) && (
                            <option value={active.weaponSec}>
                              {active.weaponSec} (Fora da mochila)
                            </option>
                          )}
                      </>
                    )}
                  </select>
                )}
              </div>

              {/* Armadura e Escudo em Grid */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Armadura</span>
                    {active.armorDesc && (
                      <button
                        type="button"
                        onClick={() => handleUnequipSlot('armor')}
                        className="no-print text-[10px] text-rose-400 hover:underline"
                      >
                        Tirar
                      </button>
                    )}
                  </div>
                  <select
                    aria-label="Armadura"
                    value={printDataHidden ? '' : active.armorDesc}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        handleUnequipSlot('armor');
                        return;
                      }
                      const item = backpack.find((b) => b.name === val);
                      if (item) {
                        handleEquipItem(item, 'armor');
                      } else {
                        const match = ARMORS.find((a) => a.label === val);
                        updateActive(
                          match
                            ? {
                                armorDesc: match.label,
                                armorRes: match.res,
                                armorDefBonus: match.defBonus ?? 0,
                                armorMagicDefBonus: match.magicDefBonus ?? 0,
                                armorMagicResBonus: match.magicResBonus ?? 0,
                              }
                            : { armorDesc: val }
                        );
                      }
                    }}
                    className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100"
                  >
                    {printDataHidden ? (
                      <option value=""> </option>
                    ) : (
                      <>
                        <option value="">Sem Armadura (Res 0)</option>
                        {backpack
                          .filter((b) => b.category === 'armadura')
                          .map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name} (Res {b.res ?? 0}
                              {b.defBonus ? `, ${b.defBonus > 0 ? '+' : ''}${b.defBonus} Def` : ''}
                              {b.magicDefBonus
                                ? `, +${b.magicDefBonus} Def Mág`
                                : ''}
                              {b.magicResBonus
                                ? `, +${b.magicResBonus} Res Mág`
                                : ''}) {b.isCustom ? '★' : ''}
                            </option>
                          ))}
                        {active.armorDesc &&
                          !backpack.some((b) => b.name === active.armorDesc) && (
                            <option value={active.armorDesc}>
                              {active.armorDesc} (Res {active.armorRes}
                              {active.armorDefBonus
                                ? `, ${active.armorDefBonus > 0 ? '+' : ''}${active.armorDefBonus} Def`
                                : ''}
                              {active.armorMagicDefBonus
                                ? `, +${active.armorMagicDefBonus} Def Mág`
                                : ''}
                              {active.armorMagicResBonus
                                ? `, +${active.armorMagicResBonus} Res Mág`
                                : ''})
                            </option>
                          )}
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Escudo / Foco</span>
                    {active.shieldDesc && (
                      <button
                        type="button"
                        onClick={() => handleUnequipSlot('shield')}
                        className="no-print text-[10px] text-rose-400 hover:underline"
                      >
                        Tirar
                      </button>
                    )}
                  </div>
                  <select
                    aria-label="Escudo ou foco"
                    value={printDataHidden ? '' : active.shieldDesc}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        handleUnequipSlot('shield');
                        return;
                      }
                      const item = backpack.find((b) => b.name === val);
                      if (item) {
                        handleEquipItem(item, 'shield');
                      } else {
                        const match = SHIELDS_AND_FOCI.find((s) => s.label === val);
                        updateActive(
                          match
                            ? {
                                shieldDesc: match.label,
                                shieldBonus: match.defBonus,
                                shieldResBonus: match.res ?? 0,
                                shieldMagicDefBonus: match.magicDefBonus ?? 0,
                                shieldMagicResBonus: match.magicResBonus ?? 0,
                              }
                            : { shieldDesc: val }
                        );
                      }
                    }}
                    className="print-input mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100"
                  >
                    {printDataHidden ? (
                      <option value=""> </option>
                    ) : (
                      <>
                        <option value="">Nenhum</option>
                        {backpack
                          .filter((b) => b.category === 'escudo' || b.category === 'foco')
                          .map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name} (
                              {b.defBonus
                                ? `${b.defBonus > 0 ? '+' : ''}${b.defBonus} Def`
                                : b.magicDefBonus
                                  ? `+${b.magicDefBonus} Def Mág`
                                  : b.category}
                              {b.magicDefBonus && b.defBonus
                                ? `, +${b.magicDefBonus} Def Mág`
                                : ''}
                              {b.res ? `, +${b.res} Res Fís` : ''}
                              {b.magicResBonus
                                ? `, +${b.magicResBonus} Res Mág`
                                : ''}
                              ) {b.isCustom ? '★' : ''}
                            </option>
                          ))}
                        {active.shieldDesc &&
                          !backpack.some((b) => b.name === active.shieldDesc) && (
                            <option value={active.shieldDesc}>
                              {active.shieldDesc} ({active.shieldBonus > 0 ? '+' : ''}
                              {active.shieldBonus} Def
                              {active.shieldResBonus
                                ? `, +${active.shieldResBonus} Res Fís`
                                : ''}
                              {active.shieldMagicDefBonus
                                ? `, +${active.shieldMagicDefBonus} Def Mág`
                                : ''}
                              {active.shieldMagicResBonus
                                ? `, +${active.shieldMagicResBonus} Res Mág`
                                : ''})
                            </option>
                          )}
                      </>
                    )}
                  </select>
                </div>
              </div>
            </div>
          </div>
    </>
  );
}
