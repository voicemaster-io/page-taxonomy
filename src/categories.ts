/**
 * The vocabulary shared by the reader's heuristic, both models, every cache and
 * the decision about whether the player appears.
 *
 * A category earns its place here only if something acts on it: each value
 * either changes whether the player is shown or changes how the content root is
 * chosen. Anything that does neither is a label, and labels belong nearer to
 * whatever displays them.
 */
export const PAGE_CATEGORIES = [
  'NEWS',
  'NOVEL',
  'ARTICLE',
  'DOCS',
  'FORUM',
  'NAVIGATION',
  'MEDIA',
  'APP',
  'OTHER',
] as const;

export type PageCategory = (typeof PAGE_CATEGORIES)[number];

export const isPageCategory = (value: string): value is PageCategory =>
  (PAGE_CATEGORIES as readonly string[]).includes(value);

/**
 * One line per category, used both to describe a page to a person and to tell
 * the model what the labels mean. Keeping a single set of wordings is the point:
 * a model told one definition while the UI shows another will look wrong in a
 * way no test catches.
 */
export const CATEGORY_DESCRIPTIONS: Record<PageCategory, string> = {
  NEWS: 'a news story or reported article',
  NOVEL: 'a chapter of fiction or serialised writing',
  ARTICLE: 'a blog post, essay or other general prose',
  DOCS: 'technical documentation or a reference page',
  FORUM: 'a discussion thread with multiple posts',
  NAVIGATION: 'an index, search results, or a list of links to elsewhere',
  MEDIA: 'a page built around playing video or audio',
  APP: 'a tool rather than a document: webmail, dashboard, editor, feed, product listing',
  OTHER: 'none of the above',
};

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
export const CATEGORIES_WITHOUT_PLAYER: readonly PageCategory[] = [
  'NAVIGATION',
  'MEDIA',
  'APP',
];

export const categoryHasNothingToRead = (category: PageCategory): boolean =>
  CATEGORIES_WITHOUT_PLAYER.includes(category);
