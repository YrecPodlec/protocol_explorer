import { COMPARISONS_DATA } from './comparisonsData';
import type { Comparison, ComparisonItem, ComparisonRow } from './types';

const COMPARISON_MAP = new Map<string, Comparison>(
  COMPARISONS_DATA.map((comparison) => [comparison.slug, comparison]),
);

export function getComparisonBySlug(slug: string): Comparison | undefined {
  return COMPARISON_MAP.get(slug);
}

export function getAllComparisonSlugs(): string[] {
  return COMPARISONS_DATA.map((comparison) => comparison.slug);
}

/** Сравнения, в которых участвует протокол (по slug карточки протокола). */
export function getComparisonsByProtocol(protocolSlug: string): Comparison[] {
  return COMPARISONS_DATA.filter((comparison) =>
    comparison.items.some((item) => item.protocolSlug === protocolSlug),
  );
}

export function getComparisonItem(
  comparison: Comparison,
  itemId: string,
): ComparisonItem | undefined {
  return comparison.items.find((item) => item.id === itemId);
}

export interface ResolvedComparisonRow {
  criterionId: string;
  label: string;
  hint?: string;
  winnerId?: string;
  cells: Array<{ itemId: string; value: string }>;
}

/** Разворачивает строки таблицы в удобный для рендера вид: подпись критерия + ячейки в порядке items. */
export function resolveComparisonRows(
  comparison: Comparison,
): ResolvedComparisonRow[] {
  const criteria = new Map(comparison.criteria.map((c) => [c.id, c]));

  return comparison.rows.map((row: ComparisonRow) => {
    const criterion = criteria.get(row.criterionId);
    return {
      criterionId: row.criterionId,
      label: criterion?.label ?? row.criterionId,
      hint: criterion?.hint,
      winnerId: row.winnerId,
      cells: comparison.items.map((item) => ({
        itemId: item.id,
        value: row.values[item.id] ?? '—',
      })),
    };
  });
}
