import Link from 'next/link';
import { ArrowDownLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/shared/lib';
import type { Protocol } from '../model/types';
import styles from './ProtocolRelationChip.module.scss';

export interface ProtocolRelationChipProps {
  protocol: Pick<Protocol, 'slug' | 'name' | 'osiLayer'>;
  direction?: 'dependsOn' | 'usedBy' | 'neutral';
  className?: string;
}

export function ProtocolRelationChip({
  protocol,
  direction = 'neutral',
  className,
}: ProtocolRelationChipProps) {
  return (
    <Link
      href={`/protocols/${protocol.slug}`}
      className={cn(styles.chip, className)}
    >
      <span
        className={styles.dot}
        data-layer={protocol.osiLayer}
        aria-hidden="true"
      />
      <span className={styles.name}>{protocol.name}</span>
      <span className={styles.layer}>{protocol.osiLayer}</span>
      {direction === 'dependsOn' && (
        <ArrowDownLeft size={14} className={styles.arrow} aria-hidden="true" />
      )}
      {direction === 'usedBy' && (
        <ArrowUpRight size={14} className={styles.arrow} aria-hidden="true" />
      )}
      {direction === 'neutral' && (
        <ArrowRight size={14} className={styles.arrow} aria-hidden="true" />
      )}
    </Link>
  );
}
