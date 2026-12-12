import { GLOSSARY_TERMS, getGlossaryCategoryMeta } from '@/entities/glossary';
import { PROTOCOLS_DATA, getDomainMeta } from '@/entities/protocol';
import type { SearchItem } from './types';

/**
 * Собирает поисковый индекс по всем протоколам и терминам глоссария.
 * Вызывается на сервере (в layout), клиенту передаются только лёгкие поля.
 */
export function buildSearchIndex(): SearchItem[] {
  const protocolItems: SearchItem[] = PROTOCOLS_DATA.map((protocol) => ({
    id: `protocol:${protocol.slug}`,
    kind: 'protocol',
    title: protocol.name,
    subtitle: protocol.fullName,
    description: protocol.shortDescription,
    href: `/protocols/${protocol.slug}`,
    meta: protocol.defaultPort,
    osiLayer: protocol.osiLayer,
    keywords: [
      protocol.slug,
      protocol.category,
      protocol.osiLayer,
      protocol.defaultPort,
      protocol.transport,
      getDomainMeta(protocol.domain).shortLabel,
    ],
  }));

  const termItems: SearchItem[] = GLOSSARY_TERMS.map((term) => ({
    id: `term:${term.id}`,
    kind: 'term',
    title: term.term,
    subtitle: term.englishTerm,
    description: term.shortDefinition,
    href: `/glossary#${term.id}`,
    meta: getGlossaryCategoryMeta(term.category).label,
    keywords: [...term.aliases, term.id],
  }));

  return [...protocolItems, ...termItems];
}
