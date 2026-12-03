import Article from '../models/Article.js';
import Category from '../models/Category.js';
import ContactMessage from '../models/ContactMessage.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';

export async function getAdminStats(req, res, next) {
  try {
    const [
      publishedArticles,
      draftArticles,
      reviewArticles,
      totalArticles,
      totalContacts,
      unreadContacts,
      activeSubscribers,
      totalSubscribers,
      totalCategories,
      recentArticles,
      recentContacts,
    ] = await Promise.all([
      Article.countDocuments({ status: 'published' }),
      Article.countDocuments({ status: 'draft' }),
      Article.countDocuments({ status: 'review' }),
      Article.countDocuments({}),
      ContactMessage.countDocuments({}),
      ContactMessage.countDocuments({ status: 'new' }),
      NewsletterSubscriber.countDocuments({ status: 'active' }),
      NewsletterSubscriber.countDocuments({}),
      Category.countDocuments({}),
      Article.find({}, { title: 1, status: 1, updatedAt: 1 }).sort({ updatedAt: -1 }).limit(3),
      ContactMessage.find({}, { name: 1, subject: 1, status: 1, createdAt: 1 })
        .sort({ createdAt: -1 })
        .limit(3),
    ]);

    return res.status(200).json({
      stats: {
        publishedArticles,
        draftArticles,
        reviewArticles,
        totalArticles,
        totalContacts,
        unreadContacts,
        activeSubscribers,
        totalSubscribers,
        totalCategories,
      },
      recentActivity: {
        articles: recentArticles.map((a) => ({
          id: a._id.toString(),
          title: a.title,
          status: a.status,
          updatedAt: a.updatedAt,
        })),
        contacts: recentContacts.map((c) => ({
          id: c._id.toString(),
          name: c.name,
          subject: c.subject,
          status: c.status,
          createdAt: c.createdAt,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}
