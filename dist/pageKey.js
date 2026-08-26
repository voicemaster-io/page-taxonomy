/**
 * Derives the cache key for what we learn about a page.
 *
 * Both the extension and the server key their caches this way, and they must
 * agree exactly. If one generalises a URL further than the other, the two sides
 * key the same page differently: the extension reuses an answer across pages the
 * server considers distinct, which is how a site's index page came to suppress
 * the player on every article beneath it.
 *
 * The host alone is too coarse — one host serves several kinds of page.
 * The full URL is too fine — every chapter would be its own entry and none
 * would ever be reused. The template in between is what a category and a
 * selector actually describe.
 */
/** Path segments beyond this are dropped; templates do not nest that deep. */
export const MAX_KEY_SEGMENTS = 6;
/**
 * Whether a path segment identifies one page rather than naming a template.
 *
 * Route names are short, mostly single words, and carry no digits: book,
 * chapter, docs, watch, getting-started. Titles are the opposite — long,
 * hyphenated several times over, usually carrying an id. The hyphen count
 * matters as much as the length: without it `harbour-ledger-restored` reads as
 * a route name and every headline on a news site gets its own cache entry.
 *
 * The two failure directions are not symmetric, and this is tuned for the
 * cheap one. Merging two genuinely different templates returns wrong answers —
 * an index page suppressing the player on every article beneath it. Splitting
 * one template into two only costs an extra model call. So a segment that
 * could plausibly be a route name is kept, and a short two-word slug such as
 * `a-story` will fragment rather than risk colliding with `getting-started`.
 */
export const isIdentifierSegment = (segment) => {
    if (/\d/.test(segment))
        return true;
    if (segment.length > 20)
        return true;
    if ((segment.match(/[-_]/g) ?? []).length >= 2)
        return true;
    if (!/^[a-z][a-z._-]*$/i.test(segment))
        return true;
    return false;
};
/**
 * Returns the template key for a URL, or null if it is not an ordinary web page.
 *
 *   https://site.test/                        -> https://site.test/
 *   https://site.test/book/<slug>/<chapter>   -> https://site.test/book/&#42;/&#42;
 *   https://site.test/news/2026/08/25/<slug>  -> https://site.test/news/&#42;/&#42;/&#42;/&#42;
 *   https://site.test/docs/getting-started    -> https://site.test/docs/getting-started
 *
 * Idempotent: applying it to a key it produced returns that key unchanged, so
 * a client may send a key where a URL is expected.
 *
 * The query string is dropped. `?page=2` of an article is the same template as
 * page 1, and keeping it would fragment the cache without distinguishing
 * anything — it also keeps readers' full paths out of the server's tables.
 */
export const pageKey = (url) => {
    let parsed;
    try {
        parsed = new URL(url);
    }
    catch {
        return null;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')
        return null;
    const segments = parsed.pathname
        .split('/')
        .filter(Boolean)
        .slice(0, MAX_KEY_SEGMENTS)
        .map((segment) => {
        let decoded = segment;
        try {
            decoded = decodeURIComponent(segment);
        }
        catch {
            // A malformed escape is itself a sign of an identifier, not a route.
            return '*';
        }
        return isIdentifierSegment(decoded) ? '*' : segment.toLowerCase();
    });
    return `${parsed.protocol}//${parsed.host}/${segments.join('/')}`;
};
