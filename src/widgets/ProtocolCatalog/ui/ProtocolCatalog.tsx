'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Layers,
  Network,
  RotateCcw,
  Route,
  Scale,
  SearchX,
} from 'lucide-react';
import {
  PROTOCOL_DOMAINS,
  ProtocolCard,
  filterProtocols,
  type OsiLayer,
  type Protocol,
  type ProtocolCategory,
  type ProtocolDomain,
} from '@/entities/protocol';
import {
  ProtocolFilter,
  type CatalogViewMode,
  type ProtocolFilterState,
} from '@/features/ProtocolFilter';
import { Button } from '@/shared/ui';
import styles from './ProtocolCatalog.module.scss';

export interface ProtocolCatalogProps {
  protocols: ReadonlyArray<Protocol>;
  glossaryCount: number;
  scenariosCount: number;
  comparisonsCount: number;
}

const INITIAL_FILTERS: ProtocolFilterState = {
  query: '',
  osiLayer: 'all',
  category: 'all',
  domain: 'all',
};

const QUICK_LINKS = [
  {
    href: '/map',
    title: 'Карта связей OSI',
    getSub: () => 'Стек L2–L7 и зависимости',
    icon: Layers,
  },
  {
    href: '/scenarios',
    title: 'Сквозные сценарии',
    getSub: (props: ProtocolCatalogProps) => `${props.scenariosCount} цепочки протоколов`,
    icon: Route,
  },
  {
    href: '/comparisons',
    title: 'Сравнения аналогов',
    getSub: (props: ProtocolCatalogProps) => `${props.comparisonsCount} таблиц выбора`,
    icon: Scale,
  },
  {
    href: '/glossary',
    title: 'Глоссарий терминов',
    getSub: (props: ProtocolCatalogProps) => `${props.glossaryCount} базовых понятий`,
    icon: BookOpen,
  },
] as const;

export function ProtocolCatalog(props: ProtocolCatalogProps) {
  const { protocols } = props;
  const [filters, setFilters] = useState<ProtocolFilterState>(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState<CatalogViewMode>('grouped');

  const filteredProtocols = useMemo(
    () =>
      filterProtocols({
        query: filters.query,
        osiLayer: filters.osiLayer,
        category: filters.category,
        domain: filters.domain,
      }),
    [filters],
  );

  // Фасетные счётчики: каждая группа учитывает остальные выбранные фильтры
  const layerCounts = useMemo(() => {
    const base = filterProtocols({
      query: filters.query,
      category: filters.category,
      domain: filters.domain,
    });
    const counts: Record<OsiLayer, number> = {
      L2: 0,
      L3: 0,
      L4: 0,
      L5: 0,
      L6: 0,
      L7: 0,
    };
    for (const protocol of base) {
      counts[protocol.osiLayer] += 1;
    }
    return counts;
  }, [filters.query, filters.category, filters.domain]);

  const categoryCounts = useMemo(() => {
    const base = filterProtocols({
      query: filters.query,
      osiLayer: filters.osiLayer,
      domain: filters.domain,
    });
    const counts: Record<ProtocolCategory, number> = {
      Core: 0,
      Application: 0,
      Security: 0,
    };
    for (const protocol of base) {
      counts[protocol.category] += 1;
    }
    return counts;
  }, [filters.query, filters.osiLayer, filters.domain]);

  const domainCounts = useMemo(() => {
    const base = filterProtocols({
      query: filters.query,
      osiLayer: filters.osiLayer,
      category: filters.category,
    });
    const counts: Record<ProtocolDomain, number> = {
      'access-routing': 0,
      transport: 0,
      infrastructure: 0,
      'web-proxy': 0,
      'realtime-media': 0,
      'mail-files': 0,
      'security-vpn': 0,
      'industrial-ot': 0,
    };
    for (const protocol of base) {
      counts[protocol.domain] += 1;
    }
    return counts;
  }, [filters.query, filters.osiLayer, filters.category]);

  const groupedDomains = useMemo(() => {
    return PROTOCOL_DOMAINS.map((domainMeta, index) => ({
      meta: domainMeta,
      index: index + 1,
      items: filteredProtocols.filter((p) => p.domain === domainMeta.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredProtocols]);

  const handleReset = () => setFilters(INITIAL_FILTERS);
  const showGrouped = viewMode === 'grouped' && filters.domain === 'all';

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            <Network size={14} aria-hidden="true" />
            Protocol Explorer · {protocols.length} сетевых протоколов
          </span>
          <h1 className={styles.title}>
            База знаний по сетевым протоколам
          </h1>
          <p className={styles.lead}>
            Систематизированный справочник по всем ключевым протоколам от
            канального уровня L2 до прикладного L7: пошаговые разборы обмена
            пакетами, инкапсуляция, зависимости, уязвимости и объяснение всех
            сетевых терминов прямо в тексте.
          </p>
        </div>

        <nav className={styles.quickLinks} aria-label="Разделы базы знаний">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={styles.quickCard}>
                <span className={styles.quickIcon} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className={styles.quickMeta}>
                  <span className={styles.quickTitle}>{item.title}</span>
                  <span className={styles.quickSub}>{item.getSub(props)}</span>
                </span>
                <ArrowRight
                  size={15}
                  className={styles.quickArrow}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>
      </header>

      <ProtocolFilter
        filters={filters}
        onChange={setFilters}
        onReset={handleReset}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        totalCount={protocols.length}
        filteredCount={filteredProtocols.length}
        layerCounts={layerCounts}
        categoryCounts={categoryCounts}
        domainCounts={domainCounts}
      />

      {filteredProtocols.length === 0 ? (
        <div className={styles.empty}>
          <SearchX size={36} className={styles.emptyIcon} aria-hidden="true" />
          <h2 className={styles.emptyTitle}>Протоколы не найдены</h2>
          <p className={styles.emptyText}>
            По выбранной комбинации фильтров ничего нет. Попробуйте ослабить
            критерии или сбросить фильтры.
          </p>
          <Button
            variant="subtle"
            size="md"
            leftIcon={<RotateCcw size={15} />}
            onClick={handleReset}
          >
            Сбросить все фильтры
          </Button>
        </div>
      ) : showGrouped ? (
        <div className={styles.sections}>
          {groupedDomains.map((group) => (
            <section
              key={group.meta.id}
              className={styles.domainSection}
              aria-labelledby={`domain-${group.meta.id}`}
            >
              <div className={styles.domainHeader}>
                <div className={styles.domainTitleGroup}>
                  <h2 id={`domain-${group.meta.id}`} className={styles.domainTitle}>
                    <span className={styles.domainIndex}>
                      0{group.index}
                    </span>
                    {group.meta.label}
                  </h2>
                  <p className={styles.domainDesc}>{group.meta.description}</p>
                </div>
                <span className={styles.domainCount}>
                  {group.items.length} прот.
                </span>
              </div>

              <div className={styles.grid}>
                <AnimatePresence mode="popLayout">
                  {group.items.map((protocol) => (
                    <motion.div
                      key={protocol.slug}
                      layout="position"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className={styles.gridItem}
                    >
                      <ProtocolCard protocol={protocol} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className={styles.grid}>
          <AnimatePresence mode="popLayout">
            {filteredProtocols.map((protocol) => (
              <motion.div
                key={protocol.slug}
                layout="position"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className={styles.gridItem}
              >
                <ProtocolCard protocol={protocol} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
