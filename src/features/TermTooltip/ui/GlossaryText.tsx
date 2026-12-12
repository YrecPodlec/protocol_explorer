import { Fragment, type ReactNode } from 'react';
import { getGlossaryTermById } from '@/entities/glossary';
import { parseInlineTokens } from '@/shared/lib';
import { glossaryMatcher } from '../model/glossaryMatcher';
import { TermTooltip } from './TermTooltip';

export interface GlossaryTextProps {
  text: string;
  /** Подсвечивать только первое вхождение каждого термина (по умолчанию — да). */
  firstOnly?: boolean;
  /** id терминов, которые не нужно подсвечивать. */
  exclude?: ReadonlyArray<string>;
}

/**
 * Разбирает inline-разметку (`code`, **bold**) и оборачивает найденные
 * термины глоссария в интерактивную подсказку `TermTooltip`.
 */
export function GlossaryText({
  text,
  firstOnly = true,
  exclude,
}: GlossaryTextProps) {
  const tokens = parseInlineTokens(text);
  const seenIds = new Set<string>(exclude ?? []);

  const renderWithTooltips = (chunk: string, keyPrefix: string): ReactNode => {
    const segments = glossaryMatcher.segment(chunk, {
      firstOnly,
      exclude: firstOnly ? Array.from(seenIds) : exclude,
    });

    return segments.map((segment, idx): ReactNode => {
      if (segment.type === 'text') return segment.value;

      const term = getGlossaryTermById(segment.id);
      if (!term) return segment.value;

      if (firstOnly) {
        seenIds.add(segment.id);
      }

      return (
        <TermTooltip
          key={`${keyPrefix}-${segment.id}-${idx}`}
          termId={term.id}
          title={term.term}
          englishTitle={term.englishTerm}
          definition={term.shortDefinition}
        >
          {segment.value}
        </TermTooltip>
      );
    });
  };

  return (
    <>
      {tokens.map((token, index): ReactNode => {
        if (token.type === 'code') {
          return <code key={`c-${index}`}>{token.value}</code>;
        }
        if (token.type === 'bold') {
          return (
            <strong key={`b-${index}`}>
              {renderWithTooltips(token.value, `b-${index}`)}
            </strong>
          );
        }
        return (
          <Fragment key={`t-${index}`}>
            {renderWithTooltips(token.value, `t-${index}`)}
          </Fragment>
        );
      })}
    </>
  );
}
