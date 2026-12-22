import { notFound } from 'next/navigation';
import Products from '@/src/views/Product/Products';
import { humanizeSlug } from '@/src/data/buildSeoPageSchemas';
import { buildHreflang } from '@/src/data/hreflang';

// Prerendered so the HTML is edge-cacheable instead of rendered per request.
// Keys mirror src/views/Product/Data/Content.js, which the view resolves by
// stripping dashes from the URL segment.
export const revalidate = 86400;

// SEO audit fix (2026-09-28): any other segment used to render a 200 with a
// humanized <title> built from the slug ("This Camera Does Not Exist |
// S-Series AI Camera") over Products.js's client-side <NotFound /> placeholder
// — a soft 404, the same failure already fixed on /solution/[solutionId].
// This set is the single source of truth for "does this id have real content":
// it is exactly the three S-Series keys in Data/Content.js that
// getProductSEO() maps (aibulletcctvcamera / aiptzcctvcamera /
// aidomecctvcamera), and exactly the three URLs in app/sitemap.js.
//
// Deliberately series-specific rather than "any key in Product": the three
// ECO-Series keys resolve through the same `Product` object, so
// /s-series/bullet-cctv-camera used to render the full ECO-Series page under
// an s-series canonical — duplicate content at the wrong URL. Those now 404
// as well.
const S_SERIES_PRODUCT_IDS = new Set([
  'ai-bullet-cctv-camera',
  'ai-ptz-cctv-camera',
  'ai-dome-cctv-camera',
]);

// Per-product, intent-matched SEO metadata (SEO pass 2026-12-12). Replaces the
// old generic "{name} | S-Series AI Camera / request a recommendation" template
// that targeted no buyer keyword. Every claim here (2K, Edge AI analytics,
// 350° / 10× auto-tracking, 8 on-device detections, indoor/outdoor use) is taken
// from the product's own already-published copy in Product/Data/Content.js —
// nothing new is claimed, and specific STQC/BIS-ER cert wording is left out of
// the metadata (compliance-owner sign-off rule). `title` is bare; the root
// layout appends " | ArcisAI". Unlisted ids fall back to the humanizeSlug template.
const S_SERIES_PRODUCT_META = {
  'ai-bullet-cctv-camera': {
    title: 'AI Bullet CCTV Camera — 2K Edge AI Outdoor Security',
    description:
      'ArcisAI S-Series AI bullet camera for outdoor security at homes, shops and businesses — 2K HD clarity, on-camera Edge AI analytics, event-based alerts and plug-and-play setup. Made-in-India AI CCTV.',
  },
  'ai-ptz-cctv-camera': {
    title: 'AI PTZ CCTV Camera — 350° Auto-Tracking, 10× Zoom',
    description:
      'ArcisAI S-Series AI PTZ camera with 350° coverage, 10× digital zoom and auto-tracking for perimeters, parking and large campuses — Edge AI analytics, color night vision and two-way audio. Made-in-India AI CCTV.',
  },
  'ai-dome-cctv-camera': {
    title: 'AI Dome CCTV Camera — 2K Indoor Edge AI Security',
    description:
      'ArcisAI S-Series AI dome camera for discreet indoor security in lobbies, offices and stores — 2K video, on-device Edge AI detections, silent IR night vision and a low-profile design. Made-in-India AI CCTV.',
  },
};

export function generateStaticParams() {
  return Array.from(S_SERIES_PRODUCT_IDS).map((productId) => ({ productId }));
}

export async function generateMetadata(props) {
  const params = await props.params;
  const { productId } = params;

  if (!S_SERIES_PRODUCT_IDS.has(productId)) {
    return { title: 'Page Not Found', robots: { index: false, follow: false } };
  }

  // humanizeSlug keeps AI/CCTV/PTZ etc. upper-cased instead of naive
  // title-case turning them into "Ai" / "Cctv" / "Ptz".
  const name = humanizeSlug(productId);

  // Intent-matched metadata where we have it; safe template fallback otherwise.
  const meta = S_SERIES_PRODUCT_META[productId] ?? {
    title: `${name} | S-Series AI Camera`,
    description: `Explore the ArcisAI ${name} from the S-Series range. See available models, connectivity options and supported analytics, then request a recommendation.`,
  };

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `https://arcisai.io/s-series/${productId}`, languages: buildHreflang(`https://arcisai.io/s-series/${productId}`) },
    openGraph: {
      title: `${meta.title} | ArcisAI`,
      description: meta.description,
      url: `https://arcisai.io/s-series/${productId}`,
      images: [{ url: '/og/s-series.jpg', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${meta.title} | ArcisAI`,
      description: meta.description,
      images: ['/og/s-series.jpg'],
    },
  };
}

export default async function SSeriesProductPage(props) {
  const params = await props.params;
  // Real 404 instead of a 200 wrapped around Products.js's <NotFound /> —
  // see the soft-404 note above. The view does the equivalent lookup itself
  // and would render that placeholder anyway; this just makes the HTTP status
  // honest before it gets that far.
  if (!S_SERIES_PRODUCT_IDS.has(params.productId)) {
    notFound();
  }
  return <Products productId={params.productId} seriesPrefix="s-series" />;
}
