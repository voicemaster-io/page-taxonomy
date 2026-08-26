# @voicemaster/page-taxonomy

The vocabulary the vocalize reader shares between its browser extension and its
server: what kinds of page exist, how a page is keyed in a cache, and how a
model is asked to describe one.

These three things were duplicated across two repositories. Duplicated
constants are survivable; duplicated *logic* was not. Both sides derive the
same cache key, and if their implementations drift they key the same page
differently — one reuses an answer across pages the other considers distinct,
and nothing fails loudly. That is how a site's index page came to suppress the
player on every article beneath it.

## What is here

| Export | Why it is shared |
|---|---|
| `PAGE_CATEGORIES`, `PageCategory`, `isPageCategory` | Both sides parse the same strings; a value known to one and not the other is silently dropped. |
| `CATEGORY_DESCRIPTIONS` | The model is told these definitions and the UI shows them. Two wordings look like a bug no test catches. |
| `CATEGORIES_WITHOUT_PLAYER`, `categoryHasNothingToRead` | The one place that decides a category has nothing to read aloud. |
| `pageKey`, `isIdentifierSegment`, `MAX_KEY_SEGMENTS` | The drift that actually breaks sites. |
| `STRUCTURE_PROMPT`, `parseStructureReply` | The server sends the prompt; the extension's replay script measures its accuracy. A drift makes every measured number meaningless while both sides keep working. |

## Install

```json
"@voicemaster/page-taxonomy": "github:voicemaster-io/page-taxonomy#v1.0.0"
```

Pinned to a tag. Both consumers should move together — a shared package makes
skew visible rather than impossible, and two repos on different tags will still
miss each other's caches.

## Changing the taxonomy

Adding a category means teaching the model, the display decision and both
caches at once. The prompt is generated from `CATEGORY_DESCRIPTIONS`, so a new
value reaches the model automatically; the tests assert that every category is
described and appears in the prompt.

Changing `pageKey` invalidates every cached row on both sides. Old keys are not
migrated — they expire on their own TTL — so a change means a period where the
caches are cold rather than wrong.

## Development

```
yarn build   # tsc to dist/, committed so git consumers need no build step
yarn test    # node:test against dist/
```
