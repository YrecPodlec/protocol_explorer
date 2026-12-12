export type ScenarioIcon = 'globe' | 'wifi' | 'video' | 'mail';

export interface ScenarioChainItem {
  /** slug существующего протокола (страница /protocols/[slug]) */
  protocolSlug: string;
  /** Отображаемая подпись (например, «DNS (MX)», «STUN/ICE», «DTLS») */
  label: string;
}

export interface ScenarioStep {
  stepNumber: number;
  title: string;
  /** slug протокола из entities/protocol, к которому привязан шаг */
  protocolSlug: string;
  /** Уточнение подписи, если шаг относится к расширению/режиму протокола */
  protocolLabel?: string;
  direction: string;
  packetOrMessage?: string;
  description: string;
  whyItMatters: string;
  /** id терминов из entities/glossary */
  glossaryTermIds?: string[];
}

export interface Scenario {
  slug: string;
  title: string;
  subtitle: string;
  icon: ScenarioIcon;
  summary: string;
  goal: string;
  chain: ScenarioChainItem[];
  steps: ScenarioStep[];
  takeaways: string[];
}
