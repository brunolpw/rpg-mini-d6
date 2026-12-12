import { AttributesSection } from './AttributesSection';
import { BackpackPanel } from './BackpackPanel';
import { CombatStatusSection } from './CombatStatusSection';
import { ConditionsSection } from './ConditionsSection';
import { EquipmentSlots } from './EquipmentSlots';
import { IdentitySection } from './IdentitySection';
import { PowersSection } from './PowersSection';

export function SheetBody() {
  return (
    <div className="print-sheet space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <IdentitySection />

      {/* Atributos e Status de Combate */}
      <div className="grid gap-4 md:grid-cols-2">
        <AttributesSection />
        <CombatStatusSection />
        <ConditionsSection />
      </div>

      <PowersSection />

      {/* Equipamentos e Mochila */}
      <div className="grid gap-4 md:grid-cols-2">
        <EquipmentSlots />
        <BackpackPanel />
      </div>
    </div>
  );
}
