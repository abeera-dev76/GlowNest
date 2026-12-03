import ContactMessage from '../models/ContactMessage.js';

export async function submitContactMessage(req, res, next) {
  try {
    const { name, email, subject = '', message } = req.body;

    const saved = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    return res.status(201).json({
      message: 'Your message has been saved.',
      id: saved._id.toString(),
      createdAt: saved.createdAt,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getContactMessages(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status && ['new', 'read', 'archived'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (req.query.q && req.query.q.trim()) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { email: regex }, { subject: regex }, { message: regex }];
    }

    const [messages, total] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ContactMessage.countDocuments(filter),
    ]);

    return res.status(200).json({
      messages: messages.map((m) => ({
        id: m._id.toString(),
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        status: m.status,
        createdAt: m.createdAt,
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

export async function updateContactMessageStatus(req, res, next) {
  try {
    const { status } = req.body;
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Contact message not found.' });
    }
    return res.status(200).json({
      message: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        subject: updated.subject,
        message: updated.message,
        status: updated.status,
        createdAt: updated.createdAt,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteContactMessage(req, res, next) {
  try {
    const deleted = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Contact message not found.' });
    }
    return res.status(200).json({ message: 'Contact message deleted.' });
  } catch (err) {
    return next(err);
  }
}
