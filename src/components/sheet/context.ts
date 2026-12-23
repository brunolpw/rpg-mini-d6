import { createContext, useContext, type ChangeEvent } from 'react';
import type { ClassInfo, RaceInfo } from '../../data/gameData';
import type { ClassPowerInfo } from '../../utils/markdownParser';
import type { SharePayload } from '../../utils/share';
import type { RollFeedEntry } from '../dice/useDiceRoller';
import type {
  Character,
  CharacterBackpackItem,
  CharacterCondition,
  DamageType,
  PowerSlot,
} from './model';

export interface DamagePreview {
  final: number;
  minimum: number;
  reduction: number;
}

export interface LastDamage {
  pvBefore: number;
  concentrationBefore: Character['concentration'];
  amount: number;
  type: DamageType;
}

export type EquipSlot = 'weaponMain' | 'weaponSec' | 'armor' | 'shield';

export const SHEET_TABS = [
  'summary',
  'combat',
  'powers',
  'equipment',
  'notes',
  'all',
] as const;

export type SheetTab = (typeof SHEET_TABS)[number];

export function isSheetTab(value: string | null): value is SheetTab {
  return !!value && (SHEET_TABS as readonly string[]).includes(value);
}

export interface InspectingPower {
  info: ClassPowerInfo;
  currentLevel: 1 | 2 | 3;
}

export interface SheetContextValue {
  // Ficha ativa e coleção
  active: Character;
  sheets: Character[];
  setActiveId: (id: string) => void;
  sheetTab: SheetTab;
  setSheetTab: (tab: SheetTab) => void;
  isPrinting: boolean;
  rolls: RollFeedEntry[];
  updateActive: (patch: Partial<Character>) => void;
  updatePower: (index: number, patch: Partial<PowerSlot>) => void;

  // Ferramentas da ficha
  handleNew: () => void;
  handleDuplicate: () => void;
  handleDelete: () => void;
  handleExport: () => void;
  handleImport: (event: ChangeEvent<HTMLInputElement>) => void;
  setSharePayload: (payload: SharePayload | null) => void;
  setShowShareImport: (value: boolean) => void;
  setShowPrintModal: (value: boolean) => void;

  // Dados derivados
  classPowers: Record<string, ClassPowerInfo[]>;
  selectedRace: RaceInfo;
  selectedClass: ClassInfo;
  humanAttr: 'corpo' | 'mente' | 'espirito';
  raceBonus: { corpo: number; mente: number; espirito: number };
  totalCorpo: number;
  totalMente: number;
  totalEspirito: number;
  naturalPhysRes: number;
  naturalMagicRes: number;
  totalPhysRes: number;
  totalMagicRes: number;
  defFisica: number;
  defMagica: number;
  defenseAttr: 'corpo' | 'mente';
  defenseBaseValue: number;
  totalIniciativa: number;
  externalDefense: number;
  externalMagicDefense: number;
  cappedExternalDefense: number;
  cappedExternalMagicDefense: number;
  blankPrint: boolean;

  // Condições e concentração
  conditions: CharacterCondition[];
  newCondition: string;
  setNewCondition: (value: string) => void;
  addCondition: (name: string) => void;
  updateCondition: (id: string, patch: Partial<CharacterCondition>) => void;
  removeCondition: (id: string) => void;
  advanceRound: () => void;
  concentrationDraft: string;
  setConcentrationDraft: (value: string) => void;
  handleConcentrationTest: (damageForTest?: number) => void;

  // Poderes
  inspectingPower: InspectingPower | null;
  setInspectingPower: (value: InspectingPower | null) => void;

  // Rolagens
  handleRollAttribute: (label: string, attrTotal: number) => void;
  handleRollBaseAttributes: () => void;
  handleRollPvPp: () => void;
  handleDeathSave: () => void;

  // Combate
  incomingDamage: number;
  setIncomingDamage: (value: number) => void;
  damageType: DamageType;
  setDamageType: (value: DamageType) => void;
  applyDamage: () => void;
  damagePreview: DamagePreview;
  lastDamage: LastDamage | null;
  undoDamage: () => void;
  combatLog: string;
  setCombatLog: (value: string) => void;
  selectedPowerIdx: number;
  setSelectedPowerIdx: (value: number) => void;

  // Equipamento e mochila
  backpack: CharacterBackpackItem[];
  handleEquipItem: (item: CharacterBackpackItem, slot: EquipSlot) => void;
  handleUnequipSlot: (slot: EquipSlot) => void;
  hasOffHandConflict: boolean;
  setShowShopModal: (value: boolean) => void;
}

export const SheetContext = createContext<SheetContextValue | null>(null);

export function useSheet(): SheetContextValue {
  const value = useContext(SheetContext);
  if (!value) {
    throw new Error('useSheet must be used inside SheetContext.Provider');
  }
  return value;
}
