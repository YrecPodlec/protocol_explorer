'use client';

import { motion } from 'framer-motion';
import {
  FolderKanban,
  LayoutGrid,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  OSI_LAYERS,
  PROTOCOL_CATEGORIES,
  PROTOCOL_DOMAINS,
  type OsiLayer,
  type ProtocolCategory,
  type ProtocolDomain,
} from '@/entities/protocol';
import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';
import styles from './ProtocolFilter.module.scss';

export interface ProtocolFilterState {
  query: string;
  osiLayer: OsiLayer | 'all';
  category: ProtocolCategory | 'all';
  domain: ProtocolDomain | 'all';
}

export type CatalogViewMode = 'grouped' | 'grid';

export interface ProtocolFilterProps {
  filters: ProtocolFilterState;
  onChange: (next: ProtocolFilterState) => void;
  onReset: () => void;
  viewMode: CatalogViewMode;
  onViewModeChange: (mode: CatalogViewMode) => void;
  totalCount: number;
  filteredCount: number;
  layerCounts: Record<OsiLayer, number>;
  categoryCounts: Record<ProtocolCategory, number>;
  domainCounts: Record<ProtocolDomain, number>;
}

const ORDERED_LAYERS = [...OSI_LAYERS].reverse(); // L2 → L7 для интуитивного чтения слева направо

export function ProtocolFilter({
  filters,
  onChange,
  onReset,
  viewMode,
  onViewModeChange,
  totalCount,
  filteredCount,
  layerCounts,
  categoryCounts,
  domainCounts,
}: ProtocolFilterProps) {
  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.osiLayer !== 'all' ||
    filters.category !== 'all' ||
    filters.domain !== 'all';

  return (
    <section
      className={styles.panel}
      aria-label="Фильтрация каталога протоколов"
    >
      <div className={styles.topRow}>
        <div className={styles.searchWrap}>
          <Search size={17} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Быстрый фильтр по названию, порту (443, 53) или описанию…"
            aria-label="Фильтр протоколов по тексту"
            value={filters.query}
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
          />
          {filters.query && (
            <button
              type="button"
              className={styles.clearBtn}
              aria-label="Очистить фильтр"
              onClick={() => onChange({ ...filters, query: '' })}
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className={styles.controlsRight}>
          <div
            className={styles.viewToggle}
            role="group"
            aria-label="Режим отображения"
          >
            <button
              type="button"
              className={cn(
                styles.viewBtn,
                viewMode === 'grouped' && styles.viewBtnActive,
              )}
              aria-pressed={viewMode === 'grouped'}
              onClick={() => onViewModeChange('grouped')}
            >
              {viewMode === 'grouped' && (
                <motion.span
                  layoutId="catalog-view-mode"
                  className={styles.viewIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.viewBtnContent}>
                <FolderKanban size={14} aria-hidden="true" />
                По доменам
              </span>
            </button>
            <button
              type="button"
              className={cn(
                styles.viewBtn,
                viewMode === 'grid' && styles.viewBtnActive,
              )}
              aria-pressed={viewMode === 'grid'}
              onClick={() => onViewModeChange('grid')}
            >
              {viewMode === 'grid' && (
                <motion.span
                  layoutId="catalog-view-mode"
                  className={styles.viewIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.viewBtnContent}>
                <LayoutGrid size={14} aria-hidden="true" />
                Общая сетка
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.groups}>
        {/* Уровень OSI */}
        <div className={styles.filterRow}>
          <span className={styles.rowLabel}>Уровень OSI</span>
          <div className={styles.pillGroup} role="group" aria-label="Уровень OSI">
            <button
              type="button"
              className={cn(
                styles.pill,
                filters.osiLayer === 'all' && styles.pillActive,
              )}
              aria-pressed={filters.osiLayer === 'all'}
              onClick={() => onChange({ ...filters, osiLayer: 'all' })}
            >
              {filters.osiLayer === 'all' && (
                <motion.span
                  layoutId="filter-osi-pill"
                  className={styles.pillIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.pillLabel}>Все уровни</span>
            </button>

            {ORDERED_LAYERS.map((layer) => {
              const isActive = filters.osiLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  data-layer={layer.id}
                  title={`${layer.id} — ${layer.nameRu} (${layer.nameEn})`}
                  className={cn(
                    styles.pill,
                    styles.pillOsi,
                    isActive && styles.pillActive,
                  )}
                  aria-pressed={isActive}
                  onClick={() => onChange({ ...filters, osiLayer: layer.id })}
                >
                  {isActive && (
                    <motion.span
                      layoutId="filter-osi-pill"
                      className={styles.pillIndicator}
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                  )}
                  <span className={styles.osiDot} aria-hidden="true" />
                  <span className={cn(styles.pillLabel, styles.pillMono)}>
                    {layer.id}
                  </span>
                  <span className={styles.pillLabel}>{layer.nameRu}</span>
                  <span className={styles.pillCount}>
                    {layerCounts[layer.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Категория */}
        <div className={styles.filterRow}>
          <span className={styles.rowLabel}>Категория</span>
          <div className={styles.pillGroup} role="group" aria-label="Категория">
            <button
              type="button"
              className={cn(
                styles.pill,
                filters.category === 'all' && styles.pillActive,
              )}
              aria-pressed={filters.category === 'all'}
              onClick={() => onChange({ ...filters, category: 'all' })}
            >
              {filters.category === 'all' && (
                <motion.span
                  layoutId="filter-category-pill"
                  className={styles.pillIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.pillLabel}>Все</span>
            </button>

            {PROTOCOL_CATEGORIES.map((category) => {
              const isActive = filters.category === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={cn(styles.pill, isActive && styles.pillActive)}
                  aria-pressed={isActive}
                  onClick={() => onChange({ ...filters, category: category.id })}
                >
                  {isActive && (
                    <motion.span
                      layoutId="filter-category-pill"
                      className={styles.pillIndicator}
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                  )}
                  <span className={styles.pillLabel}>{category.label}</span>
                  <span className={styles.pillCount}>
                    {categoryCounts[category.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Домен */}
        <div className={styles.filterRow}>
          <span className={styles.rowLabel}>Домен</span>
          <div className={styles.pillGroup} role="group" aria-label="Домен">
            <button
              type="button"
              className={cn(
                styles.pill,
                filters.domain === 'all' && styles.pillActive,
              )}
              aria-pressed={filters.domain === 'all'}
              onClick={() => onChange({ ...filters, domain: 'all' })}
            >
              {filters.domain === 'all' && (
                <motion.span
                  layoutId="filter-domain-pill"
                  className={styles.pillIndicator}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                />
              )}
              <span className={styles.pillLabel}>Все 8 доменов</span>
            </button>

            {PROTOCOL_DOMAINS.map((domain) => {
              const isActive = filters.domain === domain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  className={cn(styles.pill, isActive && styles.pillActive)}
                  aria-pressed={isActive}
                  onClick={() => onChange({ ...filters, domain: domain.id })}
                >
                  {isActive && (
                    <motion.span
                      layoutId="filter-domain-pill"
                      className={styles.pillIndicator}
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    />
                  )}
                  <span className={styles.pillLabel}>{domain.shortLabel}</span>
                  <span className={styles.pillCount}>
                    {domainCounts[domain.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={styles.footerBar}>
        <div className={styles.summary}>
          <SlidersHorizontal size={15} aria-hidden="true" />
          <span>
            Показано <strong>{filteredCount}</strong> из{' '}
            <strong>{totalCount}</strong> протоколов
          </span>
        </div>

        {hasActiveFilters && (
          <div className={styles.viewActions}>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw size={14} />}
              onClick={onReset}
            >
              Сбросить фильтры
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
