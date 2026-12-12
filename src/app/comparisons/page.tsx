import { Suspense } from 'react';
import type { Metadata } from 'next';
import { COMPARISONS_DATA } from '@/entities/comparison';
import { ComparisonsView } from './ComparisonsView';

export const metadata: Metadata = {
  title: 'Сравнение протоколов и технологий',
  description:
    'Шесть наглядных сравнительных таблиц сетевых протоколов: TCP/UDP/QUIC, IPv4/IPv6, WPA2/WPA3, WireGuard/IPsec, POP3/IMAP и прокси-серверы.',
};

export default function ComparisonsPage() {
  return (
    <Suspense fallback={null}>
      <ComparisonsView comparisons={COMPARISONS_DATA} />
    </Suspense>
  );
}
