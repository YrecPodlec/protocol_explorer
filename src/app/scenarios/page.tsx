import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SCENARIOS_DATA } from '@/entities/scenario';
import { ScenarioPlayer } from '@/widgets/ScenarioPlayer';

export const metadata: Metadata = {
  title: 'Сквозные сетевые сценарии',
  description:
    'Интерактивные пошаговые разборы реальных цепочек протоколов: открытие HTTPS-сайта, Wi-Fi в отеле, видеозвонок WebRTC и электронная почта.',
};

export default function ScenariosPage() {
  return (
    <Suspense fallback={null}>
      <ScenarioPlayer scenarios={SCENARIOS_DATA} />
    </Suspense>
  );
}
