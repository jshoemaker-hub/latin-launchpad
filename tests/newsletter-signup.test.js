const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { generate } = require('../scripts/generate-seo-pages.js');
const {
  NEWSLETTER_HEADING,
  NEWSLETTER_DESCRIPTION,
  NEWSLETTER_HREF,
  NEWSLETTER_BUTTON,
  newsletterSection
} = require('../scripts/newsletter-embed.js');

const root = path.resolve(__dirname, '..');

const GUIDE_PAGES = [
  'start-here.html',
  'latin-by-grade.html',
  'latin-vocabulary.html',
  'latin-grammar.html',
  'latin-prayers.html',
  'first-100-latin-words.html',
  'latin-in-10-minutes.html'
];

function read(name) {
  return fs.readFileSync(path.join(root, name), 'utf8');
}

function sliceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.ok(start >= 0 && end > start, `Missing slice ${startMarker} -> ${endMarker}`);
  return source.slice(start, end);
}

function assertNativeButton(html, label) {
  assert.ok(html.includes(NEWSLETTER_BUTTON), label);
  assert.match(html, /href="https:\/\/subscribe-forms\.beehiiv\.com\/5eb8ee92-14dc-45e1-a11e-0721d627f005"/, label);
  assert.match(html, /target="_blank"/, label);
  assert.match(html, /rel="noopener"/, label);
  assert.match(html, /Subscribe — it's free/, label);
  assert.equal(html.includes('loader.js'), false, label);
  assert.equal(html.includes('data-beehiiv-form'), false, label);
}

test('the signup is a native beehiiv link on the landing view only', () => {
  assert.equal(NEWSLETTER_HREF, 'https://subscribe-forms.beehiiv.com/5eb8ee92-14dc-45e1-a11e-0721d627f005');
  const index = read('index.html');
  const welcome = sliceBetween(index, 'id="welcomePage"', 'id="homePage"');
  assert.equal((index.match(/subscribe-forms\.beehiiv\.com/g) || []).length, 1);
  assertNativeButton(welcome, 'welcome');
  assert.ok(welcome.includes(NEWSLETTER_HEADING));
  assert.ok(welcome.includes(NEWSLETTER_DESCRIPTION));
  assert.match(welcome, /class="newsletter-signup no-print"/);
  assert.match(welcome, /Students under 13 should not enter an email address/);
  assert.match(welcome, /href="privacy\.html#newsletter"/);
  ['id="homePage"', 'id="lessonPage"', 'id="studyPage"', 'id="lessonListPage"'].forEach((marker) => {
    const next = index.indexOf('id="', index.indexOf(marker) + marker.length);
    const section = index.slice(index.indexOf(marker), next === -1 ? index.length : next);
    assert.equal(section.includes('beehiiv'), false, marker);
  });
  assert.equal(read('flashcards.html').includes('beehiiv'), false);
  assert.equal(read('contact.html').includes('beehiiv'), false);
  assert.equal(read('index.html').includes('loader.js'), false);
});

test('guide pages carry the signup and study pages do not', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'll-newsletter-'));
  generate(dir);
  const expected = newsletterSection({ privacyHref: '/privacy.html#newsletter' }).trim();
  GUIDE_PAGES.forEach((name) => {
    const html = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.equal((html.match(/subscribe-forms\.beehiiv\.com/g) || []).length, 1, name);
    assert.ok(html.includes(expected), name);
    assertNativeButton(html, name);
    assert.ok(html.includes('class="newsletter-signup no-print"'), name);
  });
  [
    'topics/index.html',
    'topics/vocabulary-year-1.html',
    'topics/lessons/grade3-1.html',
    'topics/grammar/index.html',
    'topics/printables.html'
  ].forEach((name) => {
    const html = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.equal(html.includes('beehiiv'), false, name);
    assert.equal(html.includes('newsletter-signup'), false, name);
  });
});

test('privacy pages disclose the external beehiiv signup and keep it off advertising', () => {
  const privacy = read('privacy.html');
  const school = read('school-privacy.html');
  [privacy, school].forEach((html) => {
    assert.match(html, /beehiiv/);
    assert.match(html, /Students under 13/);
    assert.match(html, /not used for advertising|not for advertising/i);
    assert.match(html, /new tab/);
    assert.match(html, /does not load (third-party scripts from beehiiv|beehiiv scripts)/);
    assert.match(html, /(does not set third-party cookies|set beehiiv cookies)/);
  });
  assert.match(privacy, /id="newsletter"/);
  assert.match(privacy, /free sample unit/);
  assert.equal(privacy.includes('cookie in this browser'), false);
  assert.match(school, /<strong>beehiiv:<\/strong>/);
  assert.match(school, /Optional email updates/);
});
