import { siteContent } from '@/data/content';
import { Metadata } from 'next';

export const generateMetadata = (): Metadata => {
  return {
    title: 'Privacy Policy | Impackt Gifting Solutions',
    description: 'Learn how Impackt Gifting Solutions collects, uses, and protects your personal information. Our commitment to data security and privacy for corporate gifting and personalized gifts.',
    alternates: {
      canonical: '/privacy-policy',
    },
  };
};

const sections = [
  {
    title: 'Information We Collect',
    body: 'We collect information you provide directly to us, such as when you create an account, place an order, or contact us. This may include your name, email address, phone number, shipping address, and payment information.',
  },
  {
    title: 'How We Use Your Information',
    body: 'We use the information we collect to process your orders, communicate with you about your purchases, improve our services, and send you promotional content if you have opted in to receive it.',
  },
  {
    title: 'Information Sharing',
    body: 'We do not sell or rent your personal information to third parties. We may share your information with service providers who assist us in operating our website and conducting business.',
  },
  {
    title: 'Data Security',
    body: 'We implement appropriate security measures to protect your personal information from unauthorized access, alteration, or disclosure.',
  },
  {
    title: 'Cookies',
    body: 'We use cookies to enhance your browsing experience and analyze site traffic. You can choose to disable cookies through your browser settings.',
  },
];

export default function PrivacyPolicyPage() {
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
            Privacy Policy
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
                <h2 className="font-display text-2xl text-charcoal dark:text-ivory">Contact Us</h2>
              </div>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed pl-10">
                If you have any questions about this Privacy Policy, please contact us at{' '}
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
