'use client';

import { useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not send your message. Please try again.');
        return;
      }

      setSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>Thank you! Your message has been sent and we will get back to you shortly.</span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Email *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Phone</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Subject *</label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Message *</label>
        <textarea
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors resize-none text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="btn-primary rounded-xl dark:bg-warm-gold dark:text-charcoal dark:hover:bg-ivory disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </>
        ) : (
          'Send Message'
        )}
      </button>
    </form>
  );
}
