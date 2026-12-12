import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/shared/lib';
import styles from './Badge.module.scss';

export type BadgeVariant =
  | 'default'
  | 'accent'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'osiL2'
  | 'osiL3'
  | 'osiL4'
  | 'osiL5'
  | 'osiL6'
  | 'osiL7'
  | 'catCore'
  | 'catApplication'
  | 'catSecurity';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  mono?: boolean;
  icon?: ReactNode;
}

export function Badge({
  variant = 'default',
  size = 'md',
  mono = false,
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        styles.badge,
        styles[variant],
        styles[size],
        mono && styles.mono,
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </span>
  );
}
