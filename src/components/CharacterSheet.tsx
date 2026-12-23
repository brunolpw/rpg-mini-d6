import { useEffect, useRef, useState } from 'react';
import { Dices, Printer, X } from 'lucide-react';
import { ARMORS, CLASSES, RACES } from '../data/gameData';
import { GameItem, OFFICIAL_ITEMS } from '../data/itemsData';
import type { ClassPowerInfo } from '../utils/markdownParser';
import { DiceRoller } from './DiceRoller';
import { ShopModal } from './ShopModal';
import { ShareModal } from './ShareModal';
import { ShareImportModal } from './ShareImportModal';
import type { SharePayload } from '../utils/share';
import { persistSheets } from '../utils/sheetStorage';
import { useDiceRoller } from './dice/useDiceRoller';
import {
  CREATION_PP_BONUS,
  CREATION_PV_BONUS,
  calculateNaturalResistance,
  calculateTotalMagicResistance,
  calculateTotalPhysicalResistance,
  physicalDefenseAttribute,
} from '../shared/rules';
import { isTwoHandedWeapon } from '../shared/weapons';

export type {
  Character,
  CharacterBackpackItem,
  CharacterCondition,
  ConcentrationEffect,
  DamageType,
  PowerSlot,
} from './sheet/model';
export { CONDITION_OPTIONS, DAMAGE_STATUS_OPTIONS } from './sheet/model';

import {
  STORAGE_KEY,
  calculateDamage,
  createEmptyCharacter,
  getInitialPowersCount,
  normalizeCharacter,
  type Character,
  type CharacterBackpackItem,
  type CharacterCondition,
  type ConcentrationEffect,
  type DamageType,
  type PowerSlot,
} from './sheet/model';
import {
  SheetContext,
  isSheetTab,
  type SheetContextValue,
  type SheetTab,
} from './sheet/context';
import { SheetToolbar } from './sheet/SheetToolbar';
import { StatusDock } from './sheet/StatusDock';
import { SheetBody } from './sheet/SheetBody';
import { MobileActionBar } from './sheet/MobileActionBar';

function readSheetTab(sheetId: string): SheetTab {
  try {
    const saved = sessionStorage.getItem(`mini-d6-sheet-tab-${sheetId}`);
    if (isSheetTab(saved)) return saved;
  } catch {
    // sessionStorage indisponível
  }
  return 'summary';
}

interface CharacterSheetProps {
  classPowers: Record<string, ClassPowerInfo[]>;
}

export function CharacterSheet({ classPowers }: CharacterSheetProps) {
  const [inspectingPower, setInspectingPower] = useState<{
    info: ClassPowerInfo;
    currentLevel: 1 | 2 | 3;
  } | null>(null);
  const [sheets, setSheets] = useState<Character[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((char: any) => normalizeCharacter(char));
        }
      }
    } catch {
      // ignore parse errors
    }
    return [createEmptyCharacter()];
  });

  const [activeId, setActiveId] = useState<string>(() => sheets[0]?.id ?? '');

  useEffect(() => {
    persistSheets(sheets);
  }, [sheets]);

  useEffect(() => {
    const handleImported = (event: Event) => {
      const detail = (
        event as CustomEvent<{ kind?: string; id?: string }>
      ).detail;
      if (detail?.kind !== 'sheet') return;
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) return;
        const normalized = parsed.map((char: any) => normalizeCharacter(char));
        setSheets(normalized);
        if (detail.id && normalized.some((sheet) => sheet.id === detail.id)) {
          setActiveId(detail.id);
        }
      } catch {
        // ignore import reload errors
      }
    };
    window.addEventListener('mini-d6:data-imported', handleImported);
    return () =>
      window.removeEventListener('mini-d6:data-imported', handleImported);
  }, []);

  const active = sheets.find((s) => s.id === activeId) ?? sheets[0];
  const [sheetTab, setSheetTab] = useState<SheetTab>(() =>
    readSheetTab(active.id)
  );
  const previousSheetIdRef = useRef(active.id);

  useEffect(() => {
    if (previousSheetIdRef.current === active.id) return;
    previousSheetIdRef.current = active.id;
    setSheetTab(readSheetTab(active.id));
  }, [active.id]);

  useEffect(() => {
    try {
      sessionStorage.setItem(`mini-d6-sheet-tab-${active.id}`, sheetTab);
    } catch {
      // sessionStorage indisponível
    }
  }, [active.id, sheetTab]);

  const updateActive = (patch: Partial<Character>) => {
    setSheets((prev) =>
      prev.map((s) => {
        if (s.id !== active.id) return s;
        const next = { ...s, ...patch };

        const prevRace = RACES.find((r) => r.id === s.raceId) ?? RACES[0];
        const nextRace = RACES.find((r) => r.id === next.raceId) ?? RACES[0];
        const prevRaceCorpo =
          s.raceId === 'humano'
            ? (s.humanBonusAttr ?? 'corpo') === 'corpo'
              ? 1
              : 0
            : prevRace.bonus.corpo;
        const nextRaceCorpo =
          next.raceId === 'humano'
            ? (next.humanBonusAttr ?? 'corpo') === 'corpo'
              ? 1
              : 0
            : nextRace.bonus.corpo;
        const deltaCorpo = next.corpo + nextRaceCorpo - (s.corpo + prevRaceCorpo);

        const prevRaceEsp =
          s.raceId === 'humano'
            ? (s.humanBonusAttr ?? 'corpo') === 'espirito'
              ? 1
              : 0
            : prevRace.bonus.espirito;
        const nextRaceEsp =
          next.raceId === 'humano'
            ? (next.humanBonusAttr ?? 'corpo') === 'espirito'
              ? 1
              : 0
            : nextRace.bonus.espirito;
        const deltaEsp = next.espirito + nextRaceEsp - (s.espirito + prevRaceEsp);

        if (deltaCorpo !== 0 && patch.pvMax === undefined) {
          next.pvMax = Math.max(1, s.pvMax + deltaCorpo);
          if (patch.pvCurrent === undefined) {
            next.pvCurrent = Math.max(0, s.pvCurrent + deltaCorpo);
          }
        }
        if (deltaEsp !== 0 && patch.ppMax === undefined) {
          next.ppMax = Math.max(1, s.ppMax + deltaEsp);
          if (patch.ppCurrent === undefined) {
            next.ppCurrent = Math.max(0, s.ppCurrent + deltaEsp);
          }
        }

        if (patch.pvCurrent !== undefined) {
          if (patch.pvCurrent <= 0) {
            next.pvCurrent = 0;
            const hasFallen = (next.conditions ?? []).some(
              (c) => c.name.toLowerCase() === 'caído'
            );
            if (!hasFallen) {
              next.conditions = [
                ...(next.conditions ?? []),
                {
                  id: crypto.randomUUID(),
                  name: 'Caído',
                  duration: 'até se levantar',
                  suppressed: false,
                },
              ];
            }
          } else if (s.pvCurrent === 0) {
            next.conditions = (next.conditions ?? []).filter(
              (c) => c.name.toLowerCase() !== 'caído'
            );
            next.deathSuccesses = 0;
            next.deathFailures = 0;
          }
        }
        return next;
      })
    );
  };

  const updatePower = (index: number, patch: Partial<PowerSlot>) => {
    const nextPowers = active.powers.map((p, i) =>
      i === index ? { ...p, ...patch } : p
    );
    updateActive({ powers: nextPowers });
  };

  const handleNew = () => {
    const created = createEmptyCharacter();
    setSheets((prev) => [...prev, created]);
    setActiveId(created.id);
  };

  const handleDuplicate = () => {
    const copy: Character = {
      ...active,
      id: crypto.randomUUID(),
      name: `${active.name} (Cópia)`,
      powers: active.powers.map((p) => ({ ...p })),
    };
    setSheets((prev) => [...prev, copy]);
    setActiveId(copy.id);
  };

  const handleDelete = () => {
    if (sheets.length <= 1) return;
    const remaining = sheets.filter((s) => s.id !== active.id);
    setSheets(remaining);
    setActiveId(remaining[0].id);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(active, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.name.toLowerCase().replace(/\s+/g, '-') || 'ficha'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as Character;
        if (imported && imported.name) {
          const withId = normalizeCharacter({
            ...imported,
            id: crypto.randomUUID(),
          });
          setSheets((prev) => [...prev, withId]);
          setActiveId(withId.id);
        }
      } catch {
        alert('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportShare = (payload: SharePayload) => {
    if (payload.kind !== 'sheet') return;
    const imported = payload.data as Character;
    const next = normalizeCharacter({
      ...imported,
      id: crypto.randomUUID(),
      isLocked: false,
    });
    setSheets((prev) => [next, ...prev]);
    setActiveId(next.id);
    setShowShareImport(false);
  };

  const selectedRace = RACES.find((r) => r.id === active.raceId) ?? RACES[0];
  const selectedClass =
    CLASSES.find((c) => c.id === active.classId) ?? CLASSES[0];

  const humanAttr = active.humanBonusAttr ?? 'corpo';
  const raceBonus = {
    corpo:
      active.raceId === 'humano' && humanAttr === 'corpo'
        ? 1
        : selectedRace.bonus.corpo,
    mente:
      active.raceId === 'humano' && humanAttr === 'mente'
        ? 1
        : selectedRace.bonus.mente,
    espirito:
      active.raceId === 'humano' && humanAttr === 'espirito'
        ? 1
        : selectedRace.bonus.espirito,
  };

  const totalCorpo = active.corpo + raceBonus.corpo;
  const totalMente = active.mente + raceBonus.mente;
  const totalEspirito = active.espirito + raceBonus.espirito;

  const naturalPhysRes = calculateNaturalResistance(totalCorpo);
  const naturalMagicRes = calculateNaturalResistance(totalEspirito);
  const totalPhysRes = calculateTotalPhysicalResistance(
    (active.armorRes ?? 0) + (active.shieldResBonus ?? 0),
    totalCorpo
  );
  const totalMagicRes = calculateTotalMagicResistance(
    (active.magicRes ?? 0) +
      (active.armorMagicResBonus ?? 0) +
      (active.shieldMagicResBonus ?? 0),
    totalEspirito
  );

  const externalDefense =
    (active.armorDefBonus ?? 0) +
    (active.shieldBonus ?? 0) +
    (active.defenseBonus ?? 0);
  const externalMagicDefense =
    Math.max(0, active.magicDefenseBonus ?? 0) +
    Math.max(0, active.armorMagicDefBonus ?? 0) +
    Math.max(0, active.shieldMagicDefBonus ?? 0);

  const armorName = active.armorDesc.trim();
  const equippedArmor = (active.backpackItems ?? []).find(
    (item) => item.name.toLowerCase() === armorName.toLowerCase()
  );
  const armorAttribute =
    equippedArmor?.attribute ??
    ARMORS.find((armor) => armor.label === active.armorDesc)?.attribute ??
    OFFICIAL_ITEMS.find((item) => item.name === active.armorDesc)?.attribute;
  const defenseAttr = physicalDefenseAttribute(
    selectedClass.primaryAttr,
    armorAttribute
  );
  const defenseBaseValue = defenseAttr === 'mente' ? totalMente : totalCorpo;
  const defFisica = 10 + defenseBaseValue + externalDefense;
  const defMagica = 10 + totalEspirito + externalMagicDefense;
  const totalIniciativa = totalMente + (active.initiativeBonus ?? 0);
  const conditions = active.conditions ?? [];

  const {
    modal: rollModal,
    setModal: setRollModal,
    entries: rolls,
    pushEntry,
    clear: clearRolls,
    roll: rollDice,
  } = useDiceRoller();
  const previousRollSheetRef = useRef(active.id);

  useEffect(() => {
    if (previousRollSheetRef.current === active.id) return;
    previousRollSheetRef.current = active.id;
    clearRolls();
  }, [active.id, clearRolls]);
  const [newCondition, setNewCondition] = useState('');
  const [concentrationDraft, setConcentrationDraft] = useState('');
  const [printMode, setPrintMode] = useState<'blank' | 'snapshot'>('blank');
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const [showShareImport, setShowShareImport] = useState(false);

  useEffect(() => {
    const handleAfterPrint = () => setIsPrinting(false);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const blankPrint = isPrinting && printMode === 'blank';

  const addCondition = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (
      conditions.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      setNewCondition('');
      return;
    }
    updateActive({
      conditions: [
        ...conditions,
        {
          id: crypto.randomUUID(),
          name: trimmed,
          duration: '',
          suppressed: false,
        },
      ],
    });
    setNewCondition('');
  };

  const updateCondition = (id: string, patch: Partial<CharacterCondition>) => {
    updateActive({
      conditions: conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const removeCondition = (id: string) => {
    updateActive({ conditions: conditions.filter((c) => c.id !== id) });
  };

  const advanceRound = () => {
    const nextConditions = conditions
      .map((condition) =>
        typeof condition.remaining === 'number'
          ? { ...condition, remaining: Math.max(0, condition.remaining - 1) }
          : condition
      )
      .filter((condition) => condition.remaining !== 0);
    updateActive({
      round: (active.round ?? 1) + 1,
      conditions: nextConditions,
    });
  };

  const handleConcentrationTest = (damageForTest = 0) => {
    if (!active.concentration) return;
    if (concentrationTestRef.current !== null) {
      clearInterval(concentrationTestRef.current);
      concentrationTestRef.current = null;
    }
    const d6 = () => Math.floor(Math.random() * 6) + 1;
    const meta = 10 + Math.floor(Math.max(0, damageForTest) / 2);
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      const preview = [d6(), d6(), d6()];
      setRollModal({
        title: 'Teste de Concentração',
        subtitle: `3d6 + Espírito (${totalEspirito}) ≥ ${meta}`,
        isRolling: true,
        dice: preview,
        summary: 'Mantendo a concentração...',
      });
      if (ticks >= 6) {
        clearInterval(interval);
        concentrationTestRef.current = null;
        const finalDice = [d6(), d6(), d6()];
        const total = finalDice.reduce((a, b) => a + b, 0) + totalEspirito;
        const success = total >= meta;
        if (!success) {
          updateActive({ concentration: null });
        }
        setRollModal({
          title: success ? 'Concentração Mantida!' : 'Concentração Perdida',
          subtitle: `3d6 + Espírito (${totalEspirito}) ≥ ${meta}`,
          isRolling: false,
          dice: finalDice,
          summary: `[${finalDice.join(' + ')}] + ${totalEspirito} = ${total} • ${
            success ? 'O efeito continua.' : 'O efeito termina.'
          }`,
        });
        pushEntry({
          label: 'Teste de Concentração',
          subtitle: `3d6 + Espírito (${totalEspirito}) ≥ ${meta}`,
          detail: success ? 'Concentração mantida' : 'Concentração perdida',
          dice: finalDice,
          kept: finalDice,
          total,
          tag: null,
          tagKind: null,
        });
      }
    }, 60);
  };

  const startPrint = (mode: 'blank' | 'snapshot') => {
    setPrintMode(mode);
    setIsPrinting(true);
    setShowPrintModal(false);
    window.setTimeout(() => window.print(), 150);
  };

  const handleRollAttribute = (label: string, attrTotal: number) => {
    void rollDice({
      title: `Teste de ${label}`,
      subtitle: `3d6 + ${label} (${attrTotal})`,
      mode: '3d6',
      modifier: attrTotal,
    });
  };

  const handleRollBaseAttributes = () => {
    // Regra oficial do mini-d6:
    // Base 5 para cada atributo + Rolagem Mm (1, 2, 3 = +1 | 4, 5, 6 = +2) + modificador de classe
    const rollMm = () => (Math.floor(Math.random() * 6) + 1 >= 4 ? 2 : 1);
    const d3 = () => Math.floor(Math.random() * 3) + 1;

    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      const preview = [rollMm(), rollMm(), rollMm()];
      setRollModal({
        title: 'Gerando Atributos Iniciais (Regra Mm)',
        subtitle: `${selectedRace.name} • ${selectedClass.name}`,
        isRolling: true,
        dice: preview,
        summary: 'Rolando Mm (+1 ou +2), PV e PP...',
      });
      if (ticks >= 6) {
        clearInterval(interval);
        // Base 5 + Mm + Modificador da Classe (mínimo 4, máximo 10)
        const mmCorpo = rollMm();
        const mmMente = rollMm();
        const mmEspirito = rollMm();

        const c = Math.max(4, Math.min(10, 5 + mmCorpo + selectedClass.baseMod.corpo));
        const m = Math.max(4, Math.min(10, 5 + mmMente + selectedClass.baseMod.mente));
        const e = Math.max(4, Math.min(10, 5 + mmEspirito + selectedClass.baseMod.espirito));

        const nextTotalCorpo = c + raceBonus.corpo;
        const nextTotalEspirito = e + raceBonus.espirito;

        // Fórmulas Oficiais da Classe + bônus fixo de criação da v4.0
        const pvRoll =
          selectedClass.pvDice === 2
            ? d3() + d3() + selectedClass.pvBonus
            : d3() + selectedClass.pvBonus;

        const ppRoll =
          selectedClass.ppDice === 2
            ? d3() + d3() + selectedClass.ppBonus
            : d3() + selectedClass.ppBonus;

        const nextPv = Math.max(
          1,
          nextTotalCorpo + pvRoll + CREATION_PV_BONUS
        );
        const nextPp = Math.max(
          1,
          nextTotalEspirito + ppRoll + CREATION_PP_BONUS
        );

        const slotCount = getInitialPowersCount(selectedClass.id, selectedRace.id);
        const nextPowers = Array.from({ length: slotCount }, (_, i) => ({
          name: active.powers[i]?.name ?? '',
          level: active.powers[i]?.level ?? 1,
          pp: active.powers[i]?.pp ?? '0',
          notes: active.powers[i]?.notes ?? '',
        }));

        updateActive({
          corpo: c,
          mente: m,
          espirito: e,
          pvMax: nextPv,
          pvCurrent: nextPv,
          ppMax: nextPp,
          ppCurrent: nextPp,
          powers: nextPowers,
        });

        setRollModal({
          title: 'Ficha Inicial Gerada!',
          subtitle: `${selectedRace.name} • ${selectedClass.name}`,
          isRolling: false,
          dice: [c, m, e],
          extraDice: [nextPv, nextPp],
          summary: `Corpo: ${c} | Mente: ${m} | Espírito: ${e}  •  PV: ${nextPv} (${selectedClass.pvFormula} + ${CREATION_PV_BONUS} de criação) | PP: ${nextPp} (${selectedClass.ppFormula} + ${CREATION_PP_BONUS} de criação)`,
        });
        pushEntry({
          label: 'Ficha inicial gerada',
          subtitle: `${selectedRace.name} • ${selectedClass.name}`,
          detail: `Corpo ${c} • Mente ${m} • Espírito ${e} • PV ${nextPv} • PP ${nextPp}`,
          dice: [c, m, e],
          kept: [c, m, e],
          total: c + m + e,
          tag: null,
          tagKind: null,
        });
      }
    }, 60);
  };

  const handleRollPvPp = () => {
    const d3 = () => Math.floor(Math.random() * 3) + 1;
    const pvRoll =
      selectedClass.pvDice === 2
        ? d3() + d3() + selectedClass.pvBonus
        : d3() + selectedClass.pvBonus;

    const ppRoll =
      selectedClass.ppDice === 2
        ? d3() + d3() + selectedClass.ppBonus
        : d3() + selectedClass.ppBonus;

    const nextPv = Math.max(1, totalCorpo + pvRoll + CREATION_PV_BONUS);
    const nextPp = Math.max(1, totalEspirito + ppRoll + CREATION_PP_BONUS);

    updateActive({
      pvMax: nextPv,
      pvCurrent: nextPv,
      ppMax: nextPp,
      ppCurrent: nextPp,
    });

    setRollModal({
      title: 'PV e PP Recalculados!',
      subtitle: `${selectedClass.name} • Corpo ${totalCorpo} / Espírito ${totalEspirito}`,
      isRolling: false,
      dice: [pvRoll, ppRoll],
      summary: `PV: ${nextPv} (${totalCorpo} + ${selectedClass.pvFormula.replace('Corpo + ', '')} + ${CREATION_PV_BONUS} de criação) | PP: ${nextPp} (${totalEspirito} + ${selectedClass.ppFormula.replace('Espírito + ', '')} + ${CREATION_PP_BONUS} de criação)`,
    });
    pushEntry({
      label: 'PV e PP recalculados',
      subtitle: selectedClass.name,
      detail: `PV ${nextPv} • PP ${nextPp}`,
      dice: [pvRoll, ppRoll],
      kept: [pvRoll, ppRoll],
      total: nextPv + nextPp,
      tag: null,
      tagKind: null,
    });
  };

  const handleDeathSave = () => {
    const d6 = () => Math.floor(Math.random() * 6) + 1;
    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      const preview = [d6(), d6(), d6()];
      setRollModal({
        title: 'Teste de Morte (Melhor de 5)',
        subtitle: `3d6 + Corpo (${totalCorpo}) ≥ 12`,
        isRolling: true,
        dice: preview,
        summary: 'Testando resistência...',
      });
      if (ticks >= 6) {
        clearInterval(interval);
        const finalDice = [d6(), d6(), d6()];
        const total = finalDice.reduce((a, b) => a + b, 0) + totalCorpo;
        const success = total >= 12;
        const nextSucc = (active.deathSuccesses ?? 0) + (success ? 1 : 0);
        const nextFail = (active.deathFailures ?? 0) + (success ? 0 : 1);

        if (nextSucc >= 3) {
          updateActive({
            pvCurrent: 1,
            deathSuccesses: 0,
            deathFailures: 0,
          });
        } else {
          updateActive({
            deathSuccesses: nextSucc,
            deathFailures: nextFail,
          });
        }

        setRollModal({
          title: success ? 'Sucesso no Teste de Morte!' : 'Falha no Teste de Morte',
          subtitle: `3d6 + Corpo (${totalCorpo}) ≥ 12`,
          isRolling: false,
          dice: finalDice,
          summary: `[${finalDice.join(' + ')}] + ${totalCorpo} = ${total} • ${
            nextSucc >= 3
              ? '3 Sucessos! Personagem retornou com 1 PV!'
              : success
              ? `Sucessos: ${nextSucc}/3 | Falhas: ${nextFail}/3`
              : `Sucessos: ${nextSucc}/3 | Falhas: ${nextFail}/3`
          }`,
        });
        pushEntry({
          label: 'Teste de Morte',
          subtitle: `3d6 + Corpo (${totalCorpo}) ≥ 12`,
          detail:
            nextSucc >= 3
              ? '3 sucessos • retornou com 1 PV'
              : success
                ? `Sucesso • ${nextSucc}/3`
                : `Falha • ${nextFail}/3`,
          dice: finalDice,
          kept: finalDice,
          total,
          tag: null,
          tagKind: null,
        });
      }
    }, 60);
  };

  const [incomingDamage, setIncomingDamage] = useState<number>(0);
  const [damageType, setDamageType] = useState<DamageType>('fisico');
  const [selectedPowerIdx, setSelectedPowerIdx] = useState<number>(0);
  const [combatLog, setCombatLog] = useState<string>('');
  const [showShopModal, setShowShopModal] = useState<boolean>(false);
  const [lastDamage, setLastDamage] = useState<{
    pvBefore: number;
    concentrationBefore: ConcentrationEffect | null;
    amount: number;
    type: DamageType;
  } | null>(null);
  const concentrationTestRef = useRef<number | null>(null);
  const damagePreview = calculateDamage(
    incomingDamage,
    damageType,
    totalPhysRes,
    totalMagicRes
  );

  const applyDamage = () => {
    const nextPv = Math.max(0, active.pvCurrent - damagePreview.final);
    setLastDamage({
      pvBefore: active.pvCurrent,
      concentrationBefore: active.concentration ?? null,
      amount: damagePreview.final,
      type: damageType,
    });
    updateActive({ pvCurrent: nextPv });
    if (active.concentration) {
      handleConcentrationTest(damagePreview.final);
    }
    setCombatLog(
      `Recebeu ${damagePreview.final} de dano ${damageType} (${incomingDamage} bruto, redução ${damagePreview.reduction}, mínimo ${damagePreview.minimum}). PV: ${nextPv}/${active.pvMax}.`
    );
  };

  const undoDamage = () => {
    if (!lastDamage) return;
    if (concentrationTestRef.current !== null) {
      clearInterval(concentrationTestRef.current);
      concentrationTestRef.current = null;
    }
    updateActive({
      pvCurrent: lastDamage.pvBefore,
      concentration: lastDamage.concentrationBefore,
    });
    setCombatLog(
      `Dano desfeito. PV restaurado para ${lastDamage.pvBefore}/${active.pvMax}.`
    );
    setLastDamage(null);
    setRollModal(null);
  };

  const backpack = active.backpackItems ?? [];

  const handleBuyItem = (item: GameItem, customPrice?: number) => {
    const finalPrice = customPrice !== undefined ? customPrice : item.price;
    if (active.gold < finalPrice) return;
    const nextGold = active.gold - finalPrice;
    const existingIdx = backpack.findIndex((b) => b.name.toLowerCase() === item.name.toLowerCase());
    let nextBackpack: CharacterBackpackItem[];

    if (existingIdx >= 0) {
      nextBackpack = backpack.map((b, i) =>
        i === existingIdx ? { ...b, qty: b.qty + 1 } : b
      );
    } else {
      nextBackpack = [
        ...backpack,
        {
          id: crypto.randomUUID(),
          catalogId: item.id,
          name: item.name,
          category: item.category,
          attribute: item.attribute,
          qty: 1,
          price: item.price,
          effect: item.effect,
          isCustom: item.isCustom,
          isMagic: item.isMagic,
          twoHanded: item.isTwoHanded,
          res: item.res,
          defBonus: item.defBonus,
          magicDefBonus: item.magicDefBonus,
          magicResBonus: item.magicResBonus,
        },
      ];
    }

    updateActive({
      gold: nextGold,
      backpackItems: nextBackpack,
    });
  };

  const handleSellItem = (item: CharacterBackpackItem, sellPrice: number, qtyToSell: number = 1) => {
    const existingIdx = backpack.findIndex((b) => b.id === item.id || b.name.toLowerCase() === item.name.toLowerCase());
    if (existingIdx < 0) return;

    const currentItem = backpack[existingIdx];
    const actualQtyToSell = Math.min(currentItem.qty, Math.max(1, qtyToSell));
    const goldEarned = Math.max(0, sellPrice) * actualQtyToSell;
    const remainingQty = currentItem.qty - actualQtyToSell;

    let nextBackpack: CharacterBackpackItem[];
    if (remainingQty <= 0) {
      nextBackpack = backpack.filter((_, i) => i !== existingIdx);
    } else {
      nextBackpack = backpack.map((b, i) =>
        i === existingIdx ? { ...b, qty: remainingQty } : b
      );
    }

    // Se o item foi totalmente vendido (ou restou 0), desequipar slots correspondentes
    const updates: Partial<Character> = {
      gold: active.gold + goldEarned,
      backpackItems: nextBackpack,
    };

    if (remainingQty <= 0) {
      if (active.weaponMain === currentItem.name) {
        updates.weaponMain = '';
        if (active.weaponSec === 'Ocupada (Arma de 2 Mãos)') {
          updates.weaponSec = '';
        }
      }
      if (active.weaponSec === currentItem.name) {
        updates.weaponSec = '';
      }
      if (active.armorDesc === currentItem.name) {
        updates.armorDesc = '';
        updates.armorRes = 0;
        updates.armorDefBonus = 0;
        updates.armorMagicDefBonus = 0;
        updates.armorMagicResBonus = 0;
      }
      if (active.shieldDesc === currentItem.name) {
        updates.shieldDesc = '';
        updates.shieldBonus = 0;
        updates.shieldResBonus = 0;
        updates.shieldMagicDefBonus = 0;
        updates.shieldMagicResBonus = 0;
      }
    }

    updateActive(updates);
  };

  const handleEquipItem = (
    item: CharacterBackpackItem,
    slot: 'weaponMain' | 'weaponSec' | 'armor' | 'shield'
  ) => {
    if (slot === 'weaponMain') {
      const is2H = item.twoHanded || item.name.includes('[2 Mãos]');
      updateActive({
        weaponMain: item.name,
        weaponSec: is2H ? 'Ocupada (Arma de 2 Mãos)' : active.weaponSec === 'Ocupada (Arma de 2 Mãos)' ? '' : active.weaponSec,
      });
    } else if (slot === 'weaponSec') {
      updateActive({ weaponSec: item.name });
    } else if (slot === 'armor') {
      updateActive({
        armorDesc: item.name,
        armorRes: item.res ?? 0,
        armorDefBonus: item.defBonus ?? 0,
        armorMagicDefBonus: item.magicDefBonus ?? 0,
        armorMagicResBonus: item.magicResBonus ?? 0,
      });
    } else if (slot === 'shield') {
      updateActive({
        shieldDesc: item.name,
        shieldBonus: item.defBonus ?? 0,
        shieldResBonus: item.res ?? 0,
        shieldMagicDefBonus: item.magicDefBonus ?? 0,
        shieldMagicResBonus: item.magicResBonus ?? 0,
      });
    }
  };

  const handleUnequipSlot = (slot: 'weaponMain' | 'weaponSec' | 'armor' | 'shield') => {
    if (slot === 'weaponMain') {
      updateActive({
        weaponMain: '',
        weaponSec: active.weaponSec === 'Ocupada (Arma de 2 Mãos)' ? '' : active.weaponSec,
      });
    } else if (slot === 'weaponSec') {
      updateActive({ weaponSec: '' });
    } else if (slot === 'armor') {
      updateActive({
        armorDesc: '',
        armorRes: 0,
        armorDefBonus: 0,
        armorMagicDefBonus: 0,
        armorMagicResBonus: 0,
      });
    } else if (slot === 'shield') {
      updateActive({
        shieldDesc: '',
        shieldBonus: 0,
        shieldResBonus: 0,
        shieldMagicDefBonus: 0,
        shieldMagicResBonus: 0,
      });
    }
  };

  const isTwoHandedMain = isTwoHandedWeapon(
    active.weaponMain,
    active.backpackItems
  );

  const hasOffHandConflict =
    isTwoHandedMain &&
    ((active.weaponSec.trim() !== '' &&
      active.weaponSec.trim() !== 'Ocupada (Arma de 2 Mãos)') ||
      active.shieldDesc.trim() !== '');

  const sheetContextValue: SheetContextValue = {
    active,
    sheets,
    setActiveId,
    sheetTab,
    setSheetTab,
    isPrinting,
    rolls,
    updateActive,
    updatePower,
    handleNew,
    handleDuplicate,
    handleDelete,
    handleExport,
    handleImport,
    setSharePayload,
    setShowShareImport,
    setShowPrintModal,
    classPowers,
    selectedRace,
    selectedClass,
    humanAttr,
    raceBonus,
    totalCorpo,
    totalMente,
    totalEspirito,
    naturalPhysRes,
    naturalMagicRes,
    totalPhysRes,
    totalMagicRes,
    defFisica,
    defMagica,
    defenseAttr,
    defenseBaseValue,
    totalIniciativa,
    externalDefense,
    externalMagicDefense,
    blankPrint,
    conditions,
    newCondition,
    setNewCondition,
    addCondition,
    updateCondition,
    removeCondition,
    advanceRound,
    concentrationDraft,
    setConcentrationDraft,
    handleConcentrationTest,
    inspectingPower,
    setInspectingPower,
    handleRollAttribute,
    handleRollBaseAttributes,
    handleRollPvPp,
    handleDeathSave,
    incomingDamage,
    setIncomingDamage,
    damageType,
    setDamageType,
    applyDamage,
    damagePreview,
    lastDamage,
    undoDamage,
    combatLog,
    setCombatLog,
    selectedPowerIdx,
    setSelectedPowerIdx,
    backpack,
    handleEquipItem,
    handleUnequipSlot,
    hasOffHandConflict,
    setShowShopModal,
  };

  return (
    <SheetContext.Provider value={sheetContextValue}>
    <div className="mx-auto max-w-5xl px-4 py-6 pb-24 sm:pb-6">
      {/* Barra de Gerenciamento (Oculta na impressão) */}
      <SheetToolbar />

      <StatusDock />

      <details id="dice-roller" className="no-print group mb-4 rounded-xl border border-slate-800 bg-slate-900/70">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold text-slate-200 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <Dices className="h-4 w-4 text-indigo-400" aria-hidden="true" />
            Rolador de dados
          </span>
          <span className="text-[11px] font-normal text-slate-400 group-open:hidden">
            Abrir
          </span>
          <span className="hidden text-[11px] font-normal text-slate-400 group-open:inline">
            Recolher
          </span>
        </summary>
        <div className="border-t border-slate-800 p-3">
          <DiceRoller
            corpo={totalCorpo}
            mente={totalMente}
            espirito={totalEspirito}
          />
        </div>
      </details>

      {/* Área da Ficha (Imprimível em A4) */}
      <SheetBody />

      <MobileActionBar />

      {sharePayload && (
        <ShareModal
          payload={sharePayload}
          onClose={() => setSharePayload(null)}
        />
      )}

      {showShareImport && (
        <ShareImportModal
          expectedKind="sheet"
          onConfirm={handleImportShare}
          onClose={() => setShowShareImport(false)}
        />
      )}

      {/* Modal de Impressão */}
      {showPrintModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowPrintModal(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-100">
                  Imprimir ficha
                </h3>
                <p className="text-xs text-slate-400">
                  Escolha o que vai para o papel.
                </p>
              </div>
              <button
                onClick={() => setShowPrintModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPrintMode('blank')}
                className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  printMode === 'blank'
                    ? 'border-emerald-500 bg-emerald-950/50'
                    : 'border-slate-700 bg-slate-800/60 hover:bg-slate-800'
                }`}
              >
                <span className="block text-sm font-bold text-emerald-300">
                  Ficha em branco
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-400">
                  PV/PP, XP, PO, condições e quantidades em branco.
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPrintMode('snapshot')}
                className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  printMode === 'snapshot'
                    ? 'border-sky-500 bg-sky-950/50'
                    : 'border-slate-700 bg-slate-800/60 hover:bg-slate-800'
                }`}
              >
                <span className="block text-sm font-bold text-sky-300">
                  Ficha preenchida
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-400">
                  Imprime o estado atual completo.
                </span>
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-slate-700 bg-white p-3 text-slate-900 shadow-inner">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Prévia simplificada
              </div>
              <div className="mt-2 border-b border-slate-300 pb-1 text-sm font-bold">
                Mini-d6 — Ficha de Personagem
              </div>
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                <span>
                  <strong>Nome:</strong> {active.name || '—'}
                </span>
                <span>
                  <strong>Nível:</strong> {active.level}
                </span>
                <span>
                  <strong>Raça:</strong> {selectedRace.name}
                </span>
                <span>
                  <strong>Classe:</strong> {selectedClass.name}
                </span>
                <span>
                  <strong>Corpo:</strong> {totalCorpo}
                </span>
                <span>
                  <strong>Mente:</strong> {totalMente}
                </span>
                <span>
                  <strong>Espírito:</strong> {totalEspirito}
                </span>
                <span>
                  <strong>Def:</strong> {defFisica} / {defMagica}
                </span>
                <span>
                  <strong>PV:</strong>{' '}
                  {printMode === 'blank' ? '___' : active.pvCurrent}/
                  {active.pvMax}
                </span>
                <span>
                  <strong>PP:</strong>{' '}
                  {printMode === 'blank' ? '___' : active.ppCurrent}/
                  {active.ppMax}
                </span>
              </div>
              <div className="mt-2 border-t border-slate-300 pt-1 text-[11px]">
                <strong>Condições:</strong>{' '}
                {printMode === 'blank'
                  ? '________________________________'
                  : conditions.length > 0
                    ? conditions
                        .map(
                          (condition) =>
                            `${condition.name}${
                              condition.suppressed ? ' (suprimida)' : ''
                            }`
                        )
                        .join(', ')
                    : 'Nenhuma'}
              </div>
              <div className="mt-2 text-[10px] text-slate-500">
                A prévia é simplificada; o layout final segue a ficha impressa.
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => startPrint(printMode)}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                <Printer className="h-4 w-4" /> Imprimir agora
              </button>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal da Loja */}
      {showShopModal && (
        <ShopModal
          gold={active.gold}
          backpackItems={backpack}
          onBuyItem={handleBuyItem}
          onSellItem={handleSellItem}
          onClose={() => setShowShopModal(false)}
        />
      )}

      {/* Modal Animado de Rolagem de Atributos e Status */}
      {rollModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => !rollModal.isRolling && setRollModal(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-indigo-700/60 bg-slate-900 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-100">
                  {rollModal.title}
                </h3>
                <p className="text-xs text-slate-400">{rollModal.subtitle}</p>
              </div>
              {!rollModal.isRolling && (
                <button
                  onClick={() => setRollModal(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                {rollModal.dice.map((d, i) => (
                  <span
                    key={i}
                    className={`flex h-11 w-11 items-center justify-center rounded-lg border text-lg font-extrabold ${
                      rollModal.isRolling
                        ? 'animate-bounce border-indigo-500 bg-indigo-950 text-indigo-200'
                        : 'border-emerald-600/60 bg-slate-800 text-white'
                    }`}
                  >
                    {d}
                  </span>
                ))}

                {rollModal.extraDice && (
                  <>
                    <span className="mx-1 text-slate-500">+</span>
                    {rollModal.extraDice.map((d, i) => (
                      <span
                        key={i}
                        className={`flex h-11 w-11 items-center justify-center rounded-lg border text-lg font-extrabold ${
                          rollModal.isRolling
                            ? 'animate-bounce border-sky-500 bg-sky-950 text-sky-200'
                            : 'border-sky-600/60 bg-slate-800 text-sky-300'
                        }`}
                      >
                        {d}
                      </span>
                    ))}
                  </>
                )}
              </div>

              <p className="text-center text-sm font-semibold text-slate-200">
                {rollModal.summary}
              </p>

              {!rollModal.isRolling && (
                <button
                  onClick={() => setRollModal(null)}
                  className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Fechar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
    </SheetContext.Provider>
  );
}
