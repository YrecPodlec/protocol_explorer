'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Modal } from '@/shared/ui';
import type { SearchItem } from '../model/types';
import { SearchPanel } from './SearchPanel';

interface GlobalSearchContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
}

const GlobalSearchContext = createContext<GlobalSearchContextValue | null>(null);

export function useGlobalSearch(): GlobalSearchContextValue {
  const context = useContext(GlobalSearchContext);
  if (!context) {
    throw new Error('useGlobalSearch должен использоваться внутри GlobalSearchProvider');
  }
  return context;
}

export interface GlobalSearchProviderProps {
  items: ReadonlyArray<SearchItem>;
  children: ReactNode;
}

export function GlobalSearchProvider({
  items,
  children,
}: GlobalSearchProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    returnFocusRef.current?.focus?.();
    returnFocusRef.current = null;
  }, []);

  // При переходе по результату фокус не возвращаем: страница меняется.
  const closeAfterNavigation = useCallback(() => {
    setIsOpen(false);
    returnFocusRef.current = null;
  }, []);

  const toggle = useCallback(() => {
    if (isOpen) close();
    else open();
  }, [isOpen, open, close]);

  // Ctrl+K / ⌘+K. `code` срабатывает и на русской раскладке, где key === 'л'.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isShortcut =
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        !event.shiftKey &&
        (event.code === 'KeyK' || event.key.toLowerCase() === 'k');

      if (isShortcut) {
        event.preventDefault();
        toggle();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggle]);

  const value = useMemo<GlobalSearchContextValue>(
    () => ({ isOpen, open, close, toggle }),
    [isOpen, open, close, toggle],
  );

  return (
    <GlobalSearchContext.Provider value={value}>
      {children}
      <Modal
        isOpen={isOpen}
        onClose={close}
        size="lg"
        hideHeader
        noPadding
        ariaLabel="Глобальный поиск по протоколам и терминам"
      >
        <SearchPanel items={items} onNavigate={closeAfterNavigation} />
      </Modal>
    </GlobalSearchContext.Provider>
  );
}
