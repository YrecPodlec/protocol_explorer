'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Layers,
  Pin,
  PinOff,
} from 'lucide-react';
import {
  OSI_LAYERS,
  OsiBadge,
  getDomainMeta,
  getProtocolBySlug,
  getProtocolRelations,
  type Protocol,
} from '@/entities/protocol';
import { cn } from '@/shared/lib';
import { Badge, Button, SectionHeader } from '@/shared/ui';
import styles from './OsiMap.module.scss';

export interface OsiMapProps {
  protocols: ReadonlyArray<Protocol>;
}

type HighlightMode = 'direct' | 'transitive';

const QUICK_PICKS = ['https', 'tcp', 'dns', 'tls-ssl', 'quic', 'wireguard', 'webrtc'];

/** Собирает транзитивные зависимости вниз по стеку (BFS) для режима «Весь стек». */
function collectTransitiveDependsOn(
  startSlug: string,
  protocolMap: Map<string, Protocol>,
): Set<string> {
  const visited = new Set<string>();
  const queue = [...(protocolMap.get(startSlug)?.dependsOn ?? [])];

  while (queue.length > 0) {
    const slug = queue.shift()!;
    if (slug === startSlug || visited.has(slug)) continue;
    visited.add(slug);
    const next = protocolMap.get(slug);
    if (next) {
      for (const dep of next.dependsOn) {
        if (!visited.has(dep) && dep !== startSlug) {
          queue.push(dep);
        }
      }
    }
  }

  return visited;
}

export function OsiMap({ protocols }: OsiMapProps) {
  const [pinnedSlug, setPinnedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [mode, setMode] = useState<HighlightMode>('direct');

  const protocolMap = useMemo(
    () => new Map(protocols.map((p) => [p.slug, p])),
    [protocols],
  );

  // Закреплённый протокол имеет приоритет до наведения на другой; Escape снимает закрепление
  useEffect(() => {
    if (!pinnedSlug) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinnedSlug(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pinnedSlug]);

  const activeSlug = hoveredSlug ?? pinnedSlug;
  const activeProtocol = activeSlug ? protocolMap.get(activeSlug) ?? null : null;

  const { dependsSet, usedBySet, directDepends, directUsedBy } = useMemo(() => {
    if (!activeProtocol) {
      return {
        dependsSet: new Set<string>(),
        usedBySet: new Set<string>(),
        directDepends: [] as Protocol[],
        directUsedBy: [] as Protocol[],
      };
    }

    const relations = getProtocolRelations(activeProtocol);
    const depSet =
      mode === 'transitive'
        ? collectTransitiveDependsOn(activeProtocol.slug, protocolMap)
        : new Set(relations.dependsOn.map((p) => p.slug));
    const usedSet = new Set(relations.usedBy.map((p) => p.slug));

    return {
      dependsSet: depSet,
      usedBySet: usedSet,
      directDepends: relations.dependsOn,
      directUsedBy: relations.usedBy,
    };
  }, [activeProtocol, mode, protocolMap]);

  const rows = useMemo(
    () =>
      OSI_LAYERS.map((layer) => ({
        layer,
        items: protocols.filter((p) => p.osiLayer === layer.id),
      })),
    [protocols],
  );

  const handleTogglePin = (slug: string) => {
    setPinnedSlug((prev) => (prev === slug ? null : slug));
  };

  return (
    <div className={styles.page}>
      <SectionHeader
        as="h1"
        eyebrow="Стек OSI · L2 – L7"
        title="Интерактивная карта связей протоколов"
        description="Наведите курсор или кликните по любому протоколу, чтобы увидеть, поверх каких технологий он работает и какие протоколы опираются на него."
      />

      {/* Легенда и переключатель глубины подсветки */}
      <div className={styles.controls}>
        <div className={styles.legend} aria-label="Обозначения цветов">
          <span className={styles.legendItem}>
            <span className={cn(styles.legendSwatch, styles.swatchSelected)} />
            Выбранный протокол
          </span>
          <span className={styles.legendItem}>
            <span className={cn(styles.legendSwatch, styles.swatchDepends)} />
            Работает поверх (зависит от)
          </span>
          <span className={styles.legendItem}>
            <span className={cn(styles.legendSwatch, styles.swatchUsedBy)} />
            Используется в (выше по стеку)
          </span>
        </div>

        <div className={styles.modeGroup}>
          <div
            className={styles.modeToggle}
            role="group"
            aria-label="Глубина зависимостей"
          >
            <button
              type="button"
              className={cn(
                styles.modeBtn,
                mode === 'direct' && styles.modeBtnActive,
              )}
              aria-pressed={mode === 'direct'}
              onClick={() => setMode('direct')}
            >
              {mode === 'direct' && (
                <motion.span
                  layoutId="osi-map-mode"
                  className={styles.modeIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.modeLabel}>Прямые связи</span>
            </button>
            <button
              type="button"
              className={cn(
                styles.modeBtn,
                mode === 'transitive' && styles.modeBtnActive,
              )}
              aria-pressed={mode === 'transitive'}
              onClick={() => setMode('transitive')}
            >
              {mode === 'transitive' && (
                <motion.span
                  layoutId="osi-map-mode"
                  className={styles.modeIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.modeLabel}>Весь стек вниз</span>
            </button>
          </div>

          {pinnedSlug && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<PinOff size={14} />}
              onClick={() => {
                setPinnedSlug(null);
                setHoveredSlug(null);
              }}
            >
              Сбросить выбор
            </Button>
          )}
        </div>
      </div>

      {/* Матрица L7→L2 и боковая панель инспектора */}
      <div className={styles.workspace}>
        <div
          className={styles.matrix}
          onMouseLeave={() => setHoveredSlug(null)}
        >
          {rows.map(({ layer, items }) => {
            const hasHighlightedNode =
              activeProtocol !== null &&
              items.some(
                (p) =>
                  p.slug === activeProtocol.slug ||
                  dependsSet.has(p.slug) ||
                  usedBySet.has(p.slug),
              );

            return (
              <section
                key={layer.id}
                data-layer={layer.id}
                className={cn(
                  styles.layerRow,
                  hasHighlightedNode && styles.layerRowActive,
                )}
                aria-label={`${layer.id} — ${layer.nameRu}`}
              >
                <div className={styles.layerHeader}>
                  <div className={styles.layerTop}>
                    <span className={styles.layerId}>{layer.id}</span>
                    <span className={styles.layerPdu}>{layer.pdu}</span>
                  </div>
                  <span className={styles.layerName}>{layer.nameRu}</span>
                  <span className={styles.layerEn}>{layer.nameEn}</span>
                </div>

                <div className={styles.nodesArea}>
                  {items.map((protocol) => {
                    const isSelected = activeProtocol?.slug === protocol.slug;
                    const isPinned = pinnedSlug === protocol.slug;
                    const isDep = dependsSet.has(protocol.slug);
                    const isUsed = usedBySet.has(protocol.slug);
                    const isDimmed =
                      activeProtocol !== null &&
                      !isSelected &&
                      !isDep &&
                      !isUsed;

                    return (
                      <button
                        key={protocol.slug}
                        type="button"
                        className={cn(
                          styles.node,
                          isSelected && styles.nodeSelected,
                          !isSelected && isDep && isUsed && styles.nodeBoth,
                          !isSelected && isDep && !isUsed && styles.nodeDepends,
                          !isSelected && !isDep && isUsed && styles.nodeUsedBy,
                          isDimmed && styles.nodeDimmed,
                        )}
                        aria-pressed={isPinned}
                        onMouseEnter={() => setHoveredSlug(protocol.slug)}
                        onFocus={() => setHoveredSlug(protocol.slug)}
                        onClick={() => handleTogglePin(protocol.slug)}
                      >
                        {isPinned && (
                          <Pin
                            size={12}
                            className={styles.nodePin}
                            aria-hidden="true"
                          />
                        )}
                        <span>{protocol.name}</span>
                        {!isSelected && isDep && !isUsed && (
                          <span className={styles.nodeBadge} aria-hidden="true">
                            <ArrowDownLeft size={12} />
                          </span>
                        )}
                        {!isSelected && isUsed && !isDep && (
                          <span className={styles.nodeBadge} aria-hidden="true">
                            <ArrowUpRight size={12} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Инспектор активного протокола */}
        <aside className={styles.inspector} aria-label="Детали выбранного протокола">
          <AnimatePresence mode="wait">
            {activeProtocol ? (
              <motion.div
                key={activeProtocol.slug}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className={styles.inspectorContent}
              >
                <div className={styles.inspectorHeader}>
                  <div className={styles.inspectorBadges}>
                    <OsiBadge layer={activeProtocol.osiLayer} showName />
                    <Badge variant="default" size="sm">
                      {getDomainMeta(activeProtocol.domain).shortLabel}
                    </Badge>
                  </div>
                  <Button
                    variant={pinnedSlug === activeProtocol.slug ? 'subtle' : 'ghost'}
                    size="sm"
                    onClick={() => handleTogglePin(activeProtocol.slug)}
                    aria-label={
                      pinnedSlug === activeProtocol.slug
                        ? 'Открепить протокол'
                        : 'Закрепить протокол'
                    }
                  >
                    {pinnedSlug === activeProtocol.slug ? (
                      <PinOff size={14} />
                    ) : (
                      <Pin size={14} />
                    )}
                  </Button>
                </div>

                <div>
                  <h2 className={styles.inspectorTitle}>{activeProtocol.name}</h2>
                  <p className={styles.inspectorFullName}>
                    {activeProtocol.fullName}
                  </p>
                </div>

                <p className={styles.inspectorDesc}>
                  {activeProtocol.shortDescription}
                </p>

                <div className={styles.inspectorMeta}>
                  <span>
                    <strong>Порт:</strong> {activeProtocol.defaultPort}
                  </span>
                  <span>
                    <strong>Транспорт:</strong> {activeProtocol.transport}
                  </span>
                </div>

                <div className={styles.relSection}>
                  <span className={cn(styles.relTitle, styles.relTitleDepends)}>
                    <ArrowDownLeft size={14} aria-hidden="true" />
                    Работает поверх ({directDepends.length})
                  </span>
                  {directDepends.length > 0 ? (
                    <div className={styles.relList}>
                      {directDepends.map((dep) => (
                        <button
                          key={dep.slug}
                          type="button"
                          className={styles.relChipBtn}
                          onClick={() => {
                            setPinnedSlug(dep.slug);
                            setHoveredSlug(null);
                          }}
                        >
                          {dep.name} · {dep.osiLayer}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className={styles.relEmpty}>
                      Базовый канальный уровень (L2)
                    </span>
                  )}
                </div>

                <div className={styles.relSection}>
                  <span className={cn(styles.relTitle, styles.relTitleUsedBy)}>
                    <ArrowUpRight size={14} aria-hidden="true" />
                    Используется в ({directUsedBy.length})
                  </span>
                  {directUsedBy.length > 0 ? (
                    <div className={styles.relList}>
                      {directUsedBy.map((target) => (
                        <button
                          key={target.slug}
                          type="button"
                          className={styles.relChipBtn}
                          onClick={() => {
                            setPinnedSlug(target.slug);
                            setHoveredSlug(null);
                          }}
                        >
                          {target.name} · {target.osiLayer}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className={styles.relEmpty}>
                      Конечный прикладной протокол
                    </span>
                  )}
                </div>

                <Link
                  href={`/protocols/${activeProtocol.slug}`}
                  className={styles.openLink}
                >
                  Открыть подробный разбор
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                className={styles.inspectorEmpty}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <span className={styles.inspectorEmptyIcon} aria-hidden="true">
                  <Layers size={24} />
                </span>
                <h2 className={styles.inspectorEmptyTitle}>
                  Выберите протокол на карте
                </h2>
                <p className={styles.inspectorEmptyText}>
                  Наведите на плитку слева, чтобы подсветить её связи по стеку
                  OSI, или кликните, чтобы закрепить выбор и перейти к разбору.
                </p>
                <div className={styles.quickPicks}>
                  {QUICK_PICKS.map((slug) => {
                    const p = getProtocolBySlug(slug);
                    if (!p) return null;
                    return (
                      <button
                        key={slug}
                        type="button"
                        className={styles.quickPickBtn}
                        onClick={() => setPinnedSlug(slug)}
                      >
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}
