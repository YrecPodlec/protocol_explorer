import type { Metadata } from 'next';
import { PROTOCOLS_DATA } from '@/entities/protocol';
import { OsiMap } from '@/widgets/OsiMap';

export const metadata: Metadata = {
  title: 'Карта связей OSI (L2–L7)',
  description:
    'Интерактивная матрица всех 39 сетевых протоколов по уровням модели OSI с подсветкой зависимостей и стека инкапсуляции.',
};

export default function OsiMapPage() {
  return <OsiMap protocols={PROTOCOLS_DATA} />;
}
