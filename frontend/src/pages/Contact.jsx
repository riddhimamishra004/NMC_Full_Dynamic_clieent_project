import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.message.trim()) {
      setError('Name and message are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setDone(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-14">
      <div className="mb-10 text-center">
        <h1 className="font-display text-3xl md:text-4xl font-semibold text-forest-800">Get in touch</h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 text-sm mt-2 max-w-lg mx-auto">
          Questions about our Unani, Ayurveda or Agriculture products? We'd love to hear from you.
        </p>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Info panel */}
        <div className="md:col-span-2 bg-forest-800 text-white rounded-3xl p-8 flex flex-col gap-6">
          <h2 className="font-display text-xl font-semibold">Contact information</h2>
          <div className="flex items-start gap-3">
            <Phone size={18} className="mt-0.5 text-gold-300 shrink-0" />
            <div>
              <div className="text-sm font-semibold">Phone</div>
              <div className="text-sm text-white/70">+91 98765 43210</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail size={18} className="mt-0.5 text-gold-300 shrink-0" />
            <div>
              <div className="text-sm font-semibold">Email</div>
              <div className="text-sm text-white/70">support@nmc.com</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-0.5 text-gold-300 shrink-0" />
            <div>
              <div className="text-sm font-semibold">Address</div>
              <div className="text-sm text-white/70">Indore, Madhya Pradesh, India</div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="md:col-span-3 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-3xl p-8">
          {done ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <CheckCircle2 size={44} className="text-forest-700 mb-4" />
              <h3 className="font-display text-xl font-semibold text-forest-800">Message sent!</h3>
              <p className="text-sm text-ink-900/60 mt-2 max-w-xs">
                Thank you for reaching out — our team will get back to you shortly.
              </p>
              <button
                onClick={() => setDone(false)}
                className="mt-5 text-sm font-semibold text-forest-700 underline underline-offset-4"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
              <input
                name="name" value={form.name} onChange={handleChange}
                placeholder="Your name *"
                className="sm:col-span-1 bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400"
              />
              <input
                name="phone" value={form.phone} onChange={handleChange}
                placeholder="Phone number"
                className="sm:col-span-1 bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400"
              />
              <input
                name="email" value={form.email} onChange={handleChange} type="email"
                placeholder="Email address"
                className="sm:col-span-2 bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400"
              />
              <input
                name="subject" value={form.subject} onChange={handleChange}
                placeholder="Subject"
                className="sm:col-span-2 bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400"
              />
              <textarea
                name="message" value={form.message} onChange={handleChange} rows={5}
                placeholder="Your message *"
                className="sm:col-span-2 bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400 resize-none"
              />
              {error && <div className="sm:col-span-2 text-sm text-red-600">{error}</div>}
              <button
                type="submit"
                disabled={submitting}
                className="sm:col-span-2 flex items-center justify-center gap-2 bg-forest-800 hover:bg-forest-900 text-white font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-60"
              >
                {submitting ? 'Sending…' : <>Send message <Send size={16} /></>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
