import Article from '../models/Article.js';
import Category from '../models/Category.js';

const STATIC_ROUTES = [
  '/',
  '/blog',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/disclaimer',
  '/sitemap',
];

const DEFAULT_CATEGORY_SLUGS = [
  'beauty-skincare',
  'haircare',
  'makeup',
  'fashion',
  'self-care',
  'lifestyle-wellness',
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function getDynamicSitemap(req, res, next) {
  try {
    const baseUrl = (
      process.env.SITE_URL ||
      process.env.CLIENT_URL ||
      `${req.protocol}://${req.get('host')}`
    ).replace(/\/+$/, '');

    const [categories, articles] = await Promise.all([
      Category.find({}, { slug: 1, updatedAt: 1 }).lean(),
      Article.find({ status: 'published' }, { slug: 1, updatedAt: 1, publishedAt: 1 })
        .sort({ publishedAt: -1 })
        .lean(),
    ]);

    const categorySlugs = new Set(DEFAULT_CATEGORY_SLUGS);
    for (const c of categories) {
      categorySlugs.add(c.slug);
    }

    const urls = [];

    for (const route of STATIC_ROUTES) {
      urls.push({ loc: `${baseUrl}${route}`, lastmod: null });
    }

    for (const slug of categorySlugs) {
      urls.push({ loc: `${baseUrl}/category/${slug}`, lastmod: null });
    }

    for (const a of articles) {
      const mod = a.updatedAt || a.publishedAt;
      urls.push({
        loc: `${baseUrl}/blog/${a.slug}`,
        lastmod: mod ? new Date(mod).toISOString().split('T')[0] : null,
      });
    }

    const xmlItems = urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${
            u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''
          }\n  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>\n`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send(xml);
  } catch (err) {
    return next(err);
  }
}
