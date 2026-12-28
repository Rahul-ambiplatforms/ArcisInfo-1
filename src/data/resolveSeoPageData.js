// SERVER-ONLY SEO data resolver.
// Imported only by server components (route page.js files) so the ~125-page
// SEO dataset is NOT shipped to the browser. The client landing component
// receives just the single resolved entry as a prop.
import seoPageData from './seoPageData';
import seoPageDataExpansion from './seoPageDataExpansion';
import seoPageDataGeo from './seoPageDataGeo';
import seoPageDataCompare from './seoPageDataCompare';
import seoPageDataCompliance from './seoPageDataCompliance';
import seoPageDataExpansion2 from './seoPageDataExpansion2';
import seoPageDataGeoIntl from './seoPageDataGeoIntl';
import seoPageDataExpansion3 from './seoPageDataExpansion3';
import seoPageDataExpansion4 from './seoPageDataExpansion4';
import seoPageDataExpansion5 from './seoPageDataExpansion5';
import seoPageDataGujaratCities from './seoPageDataGujaratCities';
import seoPageDataMaharashtraCities from './seoPageDataMaharashtraCities';
import seoPageDataTier2Cities from './seoPageDataTier2Cities';
import seoPageDataWifi from './seoPageDataWifi';
import seoPageData4G from './seoPageData4G';
import seoPageDataProjects from './seoPageDataProjects';
import { humanizeSlug } from './buildSeoPageSchemas';
import seoMergeRedirects from './seoMergeRedirects.json';

// seoPageDataCompliance is the one sibling file that exports an ARRAY, not a
// slug-keyed object (SEO fix, 2026-09-21). Spreading an array into an object
// literal assigns its INDICES as keys ("0".."9"), not each entry's own
// `slug` field -- that's why /0 through /9 were live, indexable URLs instead
// of the real, written slugs (e.g. /ndaa-compliant-ai-security-cameras),
// which 404'd. Re-key it by .slug here so it behaves like every other
// seoPageData* file without having to change that file's own shape. The old
// numeric paths now 301 to these slugs (see next.config.js).
// SEO fix (2026-11-14, ARC-002): these 10 entries were written in a different
// shape ({ h1, content, features, ctaText }) from every other entry the
// shared SEOLandingPage template renders ({ heroTitle, heroSubtitle,
// heroDescription, sections, cta }). The template therefore rendered an empty
// <h1>, two empty <p>s and no body -- only the FAQ showed. Normalise them here,
// once, into the standard shape.
//
// Claim-review gate: the body copy of these pages makes regulatory claims
// (e.g. "NDAA Section 889 certified", FedRAMP, "approved status across all six
// GCC nations", "TAA certification", "BIS IS 19901:2021") that have not been
// verified against ArcisAI's actual certificates. Until a person has checked
// an entry and set `claimsReviewed: true` on it in seoPageDataCompliance.js,
// the page renders only its heading + summary + contact CTA, is served
// noindex,follow, and is left out of the sitemap (see isPendingClaimReview()).
// Setting the flag publishes the full body, FAQ and FAQ schema automatically.
const COMPLIANCE_SECTION_TITLES = ['Overview', 'How ArcisAI approaches it', 'Capabilities', 'Deployment and documentation'];

function normalizeComplianceEntry(entry) {
  if (!entry || entry.heroTitle) return entry; // already standard shape
  const reviewed = entry.claimsReviewed === true;
  const paragraphs = String(entry.content || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const features = Array.isArray(entry.features) ? entry.features : [];
  const sections = reviewed
    ? [
        ...paragraphs.map((content, i) => ({
          title: COMPLIANCE_SECTION_TITLES[i] || 'More detail',
          content,
        })),
        ...(features.length ? [{ title: 'Key capabilities', features }] : []),
      ]
    : [];
  // While unreviewed, keep the visible hero free of approval/certification
  // claims: drop "Government Approved" from the heading and use a neutral
  // summary instead of the meta description.
  const rawHeading = entry.h1 || entry.title || '';
  const heroTitle = reviewed ? rawHeading : rawHeading.replace(/\s*Government Approved\s*/i, ' ').replace(/\s+/g, ' ').trim();
  const heroDescription = reviewed
    ? entry.metaDescription || ''
    : 'Edge AI CCTV cameras and video management from ArcisAI, made in India. Talk to our team about your site, your regulatory requirements and the documentation you need.';
  return {
    ...entry,
    heroTitle,
    heroSubtitle: entry.marketData?.region || '',
    heroDescription,
    showSectionContent: true,
    sections,
    faqs: reviewed ? entry.faqs || [] : [],
    cta: {
      title: entry.ctaText || 'Talk to the ArcisAI team',
      description: 'Tell us about your site and requirements and our team will get back to you.',
      buttonText: 'Contact Us',
      buttonLink: '/contact-us',
    },
    pendingClaimReview: !reviewed,
  };
}

const seoPageDataComplianceKeyed = Object.fromEntries(
  seoPageDataCompliance.map((entry) => [entry.slug, normalizeComplianceEntry(entry)]),
);

// True for compliance pages whose claims have not yet been human-verified.
export function isPendingClaimReview(key) {
  return Boolean(seoPageDataComplianceKeyed[key]?.pendingClaimReview);
}

const allSeoData = {
  ...seoPageData, ...seoPageDataExpansion, ...seoPageDataGeo, ...seoPageDataCompare,
  ...seoPageDataComplianceKeyed, ...seoPageDataExpansion2, ...seoPageDataGeoIntl,
  ...seoPageDataExpansion3, ...seoPageDataExpansion4, ...seoPageDataExpansion5,
  ...seoPageDataGujaratCities, ...seoPageDataMaharashtraCities, ...seoPageDataTier2Cities,
  ...seoPageDataWifi, ...seoPageData4G, ...seoPageDataProjects,
};

// ARC-011 (2026-11-16): landing pages merged into a stronger page on the same
// topic. next.config.js 301s their URLs to the winner (seoMergeRedirects.json);
// dropping the entries here keeps them out of the sitemap, the hub pages and
// every related-links block, so nothing links to a redirect. Blog sources in
// the same file are handled in app/sitemap.js and the blog list instead.
export const MERGED_SEO_KEYS = new Set(
  Object.keys(seoMergeRedirects)
    .filter((path) => !path.startsWith('/blog/'))
    .map((path) => path.split('/').filter(Boolean).pop()),
);
for (const key of MERGED_SEO_KEYS) delete allSeoData[key];

// Same multi-strategy lookup the client used before — now run on the server.
export function resolveSeoKey({ category, pageSlug, city, slug, seriesId } = {}) {
  if (city && allSeoData[`cctv-cameras-${city}`]) return `cctv-cameras-${city}`;
  if (category && pageSlug && allSeoData[`${category}-${pageSlug}`]) return `${category}-${pageSlug}`;
  if (pageSlug && allSeoData[pageSlug]) return pageSlug;
  if (category && allSeoData[category]) return category;
  if (slug && allSeoData[`ai-cctv-${slug}`]) return `ai-cctv-${slug}`;
  if (slug && allSeoData[slug]) return slug;
  if (seriesId && allSeoData[seriesId]) return seriesId;
  return null;
}

export function resolveSeoPageData(params = {}) {
  const key = resolveSeoKey(params);
  if (!key) return null;
  // Attach the resolved key so the view can build canonical URLs without it.
  return { ...allSeoData[key], slug: allSeoData[key].slug || key };
}

// ── Section routing / duplicate-URL control ─────────────────────────────────
// Entries in these categories have a dedicated section route. Because every
// bare data KEY also round-trips through the /[slug] catch-all, each of those
// pages used to be served at TWO self-canonicalising URLs
// (/banking-finance-cctv and /industry/banking-finance-cctv), splitting the
// ranking signal. SECTION_BY_CATEGORY lets /[slug] 301 to the sectioned URL
// and lets each section route reject entries that belong to another section.
export const SECTION_BY_CATEGORY = {
  compare: 'compare',
  industry: 'industry',
  resources: 'resources',
  state: 'state',
  // Model-level product pages live at /products/<model>; the bare key would
  // otherwise also resolve through the /[slug] catch-all (duplicate URL).
  products: 'products',
};

/**
 * Keys whose canonical URL is the TOP LEVEL, whatever their `category` says.
 *
 * 20 entries are named like a top-level location/industry URL
 * (`cctv-cameras-assam`, `cctv-cameras-for-retail-industry`) but carry a
 * sectioned category field. Routing those by category alone would send
 * /cctv-cameras-assam to /state/cctv-cameras-assam and
 * /cctv-cameras-for-retail-industry to
 * /industry/cctv-cameras-for-retail-industry — nonsense URLs that duplicate
 * the real, already-indexed top-level ones. The key's own shape wins.
 */
function isTopLevelLocationKey(key) {
  return key.startsWith('cctv-cameras-') || key.startsWith('ai-cctv-cameras-');
}

/**
 * The section a key should live under, or null if it belongs at the top level.
 * Single source of truth for the /[slug] 301, the sitemap, and every
 * generateStaticParams — they cannot disagree.
 */
export function sectionForKey(key) {
  const entry = allSeoData[key];
  if (!entry || key.startsWith('/')) return null;
  if (isTopLevelLocationKey(key)) return null;
  return SECTION_BY_CATEGORY[entry.category] || null;
}

/**
 * Canonical route path for an entry, given its data key.
 *
 * Handles one more duplicate class: 12 states exist as BOTH a bare
 * `state`-category entry (/state/gujarat) and a `cctv-cameras-gujarat`
 * location entry (/cctv-cameras-gujarat), on the same search intent. The
 * location URL wins, because:
 *   - the other 13 states already use /cctv-cameras-<state> as their only URL,
 *     so it is the consistent pattern;
 *   - /cctv-cameras-* pages are internally linked from the related-links block
 *     on every landing page, while /state/* pages have no hub and receive zero
 *     internal links.
 * This only changes the canonical each page declares and which URL the sitemap
 * lists. Both pages keep rendering exactly as before — no redirect, no 404.
 */
export function canonicalPathForKey(key) {
  const entry = allSeoData[key];
  if (!entry) return null;
  if (entry.category === 'state' && allSeoData[`cctv-cameras-${key}`]) {
    return `/cctv-cameras-${key}`;
  }
  const section = sectionForKey(key);
  return section ? `/${section}/${key}` : `/${key}`;
}

/** All link entries for a category, skipping leading-slash keys. */
function linksForCategory(category) {
  return Object.entries(allSeoData)
    .filter(
      ([k, v]) =>
        v &&
        v.category === category &&
        !k.startsWith('/') &&
        // Excluded so the section routes never prerender a URL like
        // /state/cctv-cameras-assam, which duplicates /cctv-cameras-assam.
        !isTopLevelLocationKey(k),
    )
    .map(([k, v]) => ({
      slug: k,
      title: (v.heroTitle || v.title) || k,
      // Added 2026-09-19 alongside the section hub pages (app/industry/page.js
      // etc.) — those render a real card grid, not just a hidden link list, so
      // callers need a description to show under each title. `title`/`slug`
      // stay first for existing callers that only destructure those two.
      description: v.metaDescription || v.heroDescription || '',
    }));
}

// Server-only: every CCTV city / industry landing-page link, for building a
// crawlable internal-link index (fixes the orphan-page crawlability issue).
// Uses the data KEY as the slug — keys have no leading slash, whereas some
// `slug` fields do — and each key round-trips through the /[slug] catch-all.
export function getCctvLocationLinks() {
  return Object.entries(allSeoData)
    .filter(
      ([k]) => k.startsWith('cctv-cameras-') || k.startsWith('ai-cctv-cameras-'),
    )
    .map(([k, v]) => ({ slug: k, title: (v && (v.heroTitle || v.title)) || k }));
}

// SEO fix (2026-09-30, SEO-012): getCctvLocationLinks() above returns every
// city page (74+) with no bound and no self-exclusion -- app/[slug]/page.js
// was spreading the ENTIRE list into every location page's relatedLinks,
// including the page linking to itself. Deep-dived this before touching it:
// the sibling /compare, /industry and /state routes already self-exclude and
// stay small (~9-26 links); this is the one route dumping the full city
// inventory, unbounded, on every page.
//
// Deliberately NOT gutting this to a hand-picked "same state" list -- the
// data files don't carry a real state field (Gujarat/Maharashtra live in
// their own files, but most cities don't), and guessing one per city risks
// shipping wrong geography. Instead: exclude the current page, strip the
// brand-suffix noise from the anchor text (was raw title-tag text, e.g.
// "...| ArcisAI Dealer & Installation"), and cap the count per page while
// deterministically rotating which slice of the full list each page gets
// (seeded by the page's own key) -- so link equity/discovery still reaches
// every city across the site in aggregate, just not 74+ on one page.
// getOrphanCrossLinks() is untouched -- that's the separate, deliberate fix
// that gives 46 previously-orphaned pages real inbound links and must keep
// returning its full set regardless of this cap.
function hashKey(key) {
  let h = 0;
  for (let i = 0; i < key.length; i += 1) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return h;
}

// Short, human anchor text derived from the slug itself ("CCTV Cameras in
// Gandhinagar") rather than the page's own heroTitle/title fields -- those
// are long marketing copy meant for the page itself (e.g. Gandhinagar's is
// "AI CCTV for Gandhinagar -- India's Most Planned Capital Needs India's
// Most Certified Surveillance"), not a link label, and using them as one
// was exactly the "anchors copied straight from title tags" complaint.
function cityAnchorText(slug) {
  const cityPart = slug.replace(/^(ai-)?cctv-cameras-/, '');
  return `CCTV Cameras in ${humanizeSlug(cityPart)}`;
}

export function getCuratedLocationLinks(excludeKey, limit = 12) {
  const all = getCctvLocationLinks()
    .filter((l) => l.slug !== excludeKey)
    .map((l) => ({ ...l, title: cityAnchorText(l.slug) }));
  if (all.length <= limit) return all;
  const start = hashKey(excludeKey || '') % all.length;
  const rotated = [...all.slice(start), ...all.slice(0, start)];
  return rotated.slice(0, limit);
}

// SEO fix (2026-09-30, SEO-001): these 10 /resources/* entries share one
// identical boilerplate body — the same 5-bullet "Key Takeaways" list and the
// same 2 generic FAQs, word-for-word, with no real guide content — while
// their own meta descriptions promise specifics (a certified-brands list,
// city-by-city pricing, legal citations) that don't exist on the page. That
// mismatch between promise and content is exactly what a thin-content /
// doorway-page classifier flags, and 10 near-identical bodies compound it
// into a duplicate-content cluster besides.
//
// Noindexed here (not deleted, not 410'd) so the URLs and their data stay
// intact for whoever rewrites them with real, sourced content — remove a key
// from this list the same day its page gets real content, so it can be
// resubmitted for indexing.
export const THIN_CONTENT_RESOURCE_SLUGS = new Set([
  'cctv-buyers-guide-india',
  'how-to-choose-cctv-camera',
  'stqc-certification-guide',
  'cctv-installation-cost-india',
  'ai-surveillance-roi-calculator',
  'cctv-camera-comparison-chart',
  'video-surveillance-laws-india',
  'cctv-maintenance-guide',
  'cloud-vs-onpremise-surveillance',
  'smart-city-surveillance-guide',
]);

// Server-only: every /resources/<slug> landing-page link, for building a
// crawlable internal-link index. The /resources/* pages are a fully orphaned
// cluster (no site link points into them), so these links create the crawl
// entry point. Uses the bare data KEY as the slug (skips any leading-slash
// keys, which don't round-trip through the /resources/[pageSlug] route).
// Excludes THIN_CONTENT_RESOURCE_SLUGS — noindexed pages shouldn't also be
// the thing driving crawl budget into the rest of the cluster.
export function getResourceLinks() {
  return linksForCategory('resources').filter((l) => !THIN_CONTENT_RESOURCE_SLUGS.has(l.slug));
}

// Server-only: every /compare/<slug> landing-page link, for building a
// crawlable internal-link index. The /compare/* pages are a fully orphaned
// cluster (only a redirect stub points at one of them), so these links create
// the crawl entry point. Uses the bare data KEY as the slug (skips any
// leading-slash keys, which don't round-trip through the compare route).
// Server-only: every /products/<model> model page (generateStaticParams).
export function getProductModelLinks() {
  return linksForCategory('products');
}

export function getCompareLinks() {
  return linksForCategory('compare');
}

// Server-only: every /industry/<slug> and /state/<slug> landing-page link.
// Both routes previously had no generateStaticParams, so every one of these
// pages was rendered on demand and none of them appeared in any link index.
export function getIndustryLinks() {
  return linksForCategory('industry');
}

export function getStateLinks() {
  // ARC-018 (2026-11-14): most /state/<x> pages canonicalise to
  // /cctv-cameras-<x>; link to the canonical URL directly.
  return linksForCategory('state').map((l) => ({ ...l, href: canonicalPathForKey(l.slug) || `/state/${l.slug}` }));
}

// Server-only: the WiFi CCTV cluster's own cross-link set (hub + city pages +
// the buying guide), used in place of getCctvLocationLinks() on WiFi pages so
// this small, deliberately-scoped cluster links to itself first rather than
// only to the unrelated city/industry index. Added alongside the buying guide
// (ArcisAI Accelerated WiFi CCTV SEO & GEO Sprint, Day 6 — internal linking).
const WIFI_CLUSTER_KEYS = [
  'wifi-cctv-camera',
  'wifi-cctv-camera-dome',
  'wifi-cctv-camera-bullet',
  'wifi-cctv-camera-ptz',
  'wifi-cctv-camera-ahmedabad',
  'wifi-cctv-camera-mumbai',
  'wifi-cctv-camera-pune',
  'wifi-cctv-camera-surat',
];

export function getWifiLinks() {
  const clusterLinks = WIFI_CLUSTER_KEYS
    .filter((k) => allSeoData[k])
    .map((k) => ({
      slug: k,
      title: allSeoData[k].heroTitle || allSeoData[k].title || k,
    }));
  ['ad-90aiwfbdp', 'ad-90aiwfbdp-ptz']
    .filter((k) => allSeoData[k])
    .forEach((k) => {
      clusterLinks.push({
        slug: `products/${k}`,
        title: allSeoData[k].heroTitle || allSeoData[k].title || k,
      });
    });
  const guide = allSeoData['wifi-cctv-camera-buying-guide'];
  if (guide) {
    clusterLinks.push({
      slug: 'resources/wifi-cctv-camera-buying-guide',
      title: guide.heroTitle || guide.title,
    });
  }
  return clusterLinks;
}

/** True if `key` belongs to the WiFi cluster (hub or city page). */
export function isWifiClusterKey(key) {
  return WIFI_CLUSTER_KEYS.includes(key);
}

// Slugs that must never be handed to the /[slug] catch-all's
// generateStaticParams: Next.js gives these static routes priority, so
// prerendering the same path from the catch-all is a build-time conflict.
const RESERVED_TOP_LEVEL_SLUGS = new Set([
  'about-us', 'admin', 'api', 'arcis-bridge-device', 'arcis-nvr', 'arcisgpt',
  'arcisai-vs-godrej', 'become-a-distributor', 'blog', 'blog-thank-you',
  'BIS-ER-certification', 'cctv-compliance-2026', 'certifications', 'cloud-vms',
  'compare', 'contact-us', 'documents', 'eco-series', 'event', 'events', 'faq',
  'firmware', 'global-oem-partnership', 'glossary',
  'india-cctv-market-report-2026', 'industry', 'news', 'partners', 'press',
  'privacy-policy', 'resources', 's-series', 'solution', 'state', 'support',
  'terms-of-service', 'thank-you', 'tools', 'why-choose-arcisai',
]);

/**
 * Server-only: every slug the /[slug] catch-all should PRERENDER.
 *
 * Previously only `cctv-cameras-*` keys were prerendered, so ~150 landing
 * pages — including /ai-cctv-banking-atm-security — were rendered on demand
 * inside a serverless function on first request. That on-demand path is the
 * one that can 500 in production while dev/build/start all return 200 locally:
 * the catch-all imports all 13 SEO data modules, so every cold on-demand
 * render loads the whole ~270-page dataset in the function. Prerendering them
 * removes that request-time path entirely and gives crawlers static HTML.
 *
 * Each key is round-trip verified through resolveSeoKey() with the same
 * lookup rules the route uses, so a key that would not resolve is skipped
 * rather than baked into a build-breaking param.
 */
export function getTopLevelSeoSlugs() {
  return Object.entries(allSeoData)
    .filter(([k, v]) => {
      if (!v || k.startsWith('/')) return false;
      // Sectioned entries 301 from the bare slug — never prerender a redirect.
      if (sectionForKey(k)) return false;
      if (RESERVED_TOP_LEVEL_SLUGS.has(k)) return false;
      // Round-trip check against the route's own slug → params mapping.
      let params;
      if (k.startsWith('cctv-cameras-')) params = { city: k.replace('cctv-cameras-', '') };
      else if (k.startsWith('ai-cctv-')) params = { slug: k.replace('ai-cctv-', '') };
      else params = { seriesId: k };
      return resolveSeoKey(params) === k;
    })
    .map(([k]) => k);
}

// Server-only: every SEO landing page, paired with its single canonical route
// path. Used to generate the sitemap so no landing page is missing from it and
// no duplicate (non-canonical) URL is submitted.
export function getAllSeoPageEntries() {
  return Object.entries(allSeoData)
    .filter(([k]) => !k.startsWith('/'))
    // ARC-002: keep unreviewed compliance pages out of the sitemap.
    .filter(([k]) => !isPendingClaimReview(k))
    .map(([k, v]) => ({
      key: k,
      path: canonicalPathForKey(k),
      category: (v && v.category) || null,
    }));
}

// Server-only: orphan-page fix (SEO audit, Day 5 — internal linking). These
// 46 keys are real, published, sitemap-listed pages that no other page on the
// site links to — no hub page, no relatedLinks block, nothing but sitemap
// discovery. They round-trip through the same /[slug] catch-all as the city
// cluster but don't match getCctvLocationLinks()'s `cctv-cameras-`/
// `ai-cctv-cameras-` prefix filter and have no dedicated category (mostly
// `geo`, `product`, or no category at all — compliance/certification pages,
// "AI CCTV for <vertical>" geo-intent pages, ArcisGPT/ABD feature pages, and
// a few /compare-style pages that were never added to getCompareLinks()).
// Listed explicitly (not derived from a category filter) so this only ever
// contains pages actually checked and confirmed real — adding a new orphan
// later means adding it here on purpose, not silently by category match.
const ORPHAN_CROSS_LINK_KEYS = [
  'ai-cctv-for-schools-india',
  'ai-cctv-for-hospitals-india',
  'ai-cctv-for-factories-india',
  'ai-cctv-for-warehouses-india',
  'ai-cctv-for-retail-stores-india',
  'ai-cctv-for-hotels-india',
  'ai-cctv-for-apartments-india',
  'ai-cctv-for-highways-india',
  'ai-cctv-for-railway-stations-india',
  'ai-cctv-for-temples-india',
  'ai-cctv-for-smart-cities-india',
  'ai-cctv-for-government-offices-india',
  'best-stqc-certified-cctv-india',
  'bis-certified-cctv-cameras-india',
  'ndaa-compliant-ai-security-cameras',
  'saudi-arabia-pdpl-compliant-cctv-cameras',
  'uae-data-protection-compliant-security-cameras',
  'gdpr-compliant-cctv-camera-systems',
  'eu-ai-act-compliant-ai-cameras',
  'non-chinese-security-camera-alternatives',
  'gcc-government-approved-security-cameras',
  'taa-compliant-security-cameras',
  'india-bis-certified-cctv-cameras',
  'critical-infrastructure-security-cameras',
  'why-choose-non-chinese-soc-cctv',
  'why-made-in-india-cctv',
  'ai-vs-traditional-cctv',
  'cctv-stqc-certification-guide',
  'privacy-compliant-cctv-india',
  'stqc-certified-ai-cctv-camera-india',
  'arcisgpt-genai-surveillance-platform',
  'arcisai-bridge-device-abd-upgrade-cctv',
  'arcisai-vs-hikvision-alternative-india',
  'arcisai-vs-cp-plus-comparison',
  'make-in-india-ai-cctv-manufacturer',
  'ai-cctv-smart-city-iccc-india',
  'ai-cctv-hospital-healthcare-surveillance',
  'ai-cctv-banking-atm-security',
  'ai-cctv-factory-manufacturing-ppe',
  'natural-language-video-search-surveillance',
  'replace-chinese-cctv-india-alternative',
  'ai-surveillance-oil-gas-critical-infrastructure',
  'best-ai-cctv-camera-india',
  'ai-surveillance-retail-footfall-analytics',
  '4g-cctv-camera',
  // Enterprise/Project hub (added 2026-12-14): join the orphan cluster so the
  // ~150 city pages and the vertical pages give this new hub real inbound
  // links, and the hub links back to its vertical children.
  'enterprise-cctv-solutions-india',
  // WiFi hub (added 2026-12-23): the hub had in-body links only from the small
  // WiFi cluster + the nav. Joining the orphan cluster gives it real in-content
  // inbound links from the ~150 city pages too. It is also a WIFI_CLUSTER key,
  // and isWifiClusterKey() is checked first in app/[slug]/page.js, so the hub's
  // OWN related block still uses getWifiLinks() — only other pages gain a link to it.
  'wifi-cctv-camera',
];

export function getOrphanCrossLinks(excludeKey) {
  return ORPHAN_CROSS_LINK_KEYS.filter((k) => allSeoData[k] && k !== excludeKey).map((k) => ({
    slug: k,
    title: allSeoData[k].heroTitle || allSeoData[k].title || k,
  }));
}

export function isOrphanClusterKey(key) {
  return ORPHAN_CROSS_LINK_KEYS.includes(key);
}
