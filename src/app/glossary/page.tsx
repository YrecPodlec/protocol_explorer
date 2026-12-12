import type { Metadata } from 'next';
import { GLOSSARY_TERMS } from '@/entities/glossary';
import { GlossaryBrowser } from './GlossaryBrowser';

export const metadata: Metadata = {
  title: 'Глоссарий сетевых терминов',
  description:
    'Словарь из 44 базовых сетевых понятий: модель OSI, инкапсуляция, IP/MAC, NAT, ARP, TTL, MTU, рукопожатие, SACK, CA/X.509, VPN-туннель и др.',
};

export default function GlossaryPage() {
  return <GlossaryBrowser terms={GLOSSARY_TERMS} />;
}
