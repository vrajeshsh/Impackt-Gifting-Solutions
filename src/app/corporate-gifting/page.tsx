import Link from 'next/link';
import { ArrowRight, Users, Handshake, Boxes, CalendarDays, Gift, Palette } from 'lucide-react';
import { Metadata } from 'next';

export const generateMetadata = (): Metadata => {
  return {
    title: 'Corporate Gifting Solutions | Impackt Gifting',
    description: 'End-to-end corporate gifting solutions for employee onboarding, client appreciation, bulk gifting, and events. Premium quality with custom branding available.',
    alternates: {
      canonical: '/corporate-gifting',
    },
  };
};

const solutions = [
  {
    title: 'Employee Gifting',
    desc: 'Onboarding kits, milestone celebrations, and festival gifts that make your team feel valued.',
    icon: Users,
  },
  {
    title: 'Client Gifting',
    desc: 'Strengthen business relationships with thoughtful, premium gifts that leave a lasting impression.',
    icon: Handshake,
  },
  {
    title: 'Bulk Gifting',
    desc: 'Seamless handling of large-volume orders with consistent quality and timely delivery.',
    icon: Boxes,
  },
  {
    title: 'Event Gifting',
    desc: 'Conference swag, seminar gifts, and event hampers customized for your audience.',
    icon: CalendarDays,
  },
  {
    title: 'Festive Gifting',
    desc: 'Diwali, Christmas, New Year, and festive hampers curated with seasonal flair.',
    icon: Gift,
  },
  {
    title: 'Custom Branding',
    desc: 'Logo embossing, custom packaging, and branded inserts that align with your identity.',
    icon: Palette,
  },
];

export default function CorporateGiftingPage() {
  return (
    <div className="bg-ivory dark:bg-obsidian transition-colors duration-300">
      <section className="relative h-[70vh] min-h-[500px] flex items-center bg-charcoal overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <img
            src="/images/hero-corporate.jpg"
            alt="Corporate gifting"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/55 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-6">
            For Business
          </p>
          <h1 className="font-display text-5xl md:text-7xl text-ivory mb-6 leading-tight">
            Corporate Gifting,<br />Made Remarkable.
          </h1>
          <p className="text-xl text-ivory/80 max-w-2xl mb-10 font-light">
            Premium curated gifts that strengthen relationships, celebrate milestones, and reflect your brand.
          </p>
          <Link href="#quote-form" className="btn-primary rounded-xl bg-ivory text-charcoal hover:bg-warm-gold hover:text-charcoal inline-flex items-center gap-2">
            Request a Quote <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
      
      <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
        <div className="container-custom">
          <div className="text-center mb-20">
            <p className="text-accent dark:text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
              What We Offer
            </p>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal dark:text-ivory mb-6">
              End-to-End Solutions
            </h2>
            <p className="text-stone-700 dark:text-stone-300 text-lg max-w-2xl mx-auto font-light">
              Tailored corporate gifting solutions for every business need
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {solutions.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.title} className="p-8 md:p-10 bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm hover:border-accent/50 dark:hover:border-warm-gold/40 transition-all duration-300 group">
                  <div className="w-12 h-12 rounded-xl bg-deep-emerald/10 dark:bg-warm-gold/15 flex items-center justify-center mb-8 group-hover:bg-deep-emerald/15 dark:group-hover:bg-warm-gold/25 transition-colors duration-300">
                    <Icon className="w-6 h-6 text-deep-emerald dark:text-warm-gold" />
                  </div>
                  <h3 className="font-display text-xl text-charcoal dark:text-ivory mb-3">{service.title}</h3>
                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed font-light">{service.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      
      <section id="quote-form" className="section-padding bg-cream/40 dark:bg-stone-900/40 transition-colors duration-300">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-16">
              <p className="text-accent dark:text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
                Get Started
              </p>
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal dark:text-ivory mb-6">
                Request a Quote
              </h2>
              <p className="text-stone-700 dark:text-stone-300 text-lg font-light">
                Tell us about your requirements and we will get back to you within 24 hours.
              </p>
            </div>
            
            <form className="bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm p-8 md:p-12 space-y-8">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Full Name *</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Company Name *</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Work Email *</label>
                  <input type="email" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Phone Number *</label>
                  <input type="tel" required placeholder="+91 73372 88823" className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Number of Gifts *</label>
                  <input type="number" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Budget Per Gift (₹) *</label>
                  <input type="text" required placeholder="e.g., ₹1,000" className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Event Type *</label>
                  <select required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm">
                    <option value="">Select event type</option>
                    <option>Employee Onboarding</option>
                    <option>Employee Appreciation</option>
                    <option>Client Gifting</option>
                    <option>Festive Gifting</option>
                    <option>Conference / Event</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Required Delivery Date</label>
                  <input type="date" className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Preferred Product Category</label>
                  <select className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm">
                    <option value="">Select category</option>
                    <option>Drinkware</option>
                    <option>Bags</option>
                    <option>Electronics and Tech</option>
                    <option>Promotional Gifting</option>
                    <option>Apparel</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Custom Branding Required?</label>
                  <div className="flex gap-6 text-charcoal dark:text-ivory">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="branding" value="yes" className="accent-deep-emerald dark:accent-warm-gold" />
                      <span className="text-sm">Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="branding" value="no" className="accent-deep-emerald dark:accent-warm-gold" />
                      <span className="text-sm">No</span>
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Packaging Requirements</label>
                  <textarea rows={3} className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors resize-none text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Additional Requirements</label>
                  <textarea rows={4} className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors resize-none text-sm" />
                </div>
              </div>
              <button type="submit" className="w-full btn-primary rounded-xl dark:bg-warm-gold dark:text-charcoal dark:hover:bg-ivory">Submit Inquiry</button>
            </form>
          </div>
        </div>
      </section>
      
      <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
        <div className="container-custom">
          <div className="text-center mb-16">
            <p className="text-accent dark:text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
              Why Us
            </p>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal dark:text-ivory mb-6">
              The Impackt Difference
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: '60-Year Legacy', desc: 'Built on six decades of trust and excellence in gifting.' },
              { title: 'Premium Quality', desc: 'Curated products from trusted suppliers and artisans.' },
              { title: 'End-to-End Service', desc: 'From concept to delivery, we handle everything.' },
            ].map((item) => (
              <div key={item.title} className="text-center p-8 md:p-10 bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm">
                <h3 className="font-display text-2xl text-charcoal dark:text-ivory mb-4">{item.title}</h3>
                <p className="text-stone-700 dark:text-stone-300 font-light">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
