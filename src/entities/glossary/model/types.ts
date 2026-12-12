export type GlossaryCategory =
  | 'architecture'
  | 'addressing'
  | 'transport'
  | 'security'
  | 'infrastructure'
  | 'media-ot';

export interface GlossaryCategoryMeta {
  id: GlossaryCategory;
  label: string;
  description: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  englishTerm?: string;
  aliases: string[];
  category: GlossaryCategory;
  shortDefinition: string;
  fullExplanation: string;
  example?: string;
  relatedTerms?: string[];
  relatedProtocols?: string[];
}
