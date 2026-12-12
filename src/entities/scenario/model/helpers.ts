import { SCENARIOS_DATA } from './scenariosData';
import type { Scenario } from './types';

const SCENARIO_MAP = new Map<string, Scenario>(
  SCENARIOS_DATA.map((scenario) => [scenario.slug, scenario]),
);

export function getScenarioBySlug(slug: string): Scenario | undefined {
  return SCENARIO_MAP.get(slug);
}

export function getAllScenarioSlugs(): string[] {
  return SCENARIOS_DATA.map((scenario) => scenario.slug);
}

/** Сценарии, в которых участвует протокол (по slug карточки протокола). */
export function getScenariosByProtocol(protocolSlug: string): Scenario[] {
  return SCENARIOS_DATA.filter(
    (scenario) =>
      scenario.chain.some((item) => item.protocolSlug === protocolSlug) ||
      scenario.steps.some((step) => step.protocolSlug === protocolSlug),
  );
}

/** Уникальные slug протоколов, задействованных в сценарии (в порядке появления). */
export function getScenarioProtocolSlugs(scenario: Scenario): string[] {
  const seen = new Set<string>();
  for (const step of scenario.steps) {
    seen.add(step.protocolSlug);
  }
  return Array.from(seen);
}
