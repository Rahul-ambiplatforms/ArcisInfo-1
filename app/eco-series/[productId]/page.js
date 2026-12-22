import { notFound } from 'next/navigation';
import Products from '@/src/views/Product/Products';
import { humanizeSlug } from '@/src/data/buildSeoPageSchemas';
import { buildHreflang } from '@/src/data/hreflang';

// Prerendered so the HTML is edge-cacheable instead of rendered per request.
// Keys mirror src/views/Product/Data/Content.js, which the view resolves by
// stripping dashes from the URL segment.
export const revalidate = 86400;

// SEO audit fix (2026-09-28) — same soft-404 as the S-Series route; see the
// note in app/s-series/[productId]/page.js. This set is exactly the three
// ECO-Series keys getProductSEO() maps (bulletcctvcamera / ptzcctvcamera /
// domecctvcamera) and exactly the three URLs in app/sitemap.js, so
// /eco-series/ai-bullet-cctv-camera no longer serves the S-Series page under
// an eco-series canonical.
//
// NOTE: /eco-series/ai-baby-bullet-camera appears in Footer.js but only inside
// a commented-out JSX block, so nothing on the site links to it. It has no
// entry in Data/Content.js and never has — it soft-404'd before this change
// and is a genuine 404 after it, which is the honest answer for a product page
// that does not exist.
const ECO_SERIES_PRODUCT_IDS = new Set([
  'bullet-cctv-camera',
  'ptz-cctv-camera',
  'dome-cctv-camera',
]);

// Per-product, intent-matched SEO metadata (SEO pass 2026-12-12). Replaces the
// old generic "{name} | ECO-Series AI Camera / request a quote" template that
// targeted no buyer keyword. Keywords here (outdoor/indoor use, 360° PTZ,
// Full/Mini/Baby PTZ, IP66, night vision, PoE/IP/WiFi/4G) are all taken from
// the product's own already-published copy in Product/Data/Content.js — nothing
// new is claimed. Specific BIS-ER/STQC wording is deliberately NOT added here
// (compliance-owner sign-off rule). `title` is bare; the root layout appends
// " | ArcisAI". Any id without an entry falls back to the humanizeSlug template.
const ECO_SERIES_PRODUCT_META = {
  'bullet-cctv-camera': {
    title: 'Eco-Series IP Bullet CCTV Camera for Outdoor Security',
    description:
      'ArcisAI Eco-Series IP bullet camera for long-range outdoor surveillance — IP66 weatherproof build, infrared night vision and flexible PoE / IP / WiFi / 4G connectivity. Made-in-India AI CCTV for businesses, factories and outdoor areas.',
  },
  'dome-cctv-camera': {
    title: 'Eco-Series IP Dome CCTV Camera for Indoor Security',
    description:
      'ArcisAI Eco-Series IP dome camera for indoor and entrance monitoring — compact, discreet design with infrared night vision and PoE / IP / WiFi / 4G connectivity. Made-in-India AI CCTV for offices, shops and apartments.',
  },
  'ptz-cctv-camera': {
    title: 'Eco-Series PTZ CCTV Camera — Full, Mini & Baby PTZ',
    description:
      'ArcisAI Eco-Series PTZ camera with 360° pan-tilt-zoom and long-range coverage — Full, Mini and Baby PTZ options with IP66 build, infrared night vision and PoE / IP / WiFi / 4G connectivity. Made-in-India AI CCTV.',
  },
};

export function generateStaticParams() {
  return Array.from(ECO_SERIES_PRODUCT_IDS).map((productId) => ({ productId }));
}

export async function generateMetadata(props) {
  const params = await props.params;
  const { productId } = params;

  if (!ECO_SERIES_PRODUCT_IDS.has(productId)) {
    return { title: 'Page Not Found', robots: { index: false, follow: false } };
  }

  // humanizeSlug keeps CCTV/PTZ etc. upper-cased instead of naive title-case
  // turning them into "Cctv" / "Ptz".
  const name = humanizeSlug(productId);

  // Intent-matched metadata where we have it; safe template fallback otherwise.
  const meta = ECO_SERIES_PRODUCT_META[productId] ?? {
    title: `${name} | ECO-Series AI Camera`,
    description: `Explore the ArcisAI ${name} from the ECO-Series range. See available models and connectivity options, then request a quote or recommendation.`,
  };

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `https://arcisai.io/eco-series/${productId}`, languages: buildHreflang(`https://arcisai.io/eco-series/${productId}`) },
    openGraph: {
      title: `${meta.title} | ArcisAI`,
      description: meta.description,
      url: `https://arcisai.io/eco-series/${productId}`,
      images: [{ url: '/og/eco-series.jpg', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${meta.title} | ArcisAI`,
      description: meta.description,
      images: ['/og/eco-series.jpg'],
    },
  };
}

export default async function EcoSeriesProductPage(props) {
  const params = await props.params;
  // Real 404 instead of a 200 wrapped around Products.js's <NotFound /> —
  // see the soft-404 note above.
  if (!ECO_SERIES_PRODUCT_IDS.has(params.productId)) {
    notFound();
  }
  return <Products productId={params.productId} seriesPrefix="eco-series" />;
}
