import type { OsiLayer } from '@/entities/protocol';

export type SearchItemKind = 'protocol' | 'term';

/** Облегчённая запись поискового индекса — сериализуется с сервера на клиент. */
export interface SearchItem {
  /** Уникальный id вида `protocol:tcp` или `term:nat` */
  id: string;
  kind: SearchItemKind;
  title: string;
  subtitle?: string;
  description: string;
  href: string;
  /** Короткая подпись справа: порт для протокола, категория для термина */
  meta?: string;
  osiLayer?: OsiLayer;
  /** Дополнительные слова для поиска: алиасы, порты, домен и т. д. */
  keywords: string[];
}
