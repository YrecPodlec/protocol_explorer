import Link from 'next/link';
import { ArrowRight, GitBranch, Layers } from 'lucide-react';
import { cn } from '@/shared/lib';
import { Badge, type BadgeVariant } from '@/shared/ui';
import type { Protocol, ProtocolCategory } from '../model/types';
import { OsiBadge } from './OsiBadge';
import styles from './ProtocolCard.module.scss';

export interface ProtocolCardProps {
  protocol: Protocol;
  className?: string;
}

const CATEGORY_VARIANT: Record<ProtocolCategory, BadgeVariant> = {
  Core: 'catCore',
  Application: 'catApplication',
  Security: 'catSecurity',
};

export function ProtocolCard({ protocol, className }: ProtocolCardProps) {
  return (
    <Link
      href={`/protocols/${protocol.slug}`}
      data-layer={protocol.osiLayer}
      className={cn(styles.cardLink, className)}
    >
      <div className={styles.topRow}>
        <div className={styles.badges}>
          <OsiBadge layer={protocol.osiLayer} />
          <Badge variant={CATEGORY_VARIANT[protocol.category]} size="sm">
            {protocol.category}
          </Badge>
        </div>
        <span className={styles.portChip} title={protocol.defaultPort}>
          {protocol.defaultPort}
        </span>
      </div>

      <h3 className={styles.title}>{protocol.name}</h3>
      <p className={styles.fullName} title={protocol.fullName}>
        {protocol.fullName}
      </p>
      <p className={styles.description}>{protocol.shortDescription}</p>

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <Layers size={13} aria-hidden="true" />
            {protocol.steps.length} шагов
          </span>
          {protocol.dependsOn.length > 0 && (
            <span className={styles.metaItem}>
              <GitBranch size={13} aria-hidden="true" />
              {protocol.dependsOn.length} связ.
            </span>
          )}
        </div>
        <ArrowRight size={15} className={styles.arrowIcon} aria-hidden="true" />
      </div>
    </Link>
  );
}
