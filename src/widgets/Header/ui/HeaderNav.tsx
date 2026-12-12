'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/shared/lib';
import { NAV_ITEMS, isNavItemActive } from '../model/navItems';
import styles from './Header.module.scss';

interface DesktopLinksProps {
  pathname: string | null;
  onNavigate?: () => void;
}

/** Десктопная навигация. Без `pathname` (fallback на время пререндера) активный пункт не выделяется. */
export function DesktopNavLinks({ pathname, onNavigate }: DesktopLinksProps) {
  return (
    <nav className={styles.nav} aria-label="Основная навигация">
      {NAV_ITEMS.map((item) => {
        const isActive = isNavItemActive(item, pathname);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(styles.navLink, isActive && styles.navLinkActive)}
            onClick={onNavigate}
          >
            {isActive && (
              <motion.span
                layoutId="header-nav-indicator"
                className={styles.navIndicator}
                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
              />
            )}
            <span className={styles.navContent}>
              <Icon size={16} aria-hidden="true" />
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export interface HeaderNavProps {
  isMenuOpen: boolean;
  onNavigate: () => void;
}

/** Читает текущий путь (`usePathname`) и рисует десктопную навигацию и мобильное меню. */
export function HeaderNav({ isMenuOpen, onNavigate }: HeaderNavProps) {
  const pathname = usePathname();

  return (
    <>
      <DesktopNavLinks pathname={pathname} onNavigate={onNavigate} />

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-navigation"
            className={styles.mobilePanel}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className={styles.mobileList} aria-label="Мобильная навигация">
              {NAV_ITEMS.map((item) => {
                const isActive = isNavItemActive(item, pathname);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      styles.mobileLink,
                      isActive && styles.mobileLinkActive,
                    )}
                    onClick={onNavigate}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
