import { AttributesSection } from './AttributesSection';
import { BackpackPanel } from './BackpackPanel';
import { CombatStatusSection } from './CombatStatusSection';
import { ConditionsSection } from './ConditionsSection';
import { EquipmentSlots } from './EquipmentSlots';
import { IdentitySection } from './IdentitySection';
import { NotesSection } from './NotesSection';
import { PowersSection } from './PowersSection';

/** Layout completo da ficha, usado em "Ver tudo" e na impressão. */
export function FullSections() {
  return (
    <>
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

      <NotesSection />
    </>
  );
}
