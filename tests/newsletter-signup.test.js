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
const { siteFooter } = require('../scripts/site-footer.js');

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

const STATIC_FOOTER_PAGES = [
  'index.html',
  'flashcards.html',
  'about.html',
  'privacy.html',
  'terms.html',
  'contact.html',
  'parents-teachers.html',
  'school-privacy.html',
  '404.html'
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

function beehiivCount(html) {
  return (html.match(/subscribe-forms\.beehiiv\.com/g) || []).length;
}

function assertNativeButton(html, label) {
  assert.match(html, /href="https:\/\/subscribe-forms\.beehiiv\.com\/5eb8ee92-14dc-45e1-a11e-0721d627f005"/, label);
  assert.match(html, /target="_blank"/, label);
  assert.match(html, /rel="noopener"/, label);
  assert.match(html, /Subscribe — it's free/, label);
  assert.equal(html.includes('loader.js'), false, label);
  assert.equal(html.includes('data-beehiiv-form'), false, label);
}

function assertFooterNewsletter(html, label) {
  assert.match(html, /site-footer-newsletter no-print/, label);
  assert.match(html, /id="footerNewsletterTitle">Newsletter</, label);
  assert.match(html, /Students under 13 should not enter an email address/, label);
  assert.match(html, /How this signup is handled/, label);
  assertNativeButton(html, label);
}

test('the signup is a native beehiiv link on landing, home, and the footer', () => {
  assert.equal(NEWSLETTER_HREF, 'https://subscribe-forms.beehiiv.com/5eb8ee92-14dc-45e1-a11e-0721d627f005');
  const index = read('index.html');
  const welcome = sliceBetween(index, 'id="welcomePage"', 'id="homePage"');
  const home = sliceBetween(index, 'id="homePage"', 'id="accountPage"');
  const footer = sliceBetween(index, '<footer class="site-footer"', '</footer>');
  assert.equal(beehiivCount(index), 3);
  assert.ok(welcome.includes(NEWSLETTER_BUTTON), 'welcome');
  assertNativeButton(welcome, 'welcome');
  assert.ok(welcome.includes(NEWSLETTER_HEADING));
  assert.ok(welcome.includes(NEWSLETTER_DESCRIPTION));
  assert.match(welcome, /class="newsletter-signup no-print"/);
  assert.match(welcome, /Students under 13 should not enter an email address/);
  assert.match(welcome, /href="privacy\.html#newsletter"/);
  assert.ok(home.includes(NEWSLETTER_BUTTON), 'home');
  assertNativeButton(home, 'home');
  assert.match(home, /id="homeNewsletterSignupTitle"/);
  assert.match(home, /class="newsletter-signup no-print"/);
  assert.match(home, /href="privacy\.html#newsletter"/);
  assertFooterNewsletter(footer, 'index footer');
  ['id="lessonPage"', 'id="studyPage"', 'id="lessonListPage"'].forEach((marker) => {
    const next = index.indexOf('id="', index.indexOf(marker) + marker.length);
    const section = index.slice(index.indexOf(marker), next === -1 ? index.length : next);
    assert.equal(section.includes('beehiiv'), false, marker);
    assert.equal(section.includes('newsletter-signup'), false, marker);
  });
  assert.equal(read('index.html').includes('loader.js'), false);
});

test('guide pages carry the signup card and every generated page has the footer CTA', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'll-newsletter-'));
  generate(dir);
  const expected = newsletterSection({ privacyHref: '/privacy.html#newsletter' }).trim();
  const expectedFooter = siteFooter({ prefix: '/' });
  GUIDE_PAGES.forEach((name) => {
    const html = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.equal(beehiivCount(html), 2, name);
    assert.ok(html.includes(expected), name);
    assert.ok(html.includes(expectedFooter), name);
    assertNativeButton(html, name);
    assert.ok(html.includes('class="newsletter-signup no-print"'), name);
    assertFooterNewsletter(html, name);
  });
  [
    'topics/index.html',
    'topics/vocabulary-year-1.html',
    'topics/lessons/grade3-1.html',
    'topics/grammar/index.html',
    'topics/printables.html'
  ].forEach((name) => {
    const html = fs.readFileSync(path.join(dir, name), 'utf8');
    assert.equal(beehiivCount(html), 1, name);
    assert.equal(html.includes('newsletter-signup'), false, name);
    assert.ok(html.includes(expectedFooter), name);
    assertFooterNewsletter(html, name);
  });
});

test('standalone pages keep a compact footer newsletter CTA', () => {
  STATIC_FOOTER_PAGES.forEach((name) => {
    const html = read(name);
    assert.ok(beehiivCount(html) >= 1, name);
    assertFooterNewsletter(html, name);
    assert.equal(html.includes('loader.js'), false, name);
  });
  assert.equal(beehiivCount(read('flashcards.html')), 1);
  assert.equal(beehiivCount(read('contact.html')), 1);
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
