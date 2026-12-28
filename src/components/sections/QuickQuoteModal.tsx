'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

interface QuickQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickQuoteModal({ isOpen, onClose }: QuickQuoteModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    companyName: '',
    quantity: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Thank you! Our team will reach out within 24 hours.');
    onClose();
    setFormData({ name: '', email: '', companyName: '', quantity: '' });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="modal-backdrop absolute inset-0 bg-charcoal/55 dark:bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-panel relative bg-ivory dark:bg-stone-900 border border-soft-beige/50 dark:border-stone-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-soft-beige/40 dark:border-stone-800">
          <div>
            <h3 className="font-display text-2xl text-charcoal dark:text-ivory">Quick Quote</h3>
            <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">Fill in your details and we will get back within 24 hours.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-stone-600 dark:text-stone-400 hover:bg-cream dark:hover:bg-stone-800 hover:text-charcoal dark:hover:text-ivory transition-colors" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-soft-beige/70 dark:border-stone-700 bg-white dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-accent transition-colors text-sm"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Work Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-soft-beige/70 dark:border-stone-700 bg-white dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-accent transition-colors text-sm"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Company Name *</label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-soft-beige/70 dark:border-stone-700 bg-white dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-accent transition-colors text-sm"
              placeholder="Your company name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Approximate Quantity *</label>
            <input
              type="number"
              required
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-soft-beige/70 dark:border-stone-700 bg-white dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-accent transition-colors text-sm"
              placeholder="e.g., 50"
            />
          </div>

          <button type="submit" className="w-full btn-primary rounded-xl">
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
}
