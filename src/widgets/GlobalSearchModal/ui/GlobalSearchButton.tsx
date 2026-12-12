'use client';

import { Search } from 'lucide-react';
import { useModifierKeyLabel } from '@/shared/lib';
import { useGlobalSearch } from './GlobalSearchProvider';
import styles from './GlobalSearchButton.module.scss';

/** Кнопка в шапке, открывающая глобальный поиск (то же, что Ctrl+K). */
export function GlobalSearchButton() {
  const { open } = useGlobalSearch();
  const modifier = useModifierKeyLabel();

  return (
    <button
      type="button"
      className={styles.trigger}
      onClick={open}
      aria-label="Открыть поиск по протоколам и терминам"
      aria-keyshortcuts="Control+K Meta+K"
    >
      <Search size={17} aria-hidden="true" />
      <span className={styles.label}>Поиск…</span>
      <span className={styles.shortcut} aria-hidden="true">
        <kbd>{modifier}</kbd>
        <kbd>K</kbd>
      </span>
    </button>
  );
}
