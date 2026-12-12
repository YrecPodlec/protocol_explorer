import {
  OSI_LAYERS,
  PROTOCOL_DOMAINS,
  PROTOCOLS_DATA,
} from './protocolsData';
import type {
  OsiLayer,
  OsiLayerMeta,
  Protocol,
  ProtocolCategory,
  ProtocolDomain,
  ProtocolDomainMeta,
} from './types';

const PROTOCOL_MAP = new Map<string, Protocol>(
  PROTOCOLS_DATA.map((protocol) => [protocol.slug, protocol]),
);

const OSI_LAYER_MAP = new Map<OsiLayer, OsiLayerMeta>(
  OSI_LAYERS.map((layer) => [layer.id, layer]),
);

const DOMAIN_MAP = new Map<ProtocolDomain, ProtocolDomainMeta>(
  PROTOCOL_DOMAINS.map((domain) => [domain.id, domain]),
);

export function getProtocolBySlug(slug: string): Protocol | undefined {
  return PROTOCOL_MAP.get(slug);
}

export function getAllProtocolSlugs(): string[] {
  return PROTOCOLS_DATA.map((p) => p.slug);
}

export function getOsiLayerMeta(layer: OsiLayer): OsiLayerMeta {
  return OSI_LAYER_MAP.get(layer) ?? OSI_LAYERS[0];
}

export function getDomainMeta(domain: ProtocolDomain): ProtocolDomainMeta {
  return DOMAIN_MAP.get(domain) ?? PROTOCOL_DOMAINS[0];
}

export function getProtocolsByOsiLayer(layer: OsiLayer): Protocol[] {
  return PROTOCOLS_DATA.filter((p) => p.osiLayer === layer);
}

export function getProtocolsByDomain(domain: ProtocolDomain): Protocol[] {
  return PROTOCOLS_DATA.filter((p) => p.domain === domain);
}

export interface ProtocolFilterParams {
  osiLayer?: OsiLayer | 'all';
  domain?: ProtocolDomain | 'all';
  category?: ProtocolCategory | 'all';
  query?: string;
}

export function filterProtocols(params: ProtocolFilterParams): Protocol[] {
  const normalizedQuery = params.query?.trim().toLowerCase() ?? '';

  return PROTOCOLS_DATA.filter((protocol) => {
    if (
      params.osiLayer &&
      params.osiLayer !== 'all' &&
      protocol.osiLayer !== params.osiLayer
    ) {
      return false;
    }

    if (
      params.domain &&
      params.domain !== 'all' &&
      protocol.domain !== params.domain
    ) {
      return false;
    }

    if (
      params.category &&
      params.category !== 'all' &&
      protocol.category !== params.category
    ) {
      return false;
    }

    if (normalizedQuery) {
      const matchesName = protocol.name.toLowerCase().includes(normalizedQuery);
      const matchesFullName = protocol.fullName
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesDesc = protocol.shortDescription
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesPort = protocol.defaultPort
        .toLowerCase()
        .includes(normalizedQuery);
      const matchesSlug = protocol.slug.toLowerCase().includes(normalizedQuery);

      if (
        !matchesName &&
        !matchesFullName &&
        !matchesDesc &&
        !matchesPort &&
        !matchesSlug
      ) {
        return false;
      }
    }

    return true;
  });
}

export function searchProtocols(query: string): Protocol[] {
  return filterProtocols({ query });
}

export interface ProtocolRelations {
  dependsOn: Protocol[];
  usedBy: Protocol[];
}

/**
 * Возвращает прямые зависимости (работает поверх) и обратные связи (используется в),
 * объединяя явно указанные `usedBy` и обратные ссылки из `dependsOn` других протоколов.
 */
export function getProtocolRelations(protocol: Protocol): ProtocolRelations {
  const dependsOn = protocol.dependsOn
    .map((slug) => PROTOCOL_MAP.get(slug))
    .filter((item): item is Protocol => Boolean(item));

  const usedBySlugs = new Set<string>(protocol.usedBy);
  for (const candidate of PROTOCOLS_DATA) {
    if (
      candidate.slug !== protocol.slug &&
      candidate.dependsOn.includes(protocol.slug)
    ) {
      usedBySlugs.add(candidate.slug);
    }
  }

  const usedBy = Array.from(usedBySlugs)
    .map((slug) => PROTOCOL_MAP.get(slug))
    .filter((item): item is Protocol => Boolean(item));

  return { dependsOn, usedBy };
}
