import Article from '../models/Article.js';
import Category from '../models/Category.js';

const DEFAULT_CATEGORY_NAMES = {
  'beauty-skincare': 'Beauty & Skincare',
  haircare: 'Haircare',
  makeup: 'Makeup & Cosmetics',
  fashion: 'Fashion & Style',
  'self-care': 'Self Care',
  'lifestyle-wellness': 'Lifestyle & Wellness',
};

async function getCategoryNameMap() {
  const dbCategories = await Category.find({}, { slug: 1, name: 1 }).lean();
  const map = { ...DEFAULT_CATEGORY_NAMES };
  for (const c of dbCategories) {
    map[c.slug] = c.name;
  }
  return map;
}

function formatPublicArticle(doc, categoryMap = DEFAULT_CATEGORY_NAMES) {
  const obj = doc.toObject ? doc.toObject() : doc;
  const wordCount = (obj.content || [])
    .map((b) => b.text || '')
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

  return {
    id: obj._id.toString(),
    title: obj.title,
    slug: obj.slug,
    excerpt: obj.excerpt,
    content: obj.content,
    image: obj.featuredImage?.url || '',
    imageAlt: obj.featuredImage?.alt || obj.title,
    category: obj.category,
    categoryName: categoryMap[obj.category] || obj.category,
    tags: obj.tags || [],
    author: obj.authorId
      ? {
          name: obj.authorId.name,
          role: obj.authorId.role,
        }
      : null,
    status: obj.status,
    publishedAt: obj.publishedAt,
    seoTitle: obj.seoTitle || obj.title,
    seoDescription: obj.seoDescription || obj.excerpt,
    readingMinutes,
    readingTime: `${readingMinutes} min read`,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export async function getPublishedArticles(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const filter = { status: 'published' };

    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }

    if (req.query.q && req.query.q.trim()) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { tags: regex },
      ];
    }

    let sortOption = { publishedAt: -1, createdAt: -1 };
    if (req.query.sort === 'oldest') {
      sortOption = { publishedAt: 1, createdAt: 1 };
    } else if (req.query.sort === 'title') {
      sortOption = { title: 1 };
    }

    const [articles, total, categoryMap] = await Promise.all([
      Article.find(filter)
        .populate('authorId', 'name role')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Article.countDocuments(filter),
      getCategoryNameMap(),
    ]);

    return res.status(200).json({
      articles: articles.map((a) => formatPublicArticle(a, categoryMap)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublishedArticleBySlug(req, res, next) {
  try {
    const [article, categoryMap] = await Promise.all([
      Article.findOne({
        slug: req.params.slug.toLowerCase(),
        status: 'published',
      }).populate('authorId', 'name role'),
      getCategoryNameMap(),
    ]);

    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    return res.status(200).json({ article: formatPublicArticle(article, categoryMap) });
  } catch (err) {
    return next(err);
  }
}

export async function getAllAdminArticles(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && ['draft', 'review', 'published'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category.toLowerCase();
    }
    if (req.query.q && req.query.q.trim()) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ title: regex }, { excerpt: regex }, { slug: regex }, { tags: regex }];
    }

    const [articles, total, categoryMap] = await Promise.all([
      Article.find(filter)
        .populate('authorId', 'name role')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Article.countDocuments(filter),
      getCategoryNameMap(),
    ]);

    return res.status(200).json({
      articles: articles.map((a) => formatPublicArticle(a, categoryMap)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createArticle(req, res, next) {
  try {
    const {
      title,
      slug,
      excerpt,
      content,
      featuredImage,
      category,
      tags,
      status = 'draft',
      seoTitle,
      seoDescription,
    } = req.body;

    const normalizedStatus = ['draft', 'review', 'published'].includes(status)
      ? status
      : 'draft';

    const article = await Article.create({
      title,
      slug: slug.toLowerCase(),
      excerpt,
      content,
      featuredImage,
      category,
      tags: Array.isArray(tags) ? tags : [],
      authorId: req.admin.id,
      status: normalizedStatus,
      publishedAt: normalizedStatus === 'published' ? new Date() : null,
      seoTitle: seoTitle || '',
      seoDescription: seoDescription || '',
    });

    const categoryMap = await getCategoryNameMap();
    await article.populate('authorId', 'name role');
    return res.status(201).json({ article: formatPublicArticle(article, categoryMap) });
  } catch (err) {
    return next(err);
  }
}

export async function updateArticle(req, res, next) {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    const allowedFields = [
      'title',
      'slug',
      'excerpt',
      'content',
      'featuredImage',
      'category',
      'tags',
      'seoTitle',
      'seoDescription',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        article[field] =
          field === 'slug' ? req.body[field].toLowerCase() : req.body[field];
      }
    }

    if (req.body.status && ['draft', 'review', 'published'].includes(req.body.status)) {
      if (req.body.status === 'published' && article.status !== 'published') {
        article.publishedAt = new Date();
      } else if (req.body.status !== 'published') {
        article.publishedAt = null;
      }
      article.status = req.body.status;
    }

    const categoryMap = await getCategoryNameMap();
    await article.save();
    await article.populate('authorId', 'name role');
    return res.status(200).json({ article: formatPublicArticle(article, categoryMap) });
  } catch (err) {
    return next(err);
  }
}

export async function updateArticleStatus(req, res, next) {
  try {
    const { status } = req.body;
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({ error: 'Article not found.' });
    }

    if (status === 'published' && article.status !== 'published') {
      article.publishedAt = new Date();
    } else if (status !== 'published') {
      article.publishedAt = null;
    }
    article.status = status;

    const categoryMap = await getCategoryNameMap();
    await article.save();
    await article.populate('authorId', 'name role');
    return res.status(200).json({ article: formatPublicArticle(article, categoryMap) });
  } catch (err) {
    return next(err);
  }
}

export async function deleteArticle(req, res, next) {
  try {
    const deleted = await Article.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Article not found.' });
    }
    return res.status(200).json({ message: 'Article deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}
