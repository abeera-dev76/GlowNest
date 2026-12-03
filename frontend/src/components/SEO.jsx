import { useEffect } from 'react';

const SITE_NAME = 'GlowNest';
const DEFAULT_TITLE = 'GlowNest — Your Daily Dose of Beauty & Inspiration';
const DEFAULT_DESCRIPTION =
  'GlowNest is a modern lifestyle and beauty editorial featuring skincare rituals, haircare guides, makeup artistry, effortless fashion, and mindful self-care.';

function upsertMeta(selector, attrName, attrValue, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (link) link.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Updates document title, meta description, canonical URL, robots, Open Graph tags, and JSON-LD.
 */
export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  image,
  type = 'website',
  url,
  noIndex = false,
  structuredData,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;

  useEffect(() => {
    document.title = fullTitle;

    const resolvedUrl =
      url ||
      (typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : '');

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);

    if (resolvedUrl && !noIndex) {
      upsertMeta('meta[property="og:url"]', 'property', 'og:url', resolvedUrl);
      upsertCanonical(resolvedUrl);
    } else {
      upsertCanonical('');
    }

    if (image) {
      upsertMeta('meta[property="og:image"]', 'property', 'og:image', image);
    }

    const scriptId = 'glownest-jsonld';
    const existingScript = document.getElementById(scriptId);

    if (structuredData) {
      const script = existingScript || document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      const ld = document.getElementById(scriptId);
      if (ld && structuredData) {
        ld.remove();
      }
    };
  }, [fullTitle, description, image, type, url, noIndex, structuredData]);

  return null;
}
