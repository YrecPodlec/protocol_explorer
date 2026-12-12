import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';
import styles from './SectionHeader.module.scss';

export type HeadingLevel = 'h1' | 'h2' | 'h3';

export interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
  as?: HeadingLevel;
  className?: string;
}

export function SectionHeader({
  title,
  eyebrow,
  description,
  action,
  as: Heading = 'h2',
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn(styles.header, className)}>
      <div className={styles.content}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <Heading className={cn(styles.title, styles[Heading])}>{title}</Heading>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
