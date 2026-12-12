'use client';

import { Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Menu, Network, X } from 'lucide-react';
import styles from './Header.module.scss';
import { DesktopNavLinks, HeaderNav } from './HeaderNav';

export interface HeaderProps {
  /** Слот для кнопки поиска: виджеты одного слоя не импортируют друг друга, композиция — в app. */
  searchSlot?: ReactNode;
}

export function Header({ searchSlot }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header className={styles.header}>
      <a href="#main-content" className={styles.skipLink}>
        Перейти к содержимому
      </a>

      <div className={styles.inner}>
        <Link href="/" className={styles.logo} onClick={closeMenu}>
          <span className={styles.logoMark} aria-hidden="true">
            <Network size={19} strokeWidth={2.4} />
          </span>
          <span className={styles.logoText}>
            <span className={styles.logoTitle}>Protocol Explorer</span>
            <span className={styles.logoSub}>39 протоколов</span>
          </span>
        </Link>

        <Suspense fallback={<DesktopNavLinks pathname={null} />}>
          <HeaderNav isMenuOpen={isMenuOpen} onNavigate={closeMenu} />
        </Suspense>

        <div className={styles.actions}>
          {searchSlot}
          <button
            type="button"
            className={styles.menuButton}
            aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((value) => !value)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
