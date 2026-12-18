// Shared site footer: labeled link columns, a compact newsletter CTA, and a
// full-width brand row. Static pages keep matching markup; generated pages
// call siteFooter() so the layout stays consistent.

const { NEWSLETTER_HREF } = require('./newsletter-embed');

const FOOTER_BRAND_TAGLINE = 'Independent Latin practice for home and school.';
const FOOTER_BRAND_SUMMARY = 'Latin Launchpad is free Latin practice for grades 3–8, organized as Years 1–4 (Year 1 = grade 3, Year 2 = grade 4, Year 3 = grade 5, Year 4A–4C = grades 6–8). Students review vocabulary, noun and verb endings, short grammar checks, common Latin phrases, illustrated stories, and quizzes they can repeat at their own pace.';

function pageHref(prefix, file) {
  if (prefix === '/') return file ? `/${file}` : '/';
  return file || 'index.html';
}

function siteFooter({
  prefix = '',
  practiceHref,
  checkHref,
  privacyHref
} = {}) {
  const href = (file) => pageHref(prefix, file);
  const practice = practiceHref || (prefix === '/' ? '/' : 'index.html');
  const check = checkHref || (prefix === '/' ? '/#/check' : 'index.html#/check');
  const privacy = privacyHref || `${href('privacy.html')}#newsletter`;

  return `<footer class="site-footer" aria-label="Site information">
      <div class="site-footer-grid">
        <nav class="site-footer-col" aria-labelledby="footerStudyTitle">
          <h2 id="footerStudyTitle">Study</h2>
          <a href="${practice}">Practice</a>
          <a href="${href('flashcards.html')}">Flashcards</a>
          <a href="${href('topics/index.html')}">Topics</a>
          <a href="${check}">Check a completion code</a>
        </nav>
        <nav class="site-footer-col" aria-labelledby="footerGuidesTitle">
          <h2 id="footerGuidesTitle">Guides</h2>
          <a href="${href('start-here.html')}">Start here</a>
          <a href="${href('latin-by-grade.html')}">Latin by grade</a>
          <a href="${href('latin-vocabulary.html')}">Vocabulary lists</a>
          <a href="${href('latin-grammar.html')}">Grammar basics</a>
          <a href="${href('latin-prayers.html')}">Prayers and hymns</a>
          <a href="${href('first-100-latin-words.html')}">First 100 words</a>
          <a href="${href('latin-in-10-minutes.html')}">10 minutes a day</a>
        </nav>
        <nav class="site-footer-col site-footer-about-nav" aria-labelledby="footerAboutTitle">
          <h2 id="footerAboutTitle">About &amp; Privacy</h2>
          <a href="${href('about.html')}">About</a>
          <a href="${href('parents-teachers.html')}">For Parents / Teachers</a>
          <a href="${href('school-privacy.html')}">School Privacy</a>
          <a href="${href('privacy.html')}">Privacy</a>
          <a href="${href('terms.html')}">Terms</a>
          <a href="${href('contact.html')}">Contact</a>
          <button type="button" class="analytics-preferences-button">Analytics choices</button>
        </nav>
        <div class="site-footer-col site-footer-newsletter no-print">
          <h2 id="footerNewsletterTitle">Newsletter</h2>
          <p>A free sample unit and updates for parents and teachers.</p>
          <p class="collection-notice">Students under 13 should not enter an email address. <a href="${privacy}">How this signup is handled</a>.</p>
          <a class="primary-button newsletter-button" href="${NEWSLETTER_HREF}" target="_blank" rel="noopener">Subscribe — it's free</a>
        </div>
      </div>
      <div class="site-footer-brand">
        <p><strong>Latin Launchpad</strong><span>${FOOTER_BRAND_TAGLINE}</span></p>
        <p class="site-summary">${FOOTER_BRAND_SUMMARY}</p>
        <p class="site-summary"><span>Latin Launchpad is a course on <a href="https://schoollaunch.org/" target="_blank" rel="noopener">School Launch</a>, a classical Christian learning site.</span></p>
      </div>
    </footer>`;
}

module.exports = {
  FOOTER_BRAND_TAGLINE,
  FOOTER_BRAND_SUMMARY,
  siteFooter
};
