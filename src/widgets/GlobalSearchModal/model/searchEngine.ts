import type { SearchItem, SearchItemKind } from './types';

export interface PreparedSearchItem {
  item: SearchItem;
  title: Field;
  keywords: Field[];
  subtitle: Field;
  description: Field;
}

interface Field {
  /** Нормализованный текст: нижний регистр, ё→е */
  norm: string;
  /** Только буквы и цифры — позволяет находить «wifi» по «Wi-Fi» */
  compact: string;
}

export interface SearchResults {
  protocols: SearchItem[];
  terms: SearchItem[];
}

export const RESULTS_LIMIT_PER_KIND = 8;

export function normalizeText(value: string): string {
  return value.toLowerCase().replace(/ё/g, 'е').trim();
}

function toCompact(value: string): string {
  return value.replace(/[^\p{L}\p{N}]+/gu, '');
}

function toField(value: string | undefined): Field {
  const norm = normalizeText(value ?? '');
  return { norm, compact: toCompact(norm) };
}

export function prepareSearchItems(
  items: ReadonlyArray<SearchItem>,
): PreparedSearchItem[] {
  return items.map((item) => ({
    item,
    title: toField(item.title),
    keywords: item.keywords.map(toField),
    subtitle: toField(item.subtitle),
    description: toField(item.description),
  }));
}

export function tokenize(query: string): string[] {
  return normalizeText(query).split(/\s+/).filter(Boolean);
}

function includesToken(field: Field, token: string, compactToken: string): boolean {
  return (
    field.norm.includes(token) ||
    (compactToken.length > 1 && field.compact.includes(compactToken))
  );
}

function isWordStart(norm: string, token: string): boolean {
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(token)}`, 'u').test(norm);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

/** Оценка одного токена: чем точнее и «выше» поле совпадения, тем больше баллов. 0 — нет совпадения. */
function scoreToken(prepared: PreparedSearchItem, token: string): number {
  const compactToken = toCompact(token);
  const { title, keywords, subtitle, description } = prepared;

  if (title.norm === token || title.compact === compactToken) return 100;
  if (title.norm.startsWith(token)) return 80;
  if (keywords.some((k) => k.norm === token)) return 70;
  if (isWordStart(title.norm, token)) return 60;
  if (keywords.some((k) => k.norm.startsWith(token))) return 50;
  if (includesToken(title, token, compactToken)) return 45;
  if (keywords.some((k) => isWordStart(k.norm, token))) return 35;
  if (keywords.some((k) => includesToken(k, token, compactToken))) return 28;
  if (includesToken(subtitle, token, compactToken)) return 20;
  if (description.norm.includes(token)) return 8;
  return 0;
}

export function searchItems(
  prepared: ReadonlyArray<PreparedSearchItem>,
  query: string,
  limitPerKind: number = RESULTS_LIMIT_PER_KIND,
): SearchResults {
  const tokens = tokenize(query);
  const normalizedQuery = normalizeText(query);

  if (tokens.length === 0) {
    return { protocols: [], terms: [] };
  }

  const scored: Array<{ item: SearchItem; score: number }> = [];

  for (const entry of prepared) {
    let total = 0;
    let matchedAll = true;

    for (const token of tokens) {
      const score = scoreToken(entry, token);
      if (score === 0) {
        matchedAll = false;
        break;
      }
      total += score;
    }

    if (!matchedAll) continue;
    if (entry.title.norm === normalizedQuery) total += 50;
    scored.push({ item: entry.item, score: total });
  }

  scored.sort(
    (a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'ru'),
  );

  const pick = (kind: SearchItemKind): SearchItem[] =>
    scored
      .filter((entry) => entry.item.kind === kind)
      .slice(0, limitPerKind)
      .map((entry) => entry.item);

  return { protocols: pick('protocol'), terms: pick('term') };
}
