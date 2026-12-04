import Article from '../models/Article.js';
import Category from '../models/Category.js';

export async function getPublicCategories(req, res, next) {
  try {
    const categories = await Category.find({ isActive: { $ne: false } }).sort({ name: 1 });
    return res.status(200).json({ categories });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminCategories(req, res, next) {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ name: 1 }),
      Article.aggregate([
        {
          $group: {
            _id: '$category',
            totalArticles: { $sum: 1 },
            publishedArticles: {
              $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] },
            },
          },
        },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c]));

    const enriched = categories.map((cat) => {
      const obj = cat.toObject();
      const stats = countMap.get(obj.slug) || { totalArticles: 0, publishedArticles: 0 };
      return {
        id: obj._id.toString(),
        name: obj.name,
        slug: obj.slug,
        description: obj.description,
        image: obj.image,
        isActive: obj.isActive !== false,
        totalArticles: stats.totalArticles,
        publishedArticles: stats.publishedArticles,
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
      };
    });

    return res.status(200).json({ categories: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, slug, description = '', image = '', isActive = true } = req.body;
    const normalizedSlug = slug.toLowerCase().trim();

    const existing = await Category.findOne({
      $or: [{ slug: normalizedSlug }, { name: name.trim() }],
    });
    if (existing) {
      return res.status(409).json({ error: 'A category with this name or slug already exists.' });
    }

    const created = await Category.create({
      name: name.trim(),
      slug: normalizedSlug,
      description: description.trim(),
      image: image.trim(),
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      category: {
        id: created._id.toString(),
        name: created.name,
        slug: created.slug,
        description: created.description,
        image: created.image,
        isActive: created.isActive,
        totalArticles: 0,
        publishedArticles: 0,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const oldSlug = category.slug;
    const { name, slug, description, image, isActive } = req.body;

    if (name !== undefined) category.name = name.trim();
    if (slug !== undefined) category.slug = slug.toLowerCase().trim();
    if (description !== undefined) category.description = description.trim();
    if (image !== undefined) category.image = image.trim();
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();

    if (slug !== undefined && category.slug !== oldSlug) {
      await Article.updateMany({ category: oldSlug }, { $set: { category: category.slug } });
    }

    return res.status(200).json({
      category: {
        id: category._id.toString(),
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        isActive: category.isActive,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const assignedCount = await Article.countDocuments({ category: category.slug });
    if (assignedCount > 0) {
      return res.status(409).json({
        error: `Cannot delete "${category.name}" while ${assignedCount} article(s) are assigned to it. Reassign those articles first.`,
      });
    }

    await category.deleteOne();
    return res.status(200).json({ message: 'Category deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}
