import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import Breadcrumb from '../components/Breadcrumb';
import SEO from '../components/SEO';
import { submitContactForm } from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error');
      setFeedback('Please complete your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    try {
      const res = await submitContactForm({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setStatus('success');
      setFeedback(res.message || 'Your message has been saved.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus('error');
      setFeedback(err.message || 'Unable to submit message right now.');
    }
  };

  return (
    <>
      <SEO
        title="Contact Us"
        description="Send a message to the GlowNest editorial team."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A66B83]">
              Contact
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#292329]">
              Contact GlowNest
            </h1>
            <p className="text-base text-[#6B5E68] leading-relaxed">
              Submit your inquiry using the form. Messages are validated and stored
              directly in our database.
            </p>

            <div className="flex items-start gap-3.5 rounded-2xl bg-white p-4 border border-[#A66B83]/12">
              <Mail className="w-5 h-5 text-[#A66B83] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5E68]">
                  Editorial Inquiries
                </p>
                <p className="text-sm font-medium text-[#292329]">
                  Direct web submission
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[2rem] bg-white border border-[#A66B83]/15 p-7 sm:p-10 shadow-xs">
              {status === 'success' ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#A66B83] mx-auto" />
                  <h2 className="font-editorial text-3xl font-semibold text-[#292329]">
                    Message Saved
                  </h2>
                  <p className="text-sm text-[#6B5E68] max-w-md mx-auto">
                    {feedback}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle');
                      setFeedback('');
                    }}
                    className="mt-4 rounded-full bg-[#F8EDEF] px-6 py-2.5 text-xs font-semibold text-[#A66B83] hover:bg-[#A66B83] hover:text-white transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#292329] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your name"
                        disabled={status === 'submitting'}
                        className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#292329] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        disabled={status === 'submitting'}
                        className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#292329] mb-1.5">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Topic of your message"
                      disabled={status === 'submitting'}
                      className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#292329] mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Write your message (at least 10 characters)..."
                      disabled={status === 'submitting'}
                      className="w-full rounded-xl border border-[#A66B83]/20 bg-[#FFF9F5]/60 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#A66B83]/40"
                    />
                  </div>

                  {status === 'error' && feedback && (
                    <p className="text-xs font-medium text-rose-700" role="alert">
                      {feedback}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex items-center gap-2 rounded-full bg-[#A66B83] px-8 py-3.5 text-sm font-semibold text-white hover:bg-[#8C556B] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {status === 'submitting' ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
