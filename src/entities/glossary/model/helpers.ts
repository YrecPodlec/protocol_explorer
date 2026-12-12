import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from './termsData';
import type {
  GlossaryCategory,
  GlossaryCategoryMeta,
  GlossaryTerm,
} from './types';

const GLOSSARY_MAP = new Map<string, GlossaryTerm>(
  GLOSSARY_TERMS.map((item) => [item.id, item]),
);

const CATEGORY_MAP = new Map<GlossaryCategory, GlossaryCategoryMeta>(
  GLOSSARY_CATEGORIES.map((cat) => [cat.id, cat]),
);

export function getGlossaryTermById(id: string): GlossaryTerm | undefined {
  return GLOSSARY_MAP.get(id);
}

export function getGlossaryCategoryMeta(
  category: GlossaryCategory,
): GlossaryCategoryMeta {
  return CATEGORY_MAP.get(category) ?? GLOSSARY_CATEGORIES[0];
}

export function getGlossaryTermsByCategory(
  category: GlossaryCategory | 'all',
): ReadonlyArray<GlossaryTerm> {
  if (category === 'all') {
    return GLOSSARY_TERMS;
  }
  return GLOSSARY_TERMS.filter((item) => item.category === category);
}

export function searchGlossaryTerms(query: string): ReadonlyArray<GlossaryTerm> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return GLOSSARY_TERMS;
  }

  return GLOSSARY_TERMS.filter((item) => {
    if (item.term.toLowerCase().includes(normalized)) return true;
    if (item.englishTerm?.toLowerCase().includes(normalized)) return true;
    if (item.aliases.some((alias) => alias.toLowerCase().includes(normalized))) {
      return true;
    }
    if (item.shortDefinition.toLowerCase().includes(normalized)) return true;
    if (item.fullExplanation.toLowerCase().includes(normalized)) return true;
    return false;
  });
}

export function getRelatedGlossaryTerms(term: GlossaryTerm): GlossaryTerm[] {
  if (!term.relatedTerms?.length) return [];

  return term.relatedTerms
    .map((id) => GLOSSARY_MAP.get(id))
    .filter((item): item is GlossaryTerm => Boolean(item));
}
