// Shared "Classics and School Launch" signup. The card uses a native link
// to beehiiv's hosted signup page, so Latin Launchpad pages do not load
// the beehiiv embed script.

const NEWSLETTER_HEADING = 'A free sample unit and updates';
const NEWSLETTER_DESCRIPTION = 'Get a free sample unit and updates from Latin Launchpad, Classics Launch, and School Launch.';
const NEWSLETTER_HREF = 'https://subscribe-forms.beehiiv.com/5eb8ee92-14dc-45e1-a11e-0721d627f005';
const NEWSLETTER_BUTTON = `<a class="primary-button newsletter-button" href="${NEWSLETTER_HREF}" target="_blank" rel="noopener">Subscribe — it's free</a>`;

function newsletterSection({ privacyHref }) {
  return `
      <section class="newsletter-signup no-print" aria-labelledby="newsletterSignupTitle">
        <span class="section-kicker">For parents and teachers</span>
        <h2 id="newsletterSignupTitle">${NEWSLETTER_HEADING}</h2>
        <p>${NEWSLETTER_DESCRIPTION}</p>
        <p class="collection-notice">Students under 13 should not enter an email address. <a href="${privacyHref}">How this signup is handled</a>.</p>
        ${NEWSLETTER_BUTTON}
      </section>`;
}

module.exports = {
  NEWSLETTER_HEADING,
  NEWSLETTER_DESCRIPTION,
  NEWSLETTER_HREF,
  NEWSLETTER_BUTTON,
  newsletterSection
};
