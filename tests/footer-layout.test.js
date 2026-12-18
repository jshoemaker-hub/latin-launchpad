const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { generate } = require('../scripts/generate-seo-pages.js');
const { FOOTER_BRAND_SUMMARY, FOOTER_BRAND_TAGLINE, siteFooter } = require('../scripts/site-footer.js');

const root = path.resolve(__dirname, '..');

const STATIC_PAGES = [
  ['index.html', siteFooter({ checkHref: '#/check' })],
  ['about.html', siteFooter()],
  ['privacy.html', siteFooter()],
  ['terms.html', siteFooter()],
  ['contact.html', siteFooter()],
  ['parents-teachers.html', siteFooter()],
  ['school-privacy.html', siteFooter()],
  ['404.html', siteFooter({ prefix: '/' })]
];

function read(name) {
  return fs.readFileSync(path.join(root, name), 'utf8');
}

function assertFooterColumns(html, label) {
  assert.match(html, /<footer class="site-footer"/, label);
  assert.match(html, /class="site-footer-grid"/, label);
  assert.match(html, /id="footerStudyTitle">Study</, label);
  assert.match(html, /id="footerGuidesTitle">Guides</, label);
  assert.match(html, /id="footerAboutTitle">About &amp; Privacy</, label);
  assert.match(html, /id="footerNewsletterTitle">Newsletter</, label);
  assert.match(html, /class="site-footer-brand"/, label);
  assert.ok(html.includes(FOOTER_BRAND_TAGLINE), label);
  assert.ok(html.includes(FOOTER_BRAND_SUMMARY), label);
  assert.match(html, /School Launch/, label);
  assert.equal(html.includes('aria-label="Footer links"'), false, label);
  assert.equal(html.includes('aria-label="Trust and support"'), false, label);
}

test('static pages use the shared column footer and full-width brand row', () => {
  STATIC_PAGES.forEach(([name, expected]) => {
    const html = read(name);
    assert.ok(html.includes(expected), name);
    assertFooterColumns(html, name);
  });
  const flashcards = read('flashcards.html');
  assertFooterColumns(flashcards, 'flashcards.html');
  assert.match(flashcards, /href="\/start-here.html"/);
  assert.match(read('styles.css'), /\.site-footer-grid/);
  assert.match(read('styles.css'), /grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
});

test('generated pages use the same footer columns as the rest of the site', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'll-footer-'));
  generate(dir);
  const expected = siteFooter({ prefix: '/' });
  [
    'start-here.html',
    'topics/index.html',
    'topics/lessons/grade3-1.html'
  ].forEach((name) => {
    const html = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.ok(html.includes(expected), name);
    assertFooterColumns(html, name);
  });
});
