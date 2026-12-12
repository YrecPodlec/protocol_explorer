'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { cn, parseInlineTokens, useIsClient } from '@/shared/lib';
import styles from './TermTooltip.module.scss';

export interface TermTooltipProps {
  /** id термина — используется для ссылки `/glossary#id` */
  termId: string;
  title: string;
  englishTitle?: string;
  definition: string;
  children: ReactNode;
  className?: string;
}

interface PopoverPosition {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  placement: 'top' | 'bottom';
  arrowLeft: number;
}

const POPOVER_WIDTH = 340;
const POPOVER_GAP = 10;
const VIEWPORT_EDGE = 12;
const OPEN_DELAY_MS = 90;
const CLOSE_DELAY_MS = 140;
const MIN_SPACE_BELOW = 230;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Считает позицию подсказки по первой/последней строке термина:
 * если термин перенесён на несколько строк, общий bounding box был бы неточным.
 */
function computePosition(element: HTMLElement): PopoverPosition {
  const rects = element.getClientRects();
  const firstRect = rects[0] ?? element.getBoundingClientRect();
  const lastRect = rects[rects.length - 1] ?? firstRect;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.min(POPOVER_WIDTH, viewportWidth - VIEWPORT_EDGE * 2);

  const spaceBelow = viewportHeight - lastRect.bottom;
  const spaceAbove = firstRect.top;
  const placeAbove = spaceBelow < MIN_SPACE_BELOW && spaceAbove > spaceBelow;

  const anchor = placeAbove ? firstRect : lastRect;
  const center = anchor.left + anchor.width / 2;
  const left = clamp(
    center - width / 2,
    VIEWPORT_EDGE,
    viewportWidth - width - VIEWPORT_EDGE,
  );
  const arrowLeft = clamp(center - left, 18, width - 18);

  return placeAbove
    ? {
        left,
        width,
        bottom: viewportHeight - firstRect.top + POPOVER_GAP,
        placement: 'top',
        arrowLeft,
      }
    : {
        left,
        width,
        top: lastRect.bottom + POPOVER_GAP,
        placement: 'bottom',
        arrowLeft,
      };
}

export function TermTooltip({
  termId,
  title,
  englishTitle,
  definition,
  children,
  className,
}: TermTooltipProps) {
  const popoverId = useId();
  const isClient = useIsClient();
  const [position, setPosition] = useState<PopoverPosition | null>(null);

  const triggerRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timers = useRef<{
    open?: ReturnType<typeof setTimeout>;
    close?: ReturnType<typeof setTimeout>;
  }>({});
  const pointerType = useRef<string>('mouse');

  const isOpen = position !== null;

  const clearTimers = useCallback(() => {
    clearTimeout(timers.current.open);
    clearTimeout(timers.current.close);
  }, []);

  const show = useCallback(() => {
    clearTimers();
    if (triggerRef.current) {
      setPosition(computePosition(triggerRef.current));
    }
  }, [clearTimers]);

  const hide = useCallback(() => {
    clearTimers();
    setPosition(null);
  }, [clearTimers]);

  const scheduleShow = useCallback(() => {
    clearTimers();
    timers.current.open = setTimeout(show, OPEN_DELAY_MS);
  }, [clearTimers, show]);

  const scheduleHide = useCallback(() => {
    clearTimers();
    timers.current.close = setTimeout(hide, CLOSE_DELAY_MS);
  }, [clearTimers, hide]);

  // Таймеры не должны пережить компонент.
  useEffect(() => {
    const bag = timers.current;
    return () => {
      clearTimeout(bag.open);
      clearTimeout(bag.close);
    };
  }, []);

  // Закрытие: Escape, клик вне подсказки, прокрутка и изменение размера окна.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      hide();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    window.addEventListener('resize', hide);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', hide, { capture: true });
      window.removeEventListener('resize', hide);
    };
  }, [isOpen, hide]);

  const handlePointerEnter = (event: PointerEvent<HTMLSpanElement>) => {
    pointerType.current = event.pointerType;
    if (event.pointerType === 'mouse') scheduleShow();
  };

  const handlePointerLeave = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType === 'mouse') scheduleHide();
  };

  const handleClick = () => {
    // Мышью подсказка уже открывается по наведению — клик её не закрывает.
    if (pointerType.current === 'mouse') {
      show();
      return;
    }
    if (isOpen) hide();
    else show();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pointerType.current = 'keyboard';
      if (isOpen) hide();
      else show();
    }
  };

  return (
    <>
      <span
        ref={triggerRef}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? popoverId : undefined}
        className={cn(styles.term, className)}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={(event) => {
          pointerType.current = event.pointerType;
        }}
        onFocus={(event) => {
          // Фокус мышью обрабатывается наведением и кликом.
          if (event.currentTarget.matches(':focus-visible')) show();
        }}
        onBlur={scheduleHide}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {children}
      </span>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {position && (
              <motion.div
                ref={popoverRef}
                id={popoverId}
                role="dialog"
                aria-label={`Пояснение термина: ${title}`}
                className={styles.popover}
                style={{
                  left: position.left,
                  width: position.width,
                  top: position.top,
                  bottom: position.bottom,
                }}
                initial={{
                  opacity: 0,
                  y: position.placement === 'bottom' ? -4 : 4,
                }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={() => clearTimers()}
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') scheduleHide();
                }}
                onFocus={() => clearTimers()}
                onBlur={scheduleHide}
              >
                <span
                  className={cn(
                    styles.arrow,
                    position.placement === 'top'
                      ? styles.arrowTop
                      : styles.arrowBottom,
                  )}
                  style={{ left: position.arrowLeft }}
                  aria-hidden="true"
                />
                <div className={styles.header}>
                  <span className={styles.title}>{title}</span>
                  {englishTitle && (
                    <span className={styles.english}>{englishTitle}</span>
                  )}
                </div>
                <p className={styles.definition}>
                  {parseInlineTokens(definition).map((token, idx) =>
                    token.type === 'code' ? (
                      <code key={idx}>{token.value}</code>
                    ) : token.type === 'bold' ? (
                      <strong key={idx}>{token.value}</strong>
                    ) : (
                      <Fragment key={idx}>{token.value}</Fragment>
                    ),
                  )}
                </p>
                <Link
                  href={`/glossary#${termId}`}
                  className={styles.more}
                  onClick={hide}
                >
                  <BookOpen size={14} aria-hidden="true" />
                  Подробнее в глоссарии
                </Link>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
