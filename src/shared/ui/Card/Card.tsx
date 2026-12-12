import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib';
import styles from './Card.module.scss';

export type CardVariant = 'default' | 'elevated' | 'interactive' | 'code';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardElement = 'div' | 'article' | 'section' | 'aside';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: CardElement;
  variant?: CardVariant;
  padding?: CardPadding;
}

const PADDING_CLASS: Record<CardPadding, string> = {
  none: styles.padNone,
  sm: styles.padSm,
  md: styles.padMd,
  lg: styles.padLg,
};

export function Card({
  as: Component = 'div',
  variant = 'default',
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Component
      className={cn(
        styles.card,
        variant !== 'default' && styles[variant],
        PADDING_CLASS[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
