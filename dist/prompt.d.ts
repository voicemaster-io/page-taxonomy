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
export declare const STRUCTURE_PROMPT: string;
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
export declare const parseStructureReply: (raw: string) => StructureReply;
export {};
