import { NETWORK_COMPARISONS } from './tables/networkComparisons';
import { SERVICE_COMPARISONS } from './tables/serviceComparisons';
import type { Comparison } from './types';

/** Порядок соответствует GEMINI.md: TCP/UDP/QUIC → IPv4/IPv6 → WPA2/WPA3 → WireGuard/IPsec → POP3/IMAP → прокси. */
export const COMPARISONS_DATA: ReadonlyArray<Comparison> = [
  ...NETWORK_COMPARISONS,
  ...SERVICE_COMPARISONS,
];
