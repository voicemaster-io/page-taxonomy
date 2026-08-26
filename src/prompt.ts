import { CATEGORY_DESCRIPTIONS, PAGE_CATEGORIES } from './categories.js';

/**
 * The prompt that asks a model to name a page and pick its content root.
 *
 * Lives here because it is used in two places that must not disagree: the
 * server, which sends it, and the extension's replay script, which measures its
 * accuracy against a fixture corpus. A drift between the two makes every
 * measured number meaningless, and the drift is invisible — both sides keep
 * working, one of them just stops describing the other.
 *
 * Built from CATEGORY_DESCRIPTIONS rather than restating them, so adding a
 * category cannot leave the model unaware of it.
 */
export const STRUCTURE_PROMPT: string = [
  'You read a summary of a web page and answer two things about it.',
  'Input rows: idx|parent|selector|chars|link%|paras|preview',
  'parent is the row index of the enclosing candidate, or -1.',
  '',
  'CATEGORY, one of:',
  ...PAGE_CATEGORIES.map((c) => `${c} ${CATEGORY_DESCRIPTIONS[c]}`),
  '',
  'ROW: the row a reader would want read aloud, the main text.',
  'Prefer the smallest row that still holds all of it.',
  // Without this the model split an article at its halfway point, answering
  // div.part.first on a body divided across sibling blocks.
  'If the text continues in a sibling row, pick their parent instead.',
  'For FORUM pick the whole thread, not one post.',
  'For NEWS and ARTICLE exclude the comment section.',
  'On NAVIGATION, MEDIA or APP pages pick the row closest to a main region anyway.',
  '',
  'Reply as: CATEGORY idx selector',
  'Example reply: NEWS 3 main.article-body',
  'No explanation, no tags, no other text.',
].join('\n');

export interface StructureReply {
  category: PageCategoryOrNull;
  index: number | null;
  selector: string | null;
  confidence: 'high' | 'low';
}

type PageCategoryOrNull = import('./categories.js').PageCategory | null;

/**
 * Parses `CATEGORY idx selector`.
 *
 * Asking for a category rather than a yes/no "does this page have content" is
 * what made this reliable. The model would not answer NONE on a link farm — it
 * picked the headline grid — and pushing it to answer NONE broke a readable
 * forum thread instead. It names that page NAVIGATION willingly.
 *
 * Degrades rather than throws. The caller already holds a heuristic answer, so
 * a drifting model must lower confidence, never break selection.
 */
export const parseStructureReply = (raw: string): StructureReply => {
  const miss: StructureReply = {
    category: null,
    index: null,
    selector: null,
    confidence: 'low',
  };

  // The model separates index from selector with a space or with the pipe it
  // saw in the input rows; both are accepted rather than prompted away.
  const match = raw.trim().match(/^([A-Z]+)\s+(\d+)\s*[|\s]\s*(\S.*)$/);
  if (!match) return miss;

  const category = PAGE_CATEGORIES.find((c) => c === match[1]);
  if (!category) return miss;

  return {
    category,
    index: Number(match[2]),
    selector: match[3]!.trim(),
    confidence: 'high',
  };
};
