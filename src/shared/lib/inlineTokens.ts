export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'code'; value: string }
  | { type: 'bold'; value: string };

const INLINE_TOKEN_RE = /`([^`]+)`|\*\*([^*]+)\*\*/g;

/**
 * Разбирает облегчённую inline-разметку (`code` и **bold**) в массиве токенов,
 * чтобы в интерфейсе не отображались сырые обратные кавычки и звёздочки.
 */
export function parseInlineTokens(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      tokens.push({ type: 'text', value: text.slice(cursor, index) });
    }

    if (match[1] !== undefined) {
      tokens.push({ type: 'code', value: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'bold', value: match[2] });
    }

    cursor = index + match[0].length;
  }

  if (cursor < text.length) {
    tokens.push({ type: 'text', value: text.slice(cursor) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', value: text }];
}
