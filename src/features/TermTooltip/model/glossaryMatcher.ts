import { GLOSSARY_TERMS } from '@/entities/glossary';
import { createTextMatcher } from '@/shared/lib';

/**
 * Матчер строится один раз на модуль: шаблоны — название термина,
 * английское название и все алиасы из глоссария.
 */
export const glossaryMatcher = createTextMatcher(
  GLOSSARY_TERMS.map((term) => ({
    id: term.id,
    patterns: [
      term.term,
      ...(term.englishTerm ? [term.englishTerm] : []),
      ...term.aliases,
    ],
  })),
);
