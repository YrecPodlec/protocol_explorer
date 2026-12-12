export { COMPARISONS_DATA } from './model/comparisonsData';
export {
  getAllComparisonSlugs,
  getComparisonBySlug,
  getComparisonItem,
  getComparisonsByProtocol,
  resolveComparisonRows,
} from './model/helpers';
export type { ResolvedComparisonRow } from './model/helpers';
export type {
  Comparison,
  ComparisonCriterion,
  ComparisonItem,
  ComparisonRow,
  ComparisonVerdict,
} from './model/types';
