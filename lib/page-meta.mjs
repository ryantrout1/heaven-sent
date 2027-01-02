// Per-page title and meta description for the main pages and the four service pages.
// Each description is unique and 140 to 160 characters; titles for About, Contact and
// Services are 50 to 60 characters. Wording uses only facts already on the site.
export const PAGE_META = {
  home: {
    title: 'Heaven Sent Beauty · Buckeye, AZ',
    description:
      'Customized facials, brow and lash artistry, and gentle waxing in a quiet Buckeye, AZ studio. One client at a time with a licensed esthetician.',
  },
  about: {
    title: 'About Your Esthetician in Buckeye AZ | Heaven Sent Beauty',
    description:
      'Meet Jayslyn Tramp, licensed esthetician and founder of Heaven Sent Beauty in Buckeye, AZ. Slow, personal skincare with one client at a time, never rushed.',
  },
  contact: {
    title: 'Contact Our Spa Studio in Buckeye AZ | Heaven Sent Beauty',
    description:
      'Contact Heaven Sent Beauty, a spa studio in downtown Buckeye, AZ. See the address, studio hours and phone number, or book your visit online in a minute.',
  },
  book: {
    title: 'Book a Facial, Lashes or Wax in Buckeye AZ | Heaven Sent Beauty',
    description:
      'Book your facial, lashes, brows or waxing online at Heaven Sent Beauty in Buckeye, AZ. See open times, pick yours, and move or cancel it yourself.',
  },
  privacy: {
    title: 'Privacy Policy | Heaven Sent Beauty',
    description:
      'How Heaven Sent Beauty in Buckeye, AZ looks after your name, number and bookings, what texts you can choose to get, and how to stop them at any time.',
  },
  terms: {
    title: 'Terms | Heaven Sent Beauty',
    description:
      'The terms for booking with Heaven Sent Beauty in Buckeye, AZ: booking, moving and cancelling a visit, your treatments, and our text message program.',
  },
  services: {
    title: 'Facials, Lashes, Waxing in Buckeye AZ | Heaven Sent Beauty',
    description:
      'Explore facials, brow and lash services, waxing and packages at Heaven Sent Beauty in Buckeye, AZ, all using professional Skin Script Rx products.',
  },
  facials: {
    title: 'Facials in Buckeye, AZ | Heaven Sent Beauty',
    description:
      'Customized, hydrating, acne, anti-aging and dermaplaning facials in Buckeye, AZ with Skin Script Rx products. One client at a time. See prices and book.',
  },
  lashes: {
    title: 'Lash Extensions in Buckeye, AZ | Heaven Sent Beauty',
    description:
      'Classic, hybrid and volume lash extensions, fills, lash lifts and lash tints in Buckeye, AZ with a licensed esthetician, one client at a time. Book online.',
  },
  brows: {
    title: 'Brow Lamination in Buckeye, AZ | Heaven Sent Beauty',
    description:
      'Brow lamination, brow shaping and brow tint in Buckeye, AZ with a licensed esthetician. Fuller, fluffier brows, one client at a time. See prices and book.',
  },
  waxing: {
    title: 'Waxing Services in Buckeye, AZ | Heaven Sent Beauty',
    description:
      'Gentle lip, underarm, full arm, bikini and Brazilian waxing in Buckeye, AZ. One client at a time with a licensed esthetician, never rushed. See prices.',
  },
};

// The Miloe engine's SEO fixes: content/seo-meta.json maps a page path to a title and
// description that replace the defaults above for search results. Page text is untouched.
import fs from 'node:fs';
import path from 'node:path';

// Read at build time; a missing or broken file means no engine fixes, never a broken build.
export function readEngineMeta(dir = process.cwd()) {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(dir, 'content', 'seo-meta.json'), 'utf8'));
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

const ENGINE_META = readEngineMeta();

function metaFor(key) {
  const base = PAGE_META[key];
  const fix = ENGINE_META[PAGE_PATH[key]];
  const ok = (v) => typeof v === 'string' && v.trim().length > 0;
  return fix && ok(fix.title) && ok(fix.description) ? { title: fix.title.trim(), description: fix.description.trim() } : base;
}

// Full metadata for a main page: title, description, canonical URL, and social tags.
import { BUSINESS_NAME, DEFAULT_OG_IMAGE_PATH, absoluteUrl } from './site.mjs';

const PAGE_PATH = { home: '/', book: '/book', privacy: '/privacy', terms: '/terms', about: '/about', contact: '/contact', services: '/services', facials: '/services/facials', lashes: '/services/lashes', brows: '/services/brows', waxing: '/services/waxing' };

export function pageMetadata(key) {
  const { title, description } = metaFor(key);
  const url = absoluteUrl(PAGE_PATH[key]);
  const image = { url: absoluteUrl(DEFAULT_OG_IMAGE_PATH), width: 1200, height: 630, alt: BUSINESS_NAME };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', title, description, url, siteName: BUSINESS_NAME, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
