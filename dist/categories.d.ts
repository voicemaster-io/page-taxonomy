/**
 * The vocabulary shared by the reader's heuristic, both models, every cache and
 * the decision about whether the player appears.
 *
 * A category earns its place here only if something acts on it: each value
 * either changes whether the player is shown or changes how the content root is
 * chosen. Anything that does neither is a label, and labels belong nearer to
 * whatever displays them.
 */
export declare const PAGE_CATEGORIES: readonly ["NEWS", "NOVEL", "ARTICLE", "DOCS", "FORUM", "NAVIGATION", "MEDIA", "APP", "OTHER"];
export type PageCategory = (typeof PAGE_CATEGORIES)[number];
export declare const isPageCategory: (value: string) => value is PageCategory;
/**
 * One line per category, used both to describe a page to a person and to tell
 * the model what the labels mean. Keeping a single set of wordings is the point:
 * a model told one definition while the UI shows another will look wrong in a
 * way no test catches.
 */
export declare const CATEGORY_DESCRIPTIONS: Record<PageCategory, string>;
/**
 * Categories where there is nothing to read aloud.
 *
 * MEDIA because something is already playing and a second voice over it is
 * worse than no player. NAVIGATION and APP because there is no document —
 * reading a link list produces a recital of headlines.
 *
 * OTHER is deliberately absent: an unrecognised page that nonetheless carries
 * prose is the case where refusing loses real content, and the content floor
 * already guards against reading nothing.
 */
export declare const CATEGORIES_WITHOUT_PLAYER: readonly PageCategory[];
export declare const categoryHasNothingToRead: (category: PageCategory) => boolean;
