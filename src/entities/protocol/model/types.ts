export type OsiLayer = 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7';

export type ProtocolCategory = 'Core' | 'Application' | 'Security';

export type ProtocolDomain =
  | 'access-routing'
  | 'transport'
  | 'infrastructure'
  | 'web-proxy'
  | 'realtime-media'
  | 'mail-files'
  | 'security-vpn'
  | 'industrial-ot';

export interface OsiLayerMeta {
  id: OsiLayer;
  number: number;
  nameRu: string;
  nameEn: string;
  pdu: string;
  description: string;
}

export interface ProtocolDomainMeta {
  id: ProtocolDomain;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ProtocolStep {
  stepNumber: number;
  title: string;
  direction: string;
  packetOrMessage?: string;
  technicalDetail: string;
  whyItWorksThisWay: string;
}

export interface ProtocolSecurity {
  summary: string;
  vulnerabilities: string[];
  mitigationsOrSuccessors: string[];
}

export interface Protocol {
  slug: string;
  name: string;
  fullName: string;
  domain: ProtocolDomain;
  category: ProtocolCategory;
  osiLayer: OsiLayer;
  osiContext?: string;
  transport: string;
  defaultPort: string;
  shortDescription: string;
  purpose: string;
  keyFacts: string[];
  steps: ProtocolStep[];
  dependsOn: string[];
  usedBy: string[];
  security: ProtocolSecurity;
}
