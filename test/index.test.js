import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CATEGORIES_WITHOUT_PLAYER,
  CATEGORY_DESCRIPTIONS,
  PAGE_CATEGORIES,
  STRUCTURE_PROMPT,
  categoryHasNothingToRead,
  isPageCategory,
  pageKey,
  parseStructureReply,
} from '../dist/index.js';

test('every category is described, so the model is never told about a label it has no definition for', () => {
  for (const c of PAGE_CATEGORIES) {
    assert.ok(CATEGORY_DESCRIPTIONS[c], `${c} has no description`);
    assert.ok(STRUCTURE_PROMPT.includes(c), `${c} missing from the prompt`);
  }
});

test('recognises its own values and rejects others', () => {
  assert.equal(isPageCategory('NOVEL'), true);
  assert.equal(isPageCategory('BLOG'), false);
});

test('names the categories with nothing to read', () => {
  assert.deepEqual([...CATEGORIES_WITHOUT_PLAYER], ['NAVIGATION', 'MEDIA', 'APP']);
  assert.equal(categoryHasNothingToRead('NAVIGATION'), true);
  assert.equal(categoryHasNothingToRead('NOVEL'), false);
  // OTHER stays readable: an unrecognised page carrying prose is the case
  // where refusing loses real content.
  assert.equal(categoryHasNothingToRead('OTHER'), false);
});

test('separates a catalogue from the pages beneath it', () => {
  // The bug this package exists to prevent: keyed on the host, opening
  // webnovel.com/ suppressed the player on every chapter under it.
  const index = pageKey('https://www.webnovel.com/');
  const chapter = pageKey(
    'https://www.webnovel.com/book/endless-path_11766562205519505/the-beginning_31586142793028464',
  );
  assert.notEqual(index, chapter);
  assert.equal(index, 'https://www.webnovel.com/');
  assert.equal(chapter, 'https://www.webnovel.com/book/*/*');
});

test('gives every chapter of every book one key', () => {
  assert.equal(
    pageKey('https://w.test/book/alpha_1/chapter-one_2'),
    pageKey('https://w.test/book/beta_3/chapter-two_4'),
  );
});

test('keeps route names but generalises titles', () => {
  // One hyphen reads as a route name; two or more reads as a headline.
  assert.equal(pageKey('https://s.test/docs/getting-started'), 'https://s.test/docs/getting-started');
  assert.equal(pageKey('https://s.test/news/harbour-ledger-restored'), 'https://s.test/news/*');
});

test('collapses dated news paths to one template', () => {
  assert.equal(
    pageKey('https://p.test/news/2026/08/25/harbour-ledger-restored'),
    pageKey('https://p.test/news/2025/01/02/another-story-entirely'),
  );
});

test('errs toward fragmenting rather than merging when a slug looks like a route', () => {
  // A two-word slug is indistinguishable from a route name — `a-story` reads
  // exactly like `getting-started`. The two failure directions are not
  // symmetric: merging two real templates returns WRONG answers, which is how
  // an index page came to suppress the player on every article beneath it,
  // while splitting one template into two only costs an extra model call.
  // The rule is tuned to fail in the cheap direction.
  assert.notEqual(
    pageKey('https://p.test/news/2026/08/25/a-story'),
    pageKey('https://p.test/news/2026/08/25/b-story'),
  );
});

test('is idempotent, so a client may send a key where a URL is expected', () => {
  // The extension normalises before sending and the server normalises again.
  const once = pageKey('https://w.test/book/alpha_1/chapter-one_2');
  assert.equal(pageKey(once), once);
});

test('drops the query string', () => {
  assert.equal(pageKey('https://s.test/a/b?page=2&utm=x'), pageKey('https://s.test/a/b'));
});

test('distinguishes hosts and ports', () => {
  assert.notEqual(pageKey('https://a.test/x'), pageKey('https://b.test/x'));
  assert.notEqual(pageKey('http://localhost:3000/x'), pageKey('http://localhost:4000/x'));
});

test('caps depth so a deep path cannot fragment the cache', () => {
  assert.equal(pageKey('https://s.test/a/b/c/d/e/f/g/h'), 'https://s.test/a/b/c/d/e/f');
});

test('rejects anything that is not a web page', () => {
  for (const u of ['file:///tmp/x.html', 'chrome-extension://abc/p', 'nonsense']) {
    assert.equal(pageKey(u), null);
  }
});

test('survives a malformed percent escape', () => {
  assert.equal(pageKey('https://s.test/%E0%A4%A/x'), 'https://s.test/*/x');
});

test('parses a well-formed reply', () => {
  assert.deepEqual(parseStructureReply('NEWS 3 main.article-body'), {
    category: 'NEWS',
    index: 3,
    selector: 'main.article-body',
    confidence: 'high',
  });
});

test('accepts the pipe the model borrows from the input rows', () => {
  assert.equal(parseStructureReply('FORUM 2|div#thread').selector, 'div#thread');
});

test('degrades to low confidence rather than throwing', () => {
  for (const bad of ['I think row 3', '3 main.body', 'BLOG 1 div', 'NONE', '']) {
    assert.equal(parseStructureReply(bad).confidence, 'low');
  }
});
