import { CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { subscribeToNewsletter } from '../services/api';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setStatus('error');
      setFeedback('Please confirm your consent to subscribe.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const res = await subscribeToNewsletter({ email: trimmed, consent: true });
      setStatus('success');
      setFeedback(res.message || 'Subscription saved.');
      setEmail('');
      setConsent(false);
    } catch (err) {
      setStatus('error');
      setFeedback(err.message || 'Unable to save subscription right now.');
    }
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-16"
    >
      <div className="relative overflow-hidden rounded-[2rem] bg-[#F8EDEF] border border-[#A66B83]/15 px-6 py-12 sm:px-12 sm:py-16 text-center">
        <div className="max-w-xl mx-auto relative z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#A66B83] mb-4">
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            Newsletter
          </span>

          <h2
            id="newsletter-heading"
            className="font-editorial text-3xl sm:text-4xl font-semibold text-[#292329]"
          >
            GlowNest Editorial Updates
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6B5E68] leading-relaxed">
            Subscribe to receive future beauty, skincare, and lifestyle updates when new
            issues are published.
          </p>

          {status === 'success' ? (
            <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#292329] border border-[#A66B83]/25 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-[#A66B83]" aria-hidden="true" />
              <span>{feedback}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-7 max-w-md mx-auto space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="Enter your email address"
                  disabled={status === 'submitting'}
                  className="flex-1 rounded-full bg-white border border-[#A66B83]/25 px-5 py-3 text-sm text-[#292329] placeholder:text-[#6B5E68] focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="rounded-full bg-[#A66B83] px-7 py-3 text-sm font-semibold text-white hover:bg-[#8C556B] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {status === 'submitting' ? 'Saving...' : 'Subscribe'}
                </button>
              </div>

              <label className="flex items-center justify-center gap-2 text-xs text-[#6B5E68] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (status === 'error') setStatus('idle');
                  }}
                  className="rounded border-[#A66B83]/40 text-[#A66B83] focus:ring-[#A66B83]"
                />
                <span>I explicitly consent to GlowNest storing my email for updates.</span>
              </label>
            </form>
          )}

          {status === 'error' && feedback && (
            <p className="mt-2.5 text-xs font-medium text-rose-700" role="alert">
              {feedback}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
