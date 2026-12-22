// SERVER-ONLY JSON-LD builder for the ~250 SEO landing pages.
//
// Why this file exists
// ───────────────────
// SEOLandingPage.jsx is a `'use client'` component and emitted its JSON-LD
// through <Helmet>. HelmetProvider lives inside app/providers.js, which is
// also `'use client'` — so nothing Helmet renders ever reaches the
// server-rendered HTML. Every crawler that does not execute JavaScript (and
// Google's structured-data parser, which reads the raw HTML) saw zero schema
// on all of these pages.
//
// These builders are pure data — no React, no `window`, no Helmet — so route
// `page.js` server components can call them and render the <script> tags
// directly, exactly like app/blog/[slug]/page.js already does.
//
// Deliberate changes vs. the old client-side schema
// ────────────────────────────────────────────────
// 1. `aggregateRating` (4.8 / 150 reviews) is GONE. It was hard-coded on every
//    page with no reviews anywhere on the site — a direct violation of Google's
//    structured-data policy for review snippets and a manual-action risk.
// 2. The inline Organization object is replaced by a reference to the single
//    canonical `@id` defined in app/layout.js, so the whole site resolves to
//    one Organization entity instead of two conflicting ones.
// 3. The page URL is built from the ROUTE path, not from `pageData.slug`.
//    59 data entries carry a leading-slash slug ("/compare/arcisai-vs-dahua"),
//    which produced `https://arcisai.io//compare/...` in the old schema.
// 4. Per-city `LocalBusiness` markup is gone. The company has one real address
//    (Ahmedabad); claiming a local business at 72 cities is fabricated markup.
//    Geographic pages now use `Service` + `areaServed`, which is accurate.

import { buildHreflang } from './hreflang';

export const SITE = 'https://arcisai.io';
export const ORGANIZATION_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;

/** Normalise any slug/path into a single-leading-slash absolute path. */
export function toPath(value = '') {
  const trimmed = String(value).trim().replace(/^\/+/, '').replace(/\/+$/, '');
  return `/${trimmed}`;
}

/** Absolute canonical URL for a route path. */
export function toAbsoluteUrl(path) {
  const p = toPath(path);
  return p === '/' ? `${SITE}/` : `${SITE}${p}`;
}

/**
 * The root layout applies the `'%s | ArcisAI'` title template, so any page
 * title that already ends in "| ArcisAI" renders as "... | ArcisAI | ArcisAI".
 * Strip the suffix once here and let the template re-add it.
 */
export function stripBrandSuffix(title = '') {
  return String(title).replace(/\s*[|\-–]\s*ArcisAI\s*$/i, '').trim();
}

// Words that must stay fully upper-cased instead of naive title-casing
// ("Cctv", "Nvr", "Vms" reads as a typo, not an acronym). Anywhere a slug
// segment case-insensitively matches one of these, render it upper-cased.
const ACRONYMS = new Set(['ai', 'cctv', 'nvr', 'vms', 'anpr', 'ptz', 'abd', 'sla', 'roi']);

/** Title-case a slug segment, preserving known acronyms: "ai-ptz-cctv-camera" → "AI PTZ CCTV Camera". */
export function humanizeSlug(slug = '') {
  return String(slug)
    .replace(/^\/+/, '')
    .split('-')
    .filter(Boolean)
    .map((w) => (ACRONYMS.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/** FAQ entries appear as {q,a} in most files and {question,answer} in others. */
function normalizeFaqs(pageData) {
  const items = pageData.faqs || pageData.faq || [];
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      question: (item.q || item.question || '').trim(),
      answer: (item.a || item.answer || '').trim(),
    }))
    .filter((item) => item.question && item.answer);
}

const GEO_CATEGORIES = new Set(['city', 'state', 'geo']);

/**
 * Build every JSON-LD object for one SEO landing page.
 *
 * @param {object}  args
 * @param {object}  args.pageData  resolved entry from resolveSeoPageData()
 * @param {string}  args.path      the real route path, e.g. "/compare/arcisai-vs-dahua"
 * @param {string} [args.areaServed] place name for geographic pages
 * @returns {object[]} schema objects, ready to JSON.stringify into <script> tags
 */
export function buildSeoPageSchemas({ pageData, path, areaServed } = {}) {
  if (!pageData || !path) return [];

  const url = toAbsoluteUrl(path);
  const name = stripBrandSuffix(pageData.title || pageData.heroTitle || humanizeSlug(path));
  const description = pageData.metaDescription || pageData.heroDescription || '';
  const category = pageData.category;
  const crumbName = pageData.heroTitle || name;

  const schemas = [];

  // ── WebPage ───────────────────────────────────────────────────────────────
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  });

  // ── BreadcrumbList ────────────────────────────────────────────────────────
  // Only "Home" carries an `item` URL — there are no /compare, /industry,
  // /resources or /state hub pages, so an intermediate crumb would point at a
  // 404. The trailing crumb is the current page, which Google allows without
  // a URL.
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    // WiFi audit (2026-12-12, P2-01): optional `breadcrumbParents` on an entry
    // adds real parent pages between Home and the current page. Only use live
    // 200 URLs there – the same list drives the visible trail.
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      ...(pageData.breadcrumbParents || []).map((c, i) => ({
        '@type': 'ListItem',
        position: i + 2,
        name: c.name,
        item: toAbsoluteUrl(c.href),
      })),
      {
        '@type': 'ListItem',
        position: (pageData.breadcrumbParents || []).length + 2,
        name: pageData.breadcrumbName || crumbName,
        item: url,
      },
    ],
  });

  // ── Primary entity ────────────────────────────────────────────────────────
  // ARC-030 (2026-11-19): comparison pages used to emit a Product with an
  // AggregateOffer (USD 149–1,499, InStock). No price is shown on those pages,
  // and Google requires Product offers to match visible page content, so the
  // markup was misleading. Comparison pages now fall through to the Service
  // entity like every other landing page. A Product without offers, review or
  // rating would only be reported as invalid in Search Console (see ARC-004).
  if (category === 'products' && pageData.model && pageData.emitProductSchema) {
    // Model-level page: Product with only datasheet-verifiable properties.
    // No offers (no published price), no aggregateRating (no reviews on-site).
    // ARC-004 (2026-11-16): off by default – without offers/review/rating
    // Google reports this Product item as invalid. Set `emitProductSchema: true`
    // on a model entry only once a real public price (offers) is added.
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${url}#product`,
      name: pageData.productName || pageData.heroTitle || name,
      description,
      url,
      sku: pageData.model,
      mpn: pageData.model,
      model: pageData.model,
      category: 'AI CCTV Cameras',
      brand: { '@type': 'Brand', name: 'ArcisAI' },
      manufacturer: { '@id': ORGANIZATION_ID },
    });
  } else {
    const service = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: pageData.heroTitle || name,
      description,
      url,
      serviceType: 'AI Video Surveillance',
      provider: { '@id': ORGANIZATION_ID },
      brand: { '@type': 'Brand', name: 'ArcisAI' },
    };
    if (GEO_CATEGORIES.has(category)) {
      service.areaServed = {
        '@type': 'Place',
        name: areaServed || crumbName,
      };
    }
    schemas.push(service);
  }

  // ── FAQPage ───────────────────────────────────────────────────────────────
  const faqs = normalizeFaqs(pageData);
  if (faqs.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return schemas;
}

/**
 * Metadata (title / description / canonical / OG) for an SEO landing route,
 * built from the CURATED copy in the data files.
 *
 * The landing routes previously generated their titles from the slug
 * ("AI CCTV Banking Atm Security | Smart Surveillance | ArcisAI"), throwing
 * away the hand-written `title` and `metaDescription` on every entry.
 */
export function buildSeoPageMetadata({ pageData, path, fallbackTitle, fallbackDescription, ogImage: routeOgImage } = {}) {
  // WiFi audit (2026-12-12, P2-05): an entry may set its own `ogImage`;
  // otherwise the route's default image is used as before.
  const ogImage = pageData?.ogImage || routeOgImage;
  const canonical = toAbsoluteUrl(path);
  const rawTitle = pageData?.title || fallbackTitle || humanizeSlug(path);
  const description = pageData?.metaDescription || fallbackDescription || '';

  // Duplicate-brand-name fix (SEO audit, Day 4): the root layout applies a
  // `"%s | ArcisAI"` title template to every page. ~111 of the ~242 SEO
  // dataset entries author their OWN full title already ending in a brand
  // descriptor — "... | ArcisAI Dealer & Installation", "... | ArcisAI
  // Surveillance", "... | ArcisAI Campus Security" — because
  // `stripBrandSuffix()` only strips a *bare* trailing "| ArcisAI", these
  // titles kept their authored suffix and then got a second, redundant
  // "| ArcisAI" appended by the template, e.g. final rendered:
  // "Best AI CCTV Cameras in Delhi | ArcisAI Dealer & Installation | ArcisAI".
  // Fix: when the authored title already mentions the brand anywhere, use
  // Next's `title.absolute` so it renders exactly as authored (no template
  // append, no copy change). Entries with no brand mention at all (~12, e.g.
  // "Best AI CCTV Brand in India 2026") keep the old stripped-string
  // behavior so they still pick up the template's "| ArcisAI" as before —
  // unaffected by this fix.
  const hasBrandMention = /ArcisAI/i.test(rawTitle);
  const strippedTitle = stripBrandSuffix(rawTitle);
  // finalTitleText is the literal rendered string, for OG/Twitter (which
  // never receive the root template). The `title` field itself stays a
  // plain string (not `{absolute}`) in the no-brand-mention case so Next's
  // own "%s | ArcisAI" template still appends the brand exactly once, same
  // as before this fix — only the already-branded titles switch to
  // `{absolute}` to stop the double append.
  const finalTitleText = hasBrandMention ? rawTitle.trim() : `${strippedTitle} | ArcisAI`;
  const title = hasBrandMention ? { absolute: finalTitleText } : strippedTitle;

  return {
    title,
    description,
    // SEO fix (2026-09-30, SEO-018): the meta-keywords tag is ignored by
    // Google/Bing and, on these location/topic pages, exposed each page's
    // full locality/keyword list to anyone viewing source. Dropped sitewide
    // for this shared builder (~270 SEO landing pages) rather than kept.
    alternates: { canonical, languages: buildHreflang(canonical) },
    openGraph: {
      // OG/Twitter titles are never run through Next's title template, so
      // they always take the plain final string (not the {absolute} object
      // used above for the `title` field itself).
      title: finalTitleText,
      description,
      url: canonical,
      type: 'website',
      siteName: 'ArcisAI',
      images: [{ url: ogImage || '/og/home.jpg', width: 1200, height: 630, alt: finalTitleText }],
    },
    // Without an explicit `twitter` block here, Next.js metadata resolution
    // falls back to the root layout's generic default
    // ("NDAA-compliant, STQC-certified edge AI cameras...") on every one of
    // these ~250 SEO landing pages instead of the page's own title/description.
    twitter: {
      card: 'summary_large_image',
      title: finalTitleText,
      description,
      images: [ogImage || '/og/home.jpg'],
    },
  };
}
