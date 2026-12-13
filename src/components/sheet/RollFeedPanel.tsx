import { Card } from '../ui/Card';
import { SectionHeader } from '../ui/SectionHeader';
import { RollFeed } from '../dice/RollFeed';
import { useSheet } from './context';

interface RollFeedPanelProps {
  limit?: number;
  title?: string;
}

export function RollFeedPanel({
  limit = 3,
  title = 'Últimas rolagens',
}: RollFeedPanelProps) {
  const { rolls } = useSheet();

  return (
    <Card className="print-card">
      <SectionHeader
        title={title}
        hint="rolagem"
        subtitle="Resultados recentes desta ficha"
      />
      <RollFeed
        entries={rolls}
        limit={limit}
        emptyText="Role um atributo, iniciativa ou ataque para começar."
      />
    </Card>
  );
}
