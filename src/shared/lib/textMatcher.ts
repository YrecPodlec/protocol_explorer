/**
 * Универсальный поиск «известных» фраз в тексте (например, терминов глоссария).
 * Не зависит от доменных сущностей: на вход принимает только id и список шаблонов.
 */

export interface TextMatcherEntry {
  id: string;
  patterns: ReadonlyArray<string>;
}

export type TextSegment =
  | { type: 'text'; value: string }
  | { type: 'match'; id: string; value: string };

export interface SegmentOptions {
  /** Подсвечивать только первое вхождение каждого id (по умолчанию — все). */
  firstOnly?: boolean;
  /** id, которые нужно пропустить (например, термин, чья карточка уже открыта). */
  exclude?: ReadonlyArray<string>;
}

export interface TextMatcher {
  segment: (text: string, options?: SegmentOptions) => TextSegment[];
}

interface PatternMeta {
  id: string;
  original: string;
  caseSensitive: boolean;
}

// В режиме `u` экранировать можно только синтаксические символы (дефис — нельзя).
const REGEX_SPECIAL_CHARS = /[.*+?^${}()|[\]\\/]/g;

/**
 * Аббревиатуры вроде OSI, NAT, TTL сопоставляем с учётом регистра,
 * чтобы не подсвечивать случайные слова («as», «ice», «ot»).
 */
function isAcronym(pattern: string): boolean {
  return /[A-Z]/.test(pattern) && !/[a-z\u0400-\u04FF]/.test(pattern);
}

function escapeRegex(value: string): string {
  return value.replace(REGEX_SPECIAL_CHARS, '\\$&');
}

export function createTextMatcher(
  entries: ReadonlyArray<TextMatcherEntry>,
): TextMatcher {
  const lookup = new Map<string, PatternMeta>();

  for (const entry of entries) {
    for (const rawPattern of entry.patterns) {
      const pattern = rawPattern.trim();
      if (pattern.length < 2) continue;

      const key = pattern.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, {
          id: entry.id,
          original: pattern,
          caseSensitive: isAcronym(pattern),
        });
      }
    }
  }

  const alternation = Array.from(lookup.values())
    .map((meta) => meta.original)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegex)
    .join('|');

  if (!alternation) {
    return { segment: (text) => [{ type: 'text', value: text }] };
  }

  // Границы слов через lookaround: \b не работает с кириллицей.
  const source = `(?<![\\p{L}\\p{N}_])(?:${alternation})(?![\\p{L}\\p{N}_])`;

  return {
    segment(text, options) {
      const regex = new RegExp(source, 'giu');
      const excluded = new Set(options?.exclude ?? []);
      const seen = new Set<string>();
      const segments: TextSegment[] = [];
      let cursor = 0;

      for (const match of text.matchAll(regex)) {
        const value = match[0];
        const meta = lookup.get(value.toLowerCase());
        if (!meta) continue;
        if (meta.caseSensitive && value !== meta.original) continue;
        if (excluded.has(meta.id)) continue;
        if (options?.firstOnly && seen.has(meta.id)) continue;

        const index = match.index ?? 0;
        if (index > cursor) {
          segments.push({ type: 'text', value: text.slice(cursor, index) });
        }
        segments.push({ type: 'match', id: meta.id, value });
        seen.add(meta.id);
        cursor = index + value.length;
      }

      if (cursor < text.length) {
        segments.push({ type: 'text', value: text.slice(cursor) });
      }

      return segments.length > 0 ? segments : [{ type: 'text', value: text }];
    },
  };
}
