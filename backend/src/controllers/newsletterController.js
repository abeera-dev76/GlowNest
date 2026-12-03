import NewsletterSubscriber from '../models/NewsletterSubscriber.js';

export async function subscribeNewsletter(req, res, next) {
  try {
    const { email, consent } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await NewsletterSubscriber.findOne({ email: normalizedEmail });
    if (existing) {
      if (existing.status === 'active') {
        return res.status(409).json({
          error: 'This email address is already subscribed.',
        });
      }
      existing.status = 'active';
      existing.consent = consent;
      existing.subscribedAt = new Date();
      await existing.save();

      return res.status(200).json({
        message: 'Subscription reactivated and saved.',
        subscribedAt: existing.subscribedAt,
      });
    }

    const subscriber = await NewsletterSubscriber.create({
      email: normalizedEmail,
      consent,
      status: 'active',
    });

    return res.status(201).json({
      message: 'Subscription saved.',
      subscribedAt: subscriber.subscribedAt,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getNewsletterSubscribers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && ['active', 'unsubscribed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.q && req.query.q.trim()) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.email = new RegExp(escaped, 'i');
    }

    const [subscribers, total] = await Promise.all([
      NewsletterSubscriber.find(filter).sort({ subscribedAt: -1 }).skip(skip).limit(limit),
      NewsletterSubscriber.countDocuments(filter),
    ]);

    return res.status(200).json({
      subscribers: subscribers.map((s) => ({
        id: s._id.toString(),
        email: s.email,
        consent: s.consent,
        status: s.status,
        subscribedAt: s.subscribedAt,
      })),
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

export async function exportSubscribersCsv(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && ['active', 'unsubscribed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const subscribers = await NewsletterSubscriber.find(filter).sort({ subscribedAt: -1 });
    const header = 'email,status,consent,subscribedAt';
    const rows = subscribers.map((s) => {
      const safeEmail = `"${String(s.email).replace(/"/g, '""')}"`;
      const isoDate = s.subscribedAt ? new Date(s.subscribedAt).toISOString() : '';
      return `${safeEmail},${s.status},${s.consent},${isoDate}`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="glownest-subscribers.csv"');
    return res.status(200).send([header, ...rows].join('\n'));
  } catch (err) {
    return next(err);
  }
}

export async function updateSubscriberStatus(req, res, next) {
  try {
    const { status } = req.body;
    const subscriber = await NewsletterSubscriber.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!subscriber) {
      return res.status(404).json({ error: 'Subscriber not found.' });
    }
    return res.status(200).json({
      subscriber: {
        id: subscriber._id.toString(),
        email: subscriber.email,
        consent: subscriber.consent,
        status: subscriber.status,
        subscribedAt: subscriber.subscribedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}
