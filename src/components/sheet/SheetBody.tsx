import {
  Backpack,
  FileText,
  LayoutDashboard,
  ScrollText,
  Sparkles,
  Swords,
} from 'lucide-react';

import { Tabs, type TabItem } from '../ui/Tabs';
import { AttributesSection } from './AttributesSection';
import { BackpackPanel } from './BackpackPanel';
import { CombatQuickActions } from './CombatQuickActions';
import { CombatStatusSection } from './CombatStatusSection';
import { ConditionsSection } from './ConditionsSection';
import { EquipmentSlots } from './EquipmentSlots';
import { FullSections } from './FullSections';
import { IdentitySection } from './IdentitySection';
import { NotesSection } from './NotesSection';
import { PowersSection } from './PowersSection';
import { RollFeedPanel } from './RollFeedPanel';
import { useSheet, type SheetTab } from './context';

const TABS: TabItem[] = [
  {
    id: 'summary',
    label: 'Resumo',
    icon: <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: 'combat',
    label: 'Combate',
    icon: <Swords className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: 'powers',
    label: 'Poderes',
    icon: <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: 'equipment',
    label: 'Equipamento',
    icon: <Backpack className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: 'notes',
    label: 'Anotações',
    icon: <FileText className="h-3.5 w-3.5" aria-hidden="true" />,
  },
  {
    id: 'all',
    label: 'Ver tudo',
    icon: <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export function SheetBody() {
  const { isPrinting, sheetTab, setSheetTab } = useSheet();

  if (isPrinting) {
    return (
      <div className="print-sheet space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <FullSections />
      </div>
    );
  }

  return (
    <div className="print-sheet space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:p-6">
      <Tabs
        idPrefix="sheet"
        tabs={TABS}
        value={sheetTab}
        onChange={(id) => setSheetTab(id as SheetTab)}
        className="no-print"
      />

      <div
        role="tabpanel"
        id="sheet-panel"
        aria-labelledby={`sheet-tab-${sheetTab}`}
        tabIndex={0}
        className="space-y-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
      >
        {sheetTab === 'summary' && (
          <>
            <IdentitySection />
            <div className="grid gap-4 md:grid-cols-2">
              <AttributesSection />
              <CombatStatusSection />
            </div>
            <CombatQuickActions />
            <RollFeedPanel limit={3} />
          </>
        )}

        {sheetTab === 'combat' && (
          <>
            <CombatQuickActions />
            <ConditionsSection />
            <RollFeedPanel limit={12} title="Histórico de rolagens" />
          </>
        )}

        {sheetTab === 'powers' && <PowersSection />}

        {sheetTab === 'equipment' && (
          <div className="grid gap-4 md:grid-cols-2">
            <EquipmentSlots />
            <BackpackPanel />
          </div>
        )}

        {sheetTab === 'notes' && <NotesSection />}

        {sheetTab === 'all' && <FullSections />}
      </div>
    </div>
  );
}
