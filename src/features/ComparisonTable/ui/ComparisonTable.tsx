'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  MinusCircle,
  PlusCircle,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  getComparisonItem,
  resolveComparisonRows,
  type Comparison,
} from '@/entities/comparison';
import { getGlossaryTermById } from '@/entities/glossary';
import { OsiBadge, getProtocolBySlug } from '@/entities/protocol';
import { cn } from '@/shared/lib';
import { SectionHeader, Tabs, type TabItem } from '@/shared/ui';
import styles from './ComparisonTable.module.scss';

export interface ComparisonTableProps {
  comparisons: ReadonlyArray<Comparison>;
  /** Опциональный рендер текста (например, оборачивание в GlossaryText на уровне app). */
  renderText?: (text: string) => ReactNode;
}

const defaultRenderText = (text: string): ReactNode => text;

export function ComparisonTable({
  comparisons,
  renderText = defaultRenderText,
}: ComparisonTableProps) {
  const searchParams = useSearchParams();
  const requestedSlug = searchParams.get('c');

  const initialSlug =
    comparisons.find((c) => c.slug === requestedSlug)?.slug ??
    comparisons[0]?.slug ??
    '';

  const [activeSlug, setActiveSlug] = useState(initialSlug);
  const [highlightWinners, setHighlightWinners] = useState(true);

  const tabItems: TabItem[] = useMemo(
    () =>
      comparisons.map((item) => ({
        id: item.slug,
        label: item.shortTitle,
      })),
    [comparisons],
  );

  const active =
    comparisons.find((c) => c.slug === activeSlug) ?? comparisons[0];

  const rows = useMemo(
    () => (active ? resolveComparisonRows(active) : []),
    [active],
  );

  if (!active) return null;

  const glossaryTerms = (active.glossaryTermIds ?? [])
    .map((id) => getGlossaryTermById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className={styles.page}>
      <SectionHeader
        as="h1"
        eyebrow="Сравнительный анализ"
        title="Сравнение сетевых протоколов и аналогов"
        description="Наглядные таблицы по ключевым критериям: разбираем компромиссы, плюсы и минусы, а также когда стоит выбирать каждый вариант."
      />

      <div className={styles.tabsWrap}>
        <Tabs
          items={tabItems}
          value={active.slug}
          onChange={setActiveSlug}
          layoutId="comparison-selector-tabs"
          ariaLabel="Выбор сравнительной таблицы"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.slug}
          className={styles.content}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Заголовок и переключатель подсветки */}
          <section className={styles.overview} aria-label="Описание сравнения">
            <div className={styles.overviewTop}>
              <div className={styles.overviewCopy}>
                <h2 className={styles.overviewTitle}>{active.title}</h2>
                <p className={styles.overviewSummary}>
                  {renderText(active.summary)}
                </p>
              </div>

              <button
                type="button"
                className={cn(
                  styles.highlightToggle,
                  highlightWinners && styles.highlightToggleActive,
                )}
                aria-pressed={highlightWinners}
                onClick={() => setHighlightWinners((prev) => !prev)}
              >
                <Sparkles size={14} aria-hidden="true" />
                {highlightWinners
                  ? 'Преимущества подсвечены'
                  : 'Показать преимущества'}
              </button>
            </div>
          </section>

          {/* Матрица критериев */}
          <section className={styles.tableCard} aria-label="Таблица критериев">
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col" className={styles.criteriaHead}>
                      Критерий
                    </th>
                    {active.items.map((item) => {
                      const proto = item.protocolSlug
                        ? getProtocolBySlug(item.protocolSlug)
                        : undefined;

                      return (
                        <th
                          key={item.id}
                          scope="col"
                          className={styles.itemHeadCell}
                        >
                          <div className={styles.itemHeadInner}>
                            <div className={styles.itemHeadTop}>
                              {proto ? (
                                <Link
                                  href={`/protocols/${proto.slug}`}
                                  className={styles.itemProtoLink}
                                >
                                  <span className={styles.itemName}>
                                    {item.name}
                                  </span>
                                  <ExternalLink size={13} aria-hidden="true" />
                                </Link>
                              ) : (
                                <span className={styles.itemName}>
                                  {item.name}
                                </span>
                              )}
                              {proto && (
                                <OsiBadge layer={proto.osiLayer} size="sm" />
                              )}
                            </div>
                            <span className={styles.itemTagline}>
                              {item.tagline}
                            </span>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.criterionId}>
                      <th scope="row" className={styles.criterionCell}>
                        {row.label}
                        {row.hint && (
                          <span className={styles.criterionHint}>
                            {row.hint}
                          </span>
                        )}
                      </th>
                      {row.cells.map((cell) => {
                        const isWinner =
                          highlightWinners && row.winnerId === cell.itemId;

                        return (
                          <td
                            key={cell.itemId}
                            className={cn(
                              styles.valueCell,
                              isWinner && styles.valueCellWinner,
                            )}
                          >
                            <div className={styles.valueInner}>
                              {isWinner && (
                                <CheckCircle2
                                  size={15}
                                  className={styles.winnerIcon}
                                  aria-label="Преимущество"
                                />
                              )}
                              <span>{renderText(cell.value)}</span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Карточки плюсов, минусов и области применения */}
          <section
            className={styles.cardsGrid}
            aria-label="Плюсы, минусы и область применения"
          >
            {active.items.map((item) => {
              const proto = item.protocolSlug
                ? getProtocolBySlug(item.protocolSlug)
                : undefined;

              return (
                <article key={item.id} className={styles.itemCard}>
                  <div className={styles.itemCardHeader}>
                    <h3 className={styles.itemCardTitle}>{item.name}</h3>
                    {proto && (
                      <Link
                        href={`/protocols/${proto.slug}`}
                        className={styles.itemProtoLink}
                        aria-label={`Открыть страницу ${item.name}`}
                      >
                        <OsiBadge layer={proto.osiLayer} size="sm" />
                      </Link>
                    )}
                  </div>

                  <div className={styles.prosConsBlock}>
                    <span className={cn(styles.listHeading, styles.prosHeading)}>
                      <PlusCircle size={14} aria-hidden="true" />
                      Сильные стороны
                    </span>
                    <ul className={styles.bulletList}>
                      {item.pros.map((pro, idx) => (
                        <li key={idx}>{renderText(pro)}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.prosConsBlock}>
                    <span className={cn(styles.listHeading, styles.consHeading)}>
                      <MinusCircle size={14} aria-hidden="true" />
                      Ограничения
                    </span>
                    <ul className={styles.bulletList}>
                      {item.cons.map((con, idx) => (
                        <li key={idx}>{renderText(con)}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.bestFor}>
                    <strong>Лучше всего подходит для</strong>
                    {renderText(item.bestFor)}
                  </div>
                </article>
              );
            })}
          </section>

          {/* Итоговый вывод */}
          <section className={styles.verdictCard} aria-label="Итоговый вывод">
            <span className={styles.verdictEyebrow}>
              <Scale size={14} aria-hidden="true" />
              Вывод и рекомендации
            </span>
            <h3 className={styles.verdictHeadline}>{active.verdict.headline}</h3>
            <p className={styles.verdictText}>
              {renderText(active.verdict.text)}
            </p>

            <div className={styles.recsList}>
              {active.verdict.recommendations.map((rec) => {
                const target = getComparisonItem(active, rec.itemId);
                return (
                  <div key={rec.itemId} className={styles.recItem}>
                    <span className={styles.recName}>
                      Выбирайте {target?.name ?? rec.itemId}, когда:
                    </span>
                    <span>{renderText(rec.when)}</span>
                  </div>
                );
              })}
            </div>

            {glossaryTerms.length > 0 && (
              <div className={styles.termsRow}>
                <span className={styles.termsLabel}>Ключевые термины:</span>
                {glossaryTerms.map((term) => (
                  <Link
                    key={term.id}
                    href={`/glossary#${term.id}`}
                    className={styles.termLink}
                  >
                    <BookOpen size={12} aria-hidden="true" />
                    {term.term}
                  </Link>
                ))}
              </div>
            )}
          </section>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
