// Shared "Classics and School Launch" signup. The beehiiv form's own title
// and subtitle are turned off, so each page supplies the heading and the
// one-line description. The loader snippet is the publisher embed, unchanged.

const NEWSLETTER_HEADING = 'A free sample unit and updates';
const NEWSLETTER_DESCRIPTION = 'Get a free sample unit and updates from Latin Launchpad, Classics Launch, and School Launch.';
const NEWSLETTER_SCRIPT = '<script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="5eb8ee92-14dc-45e1-a11e-0721d627f005"></script>';

function newsletterSection({ privacyHref }) {
  return `
      <section class="newsletter-signup no-print" aria-labelledby="newsletterSignupTitle">
        <span class="section-kicker">For parents and teachers</span>
        <h2 id="newsletterSignupTitle">${NEWSLETTER_HEADING}</h2>
        <p>${NEWSLETTER_DESCRIPTION}</p>
        <p class="collection-notice">Students under 13 should not enter an email address. <a href="${privacyHref}">How this signup is handled</a>.</p>
        ${NEWSLETTER_SCRIPT}
      </section>`;
}

module.exports = {
  NEWSLETTER_HEADING,
  NEWSLETTER_DESCRIPTION,
  NEWSLETTER_SCRIPT,
  newsletterSection
};
