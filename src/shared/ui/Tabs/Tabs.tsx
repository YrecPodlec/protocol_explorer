'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/shared/lib';
import styles from './Tabs.module.scss';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export type TabsVariant = 'pill' | 'underline';

export interface TabsProps<T extends string = string> {
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  variant?: TabsVariant;
  ariaLabel?: string;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  layoutId,
  variant = 'pill',
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        styles.tablist,
        variant === 'pill' ? styles.pillList : styles.underlineList,
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={cn(styles.tab, isActive && styles.tabActive)}
            onClick={() => onChange(item.id)}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                className={
                  variant === 'pill'
                    ? styles.pillIndicator
                    : styles.underlineIndicator
                }
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
              />
            )}
            <span className={styles.label}>
              {item.icon}
              {item.label}
            </span>
            {typeof item.count === 'number' && (
              <span className={styles.count}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
