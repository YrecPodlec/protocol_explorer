import { Badge, type BadgeSize, type BadgeVariant } from '@/shared/ui';
import { getOsiLayerMeta } from '../model/helpers';
import type { OsiLayer } from '../model/types';

export interface OsiBadgeProps {
  layer: OsiLayer;
  showName?: boolean;
  size?: BadgeSize;
  className?: string;
}

const LAYER_VARIANT: Record<OsiLayer, BadgeVariant> = {
  L2: 'osiL2',
  L3: 'osiL3',
  L4: 'osiL4',
  L5: 'osiL5',
  L6: 'osiL6',
  L7: 'osiL7',
};

export function OsiBadge({
  layer,
  showName = false,
  size = 'sm',
  className,
}: OsiBadgeProps) {
  const meta = getOsiLayerMeta(layer);

  return (
    <Badge
      variant={LAYER_VARIANT[layer]}
      size={size}
      className={className}
      title={`${layer} — ${meta.nameRu} (${meta.nameEn})`}
    >
      {showName ? `${layer} · ${meta.nameRu}` : layer}
    </Badge>
  );
}
