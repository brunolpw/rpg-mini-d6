import { Card } from '../ui/Card';
import { SectionHeader } from '../ui/SectionHeader';
import { useSheet } from './context';

export function NotesSection() {
  const { active, updateActive, printDataHidden } = useSheet();

  return (
    <Card className="print-card">
      <SectionHeader
        title="Anotações"
        hint="anotacoes"
        subtitle="História, contatos, pistas e lembretes da campanha"
      />
      <textarea
        value={printDataHidden ? '' : active.notes}
        onChange={(event) => updateActive({ notes: event.target.value })}
        rows={12}
        placeholder={
          printDataHidden
            ? ''
            : 'Escreva aqui a história do personagem, NPCs, pistas, dívidas, objetivos...'
        }
        className="print-input w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
      />
    </Card>
  );
}
