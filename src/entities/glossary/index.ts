export { GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from './model/termsData';
export {
  getGlossaryCategoryMeta,
  getGlossaryTermById,
  getGlossaryTermsByCategory,
  getRelatedGlossaryTerms,
  searchGlossaryTerms,
} from './model/helpers';
export type {
  GlossaryCategory,
  GlossaryCategoryMeta,
  GlossaryTerm,
} from './model/types';

export { TermCard } from './ui/TermCard';
export type { TermCardProps } from './ui/TermCard';
