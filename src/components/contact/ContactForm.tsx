'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

const RECIPIENT_EMAIL = 'vrajeshshah13@gmail.com';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const bodyLines = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Phone: ${phone.trim() || 'Not provided'}`,
      '',
      message.trim(),
    ].join('\n');

    const mailtoUrl = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      `[Impackt Gifting] ${subject.trim()}`
    )}&body=${encodeURIComponent(bodyLines)}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {submitted && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>
            Your email app has been opened with your message addressed to{' '}
            <strong className="font-medium">{RECIPIENT_EMAIL}</strong>.
          </span>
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
        className="btn-primary rounded-xl dark:bg-warm-gold dark:text-charcoal dark:hover:bg-ivory"
      >
        Send Message
      </button>
    </form>
  );
}
