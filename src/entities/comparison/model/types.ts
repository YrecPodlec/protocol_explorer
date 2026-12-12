export interface ComparisonItem {
  /** Уникальный id внутри таблицы (ключ в значениях строк) */
  id: string;
  name: string;
  /** slug протокола из entities/protocol, если у варианта есть карточка */
  protocolSlug?: string;
  tagline: string;
  pros: string[];
  cons: string[];
  bestFor: string;
}

export interface ComparisonCriterion {
  id: string;
  label: string;
  hint?: string;
}

export interface ComparisonRow {
  criterionId: string;
  /** Значения по id вариантов: ключи должны совпадать с ComparisonItem.id */
  values: Record<string, string>;
  /** id варианта, который в этой строке выигрывает (опционально, для подсветки) */
  winnerId?: string;
}

export interface ComparisonVerdict {
  headline: string;
  text: string;
  recommendations: Array<{
    itemId: string;
    when: string;
  }>;
}

export interface Comparison {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  items: ComparisonItem[];
  criteria: ComparisonCriterion[];
  rows: ComparisonRow[];
  verdict: ComparisonVerdict;
  /** id терминов из entities/glossary для блока «Подробнее» */
  glossaryTermIds?: string[];
}
