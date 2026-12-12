'use client';

import type { Comparison } from '@/entities/comparison';
import { ComparisonTable } from '@/features/ComparisonTable';
import { GlossaryText } from '@/features/TermTooltip';

interface ComparisonsViewProps {
  comparisons: ReadonlyArray<Comparison>;
}

/**
 * Тонкая композиция на уровне app: соединяет ComparisonTable и GlossaryText
 * без кросс-импорта между слайсами слоя features.
 */
export function ComparisonsView({ comparisons }: ComparisonsViewProps) {
  return (
    <ComparisonTable
      comparisons={comparisons}
      renderText={(text) => <GlossaryText text={text} />}
    />
  );
}
