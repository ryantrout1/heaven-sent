import sections from '../lib/sections.json';
import { applyFacts, reviewLinkHtml } from '../lib/business.mjs';

const FACEBOOK_END = 'Facebook →</a>';

// Same as the nav: the Blog link is always shown. The Google review link shows once the engine writes it.
export default function Footer() {
  let html = applyFacts(sections.footer);
  if (!html.includes(FACEBOOK_END)) throw new Error('Footer: link marker not found; cannot add Blog link');
  html = html.replace(FACEBOOK_END, `${FACEBOOK_END}<a href="/blog">Blog →</a>${reviewLinkHtml()}`);
  html = html.replace('All rights reserved', 'All rights reserved · <a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms</a>');
  return <div className="version v4" dangerouslySetInnerHTML={{ __html: html }} />;
}
