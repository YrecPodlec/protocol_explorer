import { COMPARISONS_DATA } from '@/entities/comparison';
import { GLOSSARY_TERMS } from '@/entities/glossary';
import { PROTOCOLS_DATA } from '@/entities/protocol';
import { SCENARIOS_DATA } from '@/entities/scenario';
import { ProtocolCatalog } from '@/widgets/ProtocolCatalog';

export default function HomePage() {
  return (
    <ProtocolCatalog
      protocols={PROTOCOLS_DATA}
      glossaryCount={GLOSSARY_TERMS.length}
      scenariosCount={SCENARIOS_DATA.length}
      comparisonsCount={COMPARISONS_DATA.length}
    />
  );
}
