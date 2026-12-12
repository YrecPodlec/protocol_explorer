import { Fragment } from 'react';
import Link from 'next/link';
import { cn, parseInlineTokens } from '@/shared/lib';
import { Badge, Card } from '@/shared/ui';
import {
  getGlossaryCategoryMeta,
  getRelatedGlossaryTerms,
} from '../model/helpers';
import type { GlossaryTerm } from '../model/types';
import styles from './TermCard.module.scss';

function renderInline(text: string) {
  return parseInlineTokens(text).map((token, idx) => {
    if (token.type === 'code') return <code key={idx}>{token.value}</code>;
    if (token.type === 'bold') return <strong key={idx}>{token.value}</strong>;
    return <Fragment key={idx}>{token.value}</Fragment>;
  });
}

export interface TermCardProps {
  term: GlossaryTerm;
  highlighted?: boolean;
  onSelectRelatedTerm?: (termId: string) => void;
  className?: string;
}

export function TermCard({
  term,
  highlighted = false,
  onSelectRelatedTerm,
  className,
}: TermCardProps) {
  const category = getGlossaryCategoryMeta(term.category);
  const relatedTerms = getRelatedGlossaryTerms(term);
  const hasFooter =
    relatedTerms.length > 0 || (term.relatedProtocols?.length ?? 0) > 0;

  return (
    <Card
      as="article"
      id={term.id}
      padding="md"
      className={cn(styles.card, highlighted && styles.highlighted, className)}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h3 className={styles.title}>{term.term}</h3>
          {term.englishTerm && (
            <span className={styles.english}>{term.englishTerm}</span>
          )}
        </div>
        <Badge variant="default" size="sm">
          {category.label}
        </Badge>
      </div>

      <p className={styles.shortDef}>{renderInline(term.shortDefinition)}</p>
      <p className={styles.explanation}>{renderInline(term.fullExplanation)}</p>

      {term.example && (
        <div className={styles.example}>
          <span className={styles.exampleLabel}>Пример</span>
          <code>{term.example}</code>
        </div>
      )}

      {hasFooter && (
        <div className={styles.footer}>
          {relatedTerms.length > 0 && (
            <div className={styles.relationRow}>
              <span className={styles.relationLabel}>Связанные понятия:</span>
              {relatedTerms.map((related) =>
                onSelectRelatedTerm ? (
                  <button
                    key={related.id}
                    type="button"
                    className={styles.termChip}
                    onClick={() => onSelectRelatedTerm(related.id)}
                  >
                    {related.term}
                  </button>
                ) : (
                  <a
                    key={related.id}
                    href={`#${related.id}`}
                    className={styles.termChip}
                  >
                    {related.term}
                  </a>
                ),
              )}
            </div>
          )}

          {term.relatedProtocols && term.relatedProtocols.length > 0 && (
            <div className={styles.relationRow}>
              <span className={styles.relationLabel}>Протоколы:</span>
              {term.relatedProtocols.map((slug) => (
                <Link
                  key={slug}
                  href={`/protocols/${slug}`}
                  className={styles.protocolChip}
                >
                  {slug}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
