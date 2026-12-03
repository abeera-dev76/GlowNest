import mongoose from 'mongoose';

const newsletterSubscriberSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  consent: {
    type: Boolean,
    required: true,
    validate: {
      validator: (v) => v === true,
      message: 'Explicit consent is required to subscribe.',
    },
  },
  status: {
    type: String,
    enum: ['active', 'unsubscribed'],
    default: 'active',
  },
  subscribedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('NewsletterSubscriber', newsletterSubscriberSchema);
