import {
  BookOpen,
  LayoutGrid,
  Layers,
  Route,
  Scale,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Дополнительные префиксы путей, при которых пункт считается активным */
  matchPrefixes?: string[];
}

export const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { href: '/', label: 'Каталог', icon: LayoutGrid, matchPrefixes: ['/protocols'] },
  { href: '/map', label: 'Карта OSI', icon: Layers },
  { href: '/scenarios', label: 'Сценарии', icon: Route },
  { href: '/comparisons', label: 'Сравнения', icon: Scale },
  { href: '/glossary', label: 'Глоссарий', icon: BookOpen },
];

export function isNavItemActive(item: NavItem, pathname: string | null): boolean {
  if (!pathname) return false;

  if (item.href === '/') {
    if (pathname === '/') return true;
  } else if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
    return true;
  }

  return (
    item.matchPrefixes?.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    ) ?? false
  );
}
