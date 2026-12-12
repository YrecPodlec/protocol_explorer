import type { ReactNode } from 'react';
import { getGlossaryTermById } from '@/entities/glossary';
import { TermTooltip } from './TermTooltip';

export interface TermProps {
  /** id термина из глоссария, например `nat` или `handshake` */
  id: string;
  /** Отображаемый текст; по умолчанию — название термина. */
  children?: ReactNode;
}

/** Явная подсказка для конкретного термина: `<Term id="nat">NAT</Term>`. */
export function Term({ id, children }: TermProps) {
  const term = getGlossaryTermById(id);
  if (!term) return <>{children}</>;

  return (
    <TermTooltip
      termId={term.id}
      title={term.term}
      englishTitle={term.englishTerm}
      definition={term.shortDefinition}
    >
      {children ?? term.term}
    </TermTooltip>
  );
}
