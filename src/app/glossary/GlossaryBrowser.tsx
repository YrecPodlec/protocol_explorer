'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, RotateCcw, Search, SearchX, X } from 'lucide-react';
import {
  GLOSSARY_CATEGORIES,
  TermCard,
  type GlossaryCategory,
  type GlossaryTerm,
} from '@/entities/glossary';
import { cn } from '@/shared/lib';
import { Button, SectionHeader } from '@/shared/ui';
import styles from './GlossaryBrowser.module.scss';

export interface GlossaryBrowserProps {
  terms: ReadonlyArray<GlossaryTerm>;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/ё/g, 'е').trim();
}

function matchesQuery(term: GlossaryTerm, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  if (normalize(term.term).includes(normalizedQuery)) return true;
  if (term.englishTerm && normalize(term.englishTerm).includes(normalizedQuery)) {
    return true;
  }
  if (term.aliases.some((alias) => normalize(alias).includes(normalizedQuery))) {
    return true;
  }
  if (normalize(term.shortDefinition).includes(normalizedQuery)) return true;
  if (normalize(term.fullExplanation).includes(normalizedQuery)) return true;
  return false;
}

function subscribeHash(callback: () => void): () => void {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

function getHashSnapshot(): string {
  return window.location.hash.replace(/^#/, '');
}

export function GlossaryBrowser({ terms }: GlossaryBrowserProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategory | 'all'>('all');
  const [focusedTermId, setFocusedTermId] = useState<string | null>(null);

  const hashId = useSyncExternalStore(subscribeHash, getHashSnapshot, () => '');
  const highlightedId = focusedTermId ?? (hashId || null);

  const normalizedQuery = normalize(query);

  const categoryCounts = useMemo(() => {
    const counts: Record<GlossaryCategory, number> = {
      architecture: 0,
      addressing: 0,
      transport: 0,
      security: 0,
      infrastructure: 0,
      'media-ot': 0,
    };

    for (const term of terms) {
      if (matchesQuery(term, normalizedQuery)) {
        counts[term.category] += 1;
      }
    }

    return counts;
  }, [terms, normalizedQuery]);

  const filteredTerms = useMemo(
    () =>
      terms.filter((term) => {
        if (category !== 'all' && term.category !== category) return false;
        return matchesQuery(term, normalizedQuery);
      }),
    [terms, category, normalizedQuery],
  );

  const groupedByCategory = useMemo(
    () =>
      GLOSSARY_CATEGORIES.map((meta) => ({
        meta,
        items: filteredTerms.filter((t) => t.category === meta.id),
      })).filter((group) => group.items.length > 0),
    [filteredTerms],
  );

  const hasFilters = query.trim().length > 0 || category !== 'all';

  const handleReset = () => {
    setQuery('');
    setCategory('all');
  };

  const handleJumpToTerm = (termId: string) => {
    // Если термин скрыт текущим фильтром — сбрасываем фильтры, чтобы к нему можно было прокрутить
    const isVisible = filteredTerms.some((t) => t.id === termId);
    if (!isVisible) {
      setQuery('');
      setCategory('all');
    }

    setFocusedTermId(termId);
    window.history.replaceState(null, '', `#${termId}`);

    window.requestAnimationFrame(() => {
      document.getElementById(termId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const showGrouped = category === 'all' && !normalizedQuery;

  return (
    <div className={styles.page}>
      <SectionHeader
        as="h1"
        eyebrow={`Словарь · ${terms.length} понятий`}
        title="Глоссарий сетевых терминов"
        description="Базовые концепции, без которых трудно понять работу протоколов: от модели OSI и инкапсуляции до NAT, скользящего окна, ECDH и STUN/TURN/ICE."
      />

      {/* Поиск и фильтры по категориям */}
      <section className={styles.controls} aria-label="Поиск и фильтрация глоссария">
        <div className={styles.searchRow}>
          <div className={styles.searchWrap}>
            <Search size={17} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Найти термин: NAT, MTU, рукопожатие, сертификат, HoL…"
              aria-label="Поиск по терминам глоссария"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className={styles.clearBtn}
                aria-label="Очистить поиск"
                onClick={() => setQuery('')}
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        <div className={styles.pillGroup} role="group" aria-label="Категории терминов">
          <button
            type="button"
            className={cn(styles.pill, category === 'all' && styles.pillActive)}
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            {category === 'all' && (
              <motion.span
                layoutId="glossary-category-pill"
                className={styles.pillIndicator}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              />
            )}
            <span className={styles.pillLabel}>Все категории</span>
            <span className={styles.pillCount}>
              {Object.values(categoryCounts).reduce((a, b) => a + b, 0)}
            </span>
          </button>

          {GLOSSARY_CATEGORIES.map((cat) => {
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={cn(styles.pill, isActive && styles.pillActive)}
                aria-pressed={isActive}
                onClick={() => setCategory(cat.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="glossary-category-pill"
                    className={styles.pillIndicator}
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  />
                )}
                <span className={styles.pillLabel}>{cat.label}</span>
                <span className={styles.pillCount}>
                  {categoryCounts[cat.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.statusBar}>
          <span className={styles.statusText}>
            <BookOpen size={15} aria-hidden="true" />
            Показано <strong>{filteredTerms.length}</strong> из{' '}
            <strong>{terms.length}</strong> понятий
          </span>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw size={14} />}
              onClick={handleReset}
            >
              Сбросить фильтр
            </Button>
          )}
        </div>
      </section>

      {/* Быстрый якорный указатель */}
      {filteredTerms.length > 0 && (
        <nav className={styles.quickIndex} aria-label="Быстрый переход к термину">
          {filteredTerms.map((term) => (
            <button
              key={term.id}
              type="button"
              className={cn(
                styles.indexLink,
                highlightedId === term.id && styles.indexLinkActive,
              )}
              onClick={() => handleJumpToTerm(term.id)}
            >
              {term.term}
            </button>
          ))}
        </nav>
      )}

      {/* Карточки терминов */}
      {filteredTerms.length === 0 ? (
        <div className={styles.empty}>
          <SearchX size={36} className={styles.emptyIcon} aria-hidden="true" />
          <h2 className={styles.emptyTitle}>Термины не найдены</h2>
          <p className={styles.emptyText}>
            Попробуйте сократить запрос или сбросить фильтр по категории.
          </p>
          <Button
            variant="subtle"
            size="md"
            leftIcon={<RotateCcw size={15} />}
            onClick={handleReset}
          >
            Показать весь глоссарий
          </Button>
        </div>
      ) : showGrouped ? (
        <div className={styles.sections}>
          {groupedByCategory.map((group) => (
            <section
              key={group.meta.id}
              className={styles.categorySection}
              aria-labelledby={`glossary-cat-${group.meta.id}`}
            >
              <div className={styles.categoryHeader}>
                <div>
                  <h2
                    id={`glossary-cat-${group.meta.id}`}
                    className={styles.categoryTitle}
                  >
                    {group.meta.label}
                  </h2>
                  <p className={styles.categoryDesc}>
                    {group.meta.description}
                  </p>
                </div>
                <span className={styles.categoryCount}>
                  {group.items.length} терм.
                </span>
              </div>

              <div className={styles.grid}>
                {group.items.map((term) => (
                  <TermCard
                    key={term.id}
                    term={term}
                    highlighted={highlightedId === term.id}
                    onSelectRelatedTerm={handleJumpToTerm}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredTerms.map((term) => (
            <TermCard
              key={term.id}
              term={term}
              highlighted={highlightedId === term.id}
              onSelectRelatedTerm={handleJumpToTerm}
            />
          ))}
        </div>
      )}
    </div>
  );
}
