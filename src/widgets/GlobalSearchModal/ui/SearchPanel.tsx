'use client';

import {
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, CornerDownLeft, Search, SearchX, X } from 'lucide-react';
import { cn } from '@/shared/lib';
import { Badge, type BadgeVariant } from '@/shared/ui';
import {
  RESULTS_LIMIT_PER_KIND,
  prepareSearchItems,
  searchItems,
  tokenize,
} from '../model/searchEngine';
import type { SearchItem } from '../model/types';
import styles from './SearchPanel.module.scss';

export interface SearchPanelProps {
  items: ReadonlyArray<SearchItem>;
  onNavigate: () => void;
}

const LAYER_VARIANT: Record<string, BadgeVariant> = {
  L2: 'osiL2',
  L3: 'osiL3',
  L4: 'osiL4',
  L5: 'osiL5',
  L6: 'osiL6',
  L7: 'osiL7',
};

/** Что показываем, пока запрос пуст: быстрый вход в самое популярное. */
const SUGGESTED_PROTOCOLS = ['tcp', 'https', 'dns', 'tls-ssl', 'quic', 'wireguard'];
const SUGGESTED_TERMS = ['osi-model', 'encapsulation', 'nat', 'handshake'];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

/** Подсвечивает вхождения слов запроса в заголовке результата. */
function highlight(text: string, tokens: ReadonlyArray<string>): ReactNode {
  if (tokens.length === 0) return text;

  const pattern = tokens
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(escapeRegex)
    .join('|');
  const parts = text.split(new RegExp(`(${pattern})`, 'iu'));
  const tokenSet = new Set(tokens);

  return parts.map((part, index) =>
    tokenSet.has(part.toLowerCase().replace(/ё/g, 'е')) ? (
      <mark key={index}>{part}</mark>
    ) : (
      part
    ),
  );
}

export function SearchPanel({ items, onNavigate }: SearchPanelProps) {
  const router = useRouter();
  const listboxId = useId();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const prepared = useMemo(() => prepareSearchItems(items), [items]);
  const tokens = useMemo(() => tokenize(query), [query]);
  const hasQuery = tokens.length > 0;

  const results = useMemo(() => {
    if (hasQuery) return searchItems(prepared, query);

    const byId = new Map(items.map((item) => [item.id, item]));
    const pick = (prefix: string, ids: string[]) =>
      ids
        .map((id) => byId.get(`${prefix}:${id}`))
        .filter((item): item is SearchItem => Boolean(item));

    return {
      protocols: pick('protocol', SUGGESTED_PROTOCOLS),
      terms: pick('term', SUGGESTED_TERMS),
    };
  }, [hasQuery, prepared, query, items]);

  const flatResults = useMemo(
    () => [...results.protocols, ...results.terms],
    [results],
  );
  const safeActiveIndex = Math.min(activeIndex, Math.max(flatResults.length - 1, 0));
  const optionId = (index: number) => `${listboxId}-option-${index}`;
  const activeOptionId = flatResults.length > 0 ? optionId(safeActiveIndex) : undefined;

  const moveActive = (nextIndex: number) => {
    setActiveIndex(nextIndex);
    // Прокрутка подсвеченного элемента — побочный эффект DOM, а не состояние.
    document
      .getElementById(optionId(nextIndex))
      ?.scrollIntoView({ block: 'nearest' });
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setActiveIndex(0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const count = flatResults.length;
    if (count === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveActive((safeActiveIndex + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveActive((safeActiveIndex - 1 + count) % count);
        break;
      case 'Home':
        event.preventDefault();
        moveActive(0);
        break;
      case 'End':
        event.preventDefault();
        moveActive(count - 1);
        break;
      case 'Enter': {
        event.preventDefault();
        const target = flatResults[safeActiveIndex];
        if (target) {
          router.push(target.href);
          onNavigate();
        }
        break;
      }
    }
  };

  const renderOption = (item: SearchItem, index: number) => {
    const isActive = index === safeActiveIndex;

    return (
      <Link
        key={item.id}
        id={optionId(index)}
        href={item.href}
        role="option"
        aria-selected={isActive}
        tabIndex={-1}
        className={cn(styles.option, isActive && styles.optionActive)}
        onMouseMove={() => {
          if (!isActive) setActiveIndex(index);
        }}
        onClick={onNavigate}
      >
        <span className={styles.lead}>
          {item.kind === 'protocol' && item.osiLayer ? (
            <Badge variant={LAYER_VARIANT[item.osiLayer]} size="sm">
              {item.osiLayer}
            </Badge>
          ) : (
            <span className={styles.termIcon} aria-hidden="true">
              <BookOpen size={16} />
            </span>
          )}
        </span>
        <span className={styles.text}>
          <span className={styles.titleRow}>
            <span className={styles.title}>{highlight(item.title, tokens)}</span>
            {item.subtitle && (
              <span className={styles.subtitle}>{item.subtitle}</span>
            )}
          </span>
          <span className={styles.description}>{item.description}</span>
        </span>
        <span className={styles.trail}>
          {item.meta && <span className={styles.meta}>{item.meta}</span>}
          <CornerDownLeft
            size={15}
            className={styles.enterIcon}
            aria-hidden="true"
          />
        </span>
      </Link>
    );
  };

  const protocolCount = results.protocols.length;
  const groups: Array<{ label: string; entries: SearchItem[]; offset: number }> = [];
  if (protocolCount > 0) {
    groups.push({
      label: hasQuery ? 'Протоколы' : 'Популярные протоколы',
      entries: results.protocols,
      offset: 0,
    });
  }
  if (results.terms.length > 0) {
    groups.push({
      label: hasQuery ? 'Термины глоссария' : 'Ключевые понятия',
      entries: results.terms,
      offset: protocolCount,
    });
  }

  const statusMessage = hasQuery
    ? flatResults.length > 0
      ? `Найдено результатов: ${flatResults.length}`
      : 'Ничего не найдено'
    : '';

  return (
    <div className={styles.panel}>
      <div className={styles.inputRow}>
        <Search size={20} className={styles.searchIcon} aria-hidden="true" />
        <input
          autoFocus
          type="search"
          role="combobox"
          aria-expanded={flatResults.length > 0}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
          aria-label="Поиск по протоколам и терминам"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Поиск по 39 протоколам и терминам глоссария…"
          className={styles.input}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        {query ? (
          <button
            type="button"
            className={styles.clearButton}
            aria-label="Очистить запрос"
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
            }}
          >
            <X size={16} />
          </button>
        ) : (
          <kbd className={styles.escHint}>Esc</kbd>
        )}
      </div>

      <div className={styles.list}>
        {flatResults.length > 0 ? (
          <div id={listboxId} role="listbox" aria-label="Результаты поиска">
            {groups.map((group) => (
              <div
                key={group.label}
                role="group"
                aria-label={group.label}
                className={styles.group}
              >
                <div className={styles.groupLabel} aria-hidden="true">
                  {group.label}
                  {hasQuery && (
                    <span className={styles.groupCount}>{group.entries.length}</span>
                  )}
                </div>
                {group.entries.map((item, i) => renderOption(item, group.offset + i))}
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <SearchX size={32} className={styles.emptyIcon} aria-hidden="true" />
            <p className={styles.emptyTitle}>Ничего не найдено</p>
            <p className={styles.emptyText}>
              Попробуйте другое слово: название протокола (TCP, DNS), порт (443),
              аббревиатуру (NAT, TTL) или понятие («рукопожатие»).
            </p>
          </div>
        )}
      </div>

      <p className={styles.srOnly} role="status" aria-live="polite">
        {statusMessage}
      </p>

      <div className={styles.footer}>
        <div className={styles.hints}>
          <span className={styles.hint}>
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            навигация
          </span>
          <span className={styles.hint}>
            <kbd>↵</kbd>
            открыть
          </span>
          <span className={styles.hint}>
            <kbd>Esc</kbd>
            закрыть
          </span>
        </div>
        <span>
          {hasQuery
            ? `Показано до ${RESULTS_LIMIT_PER_KIND} результатов каждого типа`
            : 'Начните вводить запрос'}
        </span>
      </div>
    </div>
  );
}
