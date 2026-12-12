import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { GraduationCap } from 'lucide-react';
import {
  GlobalSearchButton,
  GlobalSearchProvider,
  buildSearchIndex,
} from '@/widgets/GlobalSearchModal';
import { Header } from '@/widgets/Header';
import '@/shared/styles/globals.scss';
import styles from './layout.module.scss';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-mono',
  display: 'swap',
});

const SEARCH_INDEX = buildSearchIndex();

export const metadata: Metadata = {
  title: {
    default: 'Protocol Explorer — База знаний по сетевым протоколам',
    template: '%s | Protocol Explorer',
  },
  description:
    'Интерактивная база знаний по 39 сетевым протоколам: стек OSI, пошаговые разборы, сквозные сценарии, сравнительные таблицы и глоссарий сетевых терминов. Учебный проект Юрия Вербитского.',
};

export const viewport: Viewport = {
  themeColor: '#0b0f17',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <GlobalSearchProvider items={SEARCH_INDEX}>
          <div className={styles.stickyTop}>
            <div
              className={styles.authorBanner}
              role="note"
              aria-label="Информация об авторе проекта"
            >
              <div className={styles.authorInner}>
                <span className={styles.authorBadge} aria-hidden="true">
                  <span className={styles.authorPulse} />
                  Учебный проект
                </span>
                <p className={styles.authorText}>
                  <GraduationCap
                    size={16}
                    className={styles.authorIcon}
                    aria-hidden="true"
                  />
                  <span>
                    Сайт был разработан{' '}
                    <strong className={styles.authorName}>
                      Юрием Вербитским
                    </strong>{' '}
                    в рамках учебного проекта
                  </span>
                </p>
              </div>
            </div>

            <Header searchSlot={<GlobalSearchButton />} />
          </div>
          <main id="main-content">{children}</main>

          <footer className={styles.footer}>
            <div className={styles.inner}>
              <div className={styles.brandGroup}>
                <span className={styles.brand}>
                  <strong>Protocol Explorer</strong> · 39 сетевых протоколов ·
                  Стек OSI L2–L7
                </span>
                <span className={styles.footerCredit}>
                  Сайт был разработан <strong>Юрием Вербитским</strong> в рамках
                  учебного проекта
                </span>
              </div>
              <nav className={styles.links} aria-label="Навигация в подвале">
                <Link href="/" className={styles.link}>
                  Каталог
                </Link>
                <Link href="/map" className={styles.link}>
                  Карта OSI
                </Link>
                <Link href="/scenarios" className={styles.link}>
                  Сценарии
                </Link>
                <Link href="/comparisons" className={styles.link}>
                  Сравнения
                </Link>
                <Link href="/glossary" className={styles.link}>
                  Глоссарий
                </Link>
              </nav>
            </div>
          </footer>
        </GlobalSearchProvider>
      </body>
    </html>
  );
}
