import { siteContent } from '@/data/content';
import { Metadata } from 'next';

export const generateMetadata = (): Metadata => {
  return {
    title: 'Terms and Conditions | Impackt Gifting Solutions',
    description: 'Read the terms and conditions for using Impackt Gifting Solutions website. Information about orders, payments, shipping, returns, and intellectual property for corporate gifting.',
    alternates: {
      canonical: '/terms-and-conditions',
    },
  };
};

const sections = [
  {
    title: 'Acceptance of Terms',
    body: 'By accessing or using the Impackt Gifting Solutions website, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please do not use our website.',
  },
  {
    title: 'Products and Pricing',
    body: 'All products displayed on our website are subject to availability. We reserve the right to discontinue any product or modify prices at any time without prior notice. Prices are listed in Indian Rupees (INR) and include applicable taxes unless otherwise stated.',
  },
  {
    title: 'Orders and Payments',
    body: 'Orders are confirmed upon receipt of payment. We accept various payment methods as indicated on our checkout page. All payments must be completed before orders are processed for shipping.',
  },
  {
    title: 'Shipping and Delivery',
    body: 'We strive to deliver products within the estimated timeframe. Delivery times may vary based on location and product availability. We are not liable for delays caused by external factors beyond our control.',
  },
  {
    title: 'Returns and Refunds',
    body: 'We accept returns within 7 days of delivery for unused products in original packaging. Refunds will be processed within 10-15 business days after we receive the returned item. Customized or personalized products are non-returnable.',
  },
  {
    title: 'Intellectual Property',
    body: 'All content on this website, including text, graphics, logos, and images, is the property of Impackt Gifting Solutions and is protected by copyright and trademark laws.',
  },
  {
    title: 'Limitation of Liability',
    body: 'Impackt Gifting Solutions shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or website.',
  },
  {
    title: 'Governing Law',
    body: 'These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Kolkata, West Bengal.',
  },
];

export default function TermsAndConditionsPage() {
  return (
    <div className="bg-ivory dark:bg-obsidian transition-colors duration-300">
      <section className="relative bg-charcoal text-ivory py-20 md:py-28 px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-warm-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 w-80 h-80 rounded-full bg-deep-emerald/40 blur-3xl" />
        <div className="relative max-w-7xl mx-auto">
          <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
            Legal
          </p>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-ivory mb-4">
            Terms and Conditions
          </h1>
          <p className="text-ivory/80 text-lg font-light max-w-xl">
            Last updated: August 2025
          </p>
        </div>
      </section>
      
      <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
        <div className="container-custom max-w-4xl">
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm p-8 md:p-12 divide-y divide-soft-beige/50 dark:divide-stone-800">
            {sections.map((section, idx) => (
              <div key={section.title} className={idx === 0 ? 'pb-8' : 'py-8'}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-deep-emerald/10 dark:bg-warm-gold/15 text-deep-emerald dark:text-warm-gold text-xs font-semibold">
                    {idx + 1}
                  </span>
                  <h2 className="font-display text-2xl text-charcoal dark:text-ivory">{section.title}</h2>
                </div>
                <p className="text-stone-700 dark:text-stone-300 leading-relaxed pl-10">{section.body}</p>
              </div>
            ))}
            <div className="pt-8">
              <div className="flex items-center gap-3 mb-3">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-deep-emerald/10 dark:bg-warm-gold/15 text-deep-emerald dark:text-warm-gold text-xs font-semibold">
                  {sections.length + 1}
                </span>
                <h2 className="font-display text-2xl text-charcoal dark:text-ivory">Contact Information</h2>
              </div>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed pl-10">
                For any questions regarding these Terms and Conditions, please contact us at{' '}
                <a href={`mailto:${siteContent.contact.email}`} className="text-deep-emerald dark:text-warm-gold font-medium underline underline-offset-4 hover:text-accent">
                  {siteContent.contact.email}
                </a>{' '}
                or call us at{' '}
                <a href={`tel:${siteContent.contact.phone}`} className="text-deep-emerald dark:text-warm-gold font-medium underline underline-offset-4 hover:text-accent">
                  {siteContent.contact.phone}
                </a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
