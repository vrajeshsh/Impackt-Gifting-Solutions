import { siteContent } from '@/data/content';
import { MapPin, Phone, Mail, Clock, Facebook, Instagram } from 'lucide-react';
import { Metadata } from 'next';

export const generateMetadata = (): Metadata => {
  return {
    title: 'Contact Us | Impackt Gifting Solutions',
    description: 'Get in touch with Impackt Gifting Solutions for premium corporate gifting, personalized gifts, and luxury employee gifts. Visit our store in Kolkata or call +91 73372 88823.',
    alternates: {
      canonical: '/contact',
    },
  };
};

export default function ContactPage() {
  return (
    <div className="bg-ivory dark:bg-obsidian transition-colors duration-300">
      <section className="relative bg-charcoal text-ivory py-20 md:py-28 px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-warm-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 w-80 h-80 rounded-full bg-deep-emerald/40 blur-3xl" />
        <div className="relative max-w-7xl mx-auto">
          <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
            Get in Touch
          </p>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-ivory mb-4">
            Contact Us
          </h1>
          <p className="text-ivory/80 text-lg font-light max-w-xl">
            We would love to help you craft thoughtful gifts for your team, clients, or celebrations.
          </p>
        </div>
      </section>
      
      <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
        <div className="container-custom">
          <div className="grid md:grid-cols-3 gap-6 mb-20">
            <div className="text-center p-8 md:p-10 bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm hover:border-accent/50 dark:hover:border-warm-gold/40 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-deep-emerald/10 dark:bg-warm-gold/15 flex items-center justify-center mx-auto mb-6 group-hover:bg-deep-emerald/15 dark:group-hover:bg-warm-gold/25 transition-colors duration-300">
                <MapPin className="w-5 h-5 text-deep-emerald dark:text-warm-gold" />
              </div>
              <h3 className="font-display text-xl mb-3 text-charcoal dark:text-ivory">Visit Us</h3>
              <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed whitespace-pre-line">{siteContent.contact.address}</p>
            </div>
            <div className="text-center p-8 md:p-10 bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm hover:border-accent/50 dark:hover:border-warm-gold/40 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-deep-emerald/10 dark:bg-warm-gold/15 flex items-center justify-center mx-auto mb-6 group-hover:bg-deep-emerald/15 dark:group-hover:bg-warm-gold/25 transition-colors duration-300">
                <Phone className="w-5 h-5 text-deep-emerald dark:text-warm-gold" />
              </div>
              <h3 className="font-display text-xl mb-3 text-charcoal dark:text-ivory">Call Us</h3>
              <a href={`tel:${siteContent.contact.phone}`} className="text-stone-700 dark:text-stone-300 hover:text-accent dark:hover:text-warm-gold transition-colors text-sm font-medium block">{siteContent.contact.phone}</a>
            </div>
            <div className="text-center p-8 md:p-10 bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm hover:border-accent/50 dark:hover:border-warm-gold/40 transition-all duration-300 group">
              <div className="w-12 h-12 rounded-xl bg-deep-emerald/10 dark:bg-warm-gold/15 flex items-center justify-center mx-auto mb-6 group-hover:bg-deep-emerald/15 dark:group-hover:bg-warm-gold/25 transition-colors duration-300">
                <Mail className="w-5 h-5 text-deep-emerald dark:text-warm-gold" />
              </div>
              <h3 className="font-display text-xl mb-3 text-charcoal dark:text-ivory">Email Us</h3>
              <a href={`mailto:${siteContent.contact.email}`} className="text-stone-700 dark:text-stone-300 hover:text-accent dark:hover:text-warm-gold transition-colors text-sm font-medium block">{siteContent.contact.email}</a>
            </div>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm p-8 md:p-10">
              <p className="text-accent dark:text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-3">
                Message
              </p>
              <h2 className="font-display text-3xl md:text-4xl text-charcoal dark:text-ivory mb-8">
                Send us a message
              </h2>
              <form className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Name *</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Email *</label>
                    <input type="email" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Phone</label>
                  <input type="tel" className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Subject *</label>
                  <input type="text" required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-charcoal dark:text-ivory">Message *</label>
                  <textarea rows={5} required className="w-full px-4 py-3 rounded-xl border border-soft-beige dark:border-stone-700 bg-ivory dark:bg-stone-800 text-charcoal dark:text-ivory placeholder:text-stone-400 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors resize-none text-sm" />
                </div>
                <button type="submit" className="btn-primary rounded-xl dark:bg-warm-gold dark:text-charcoal dark:hover:bg-ivory">Send Message</button>
              </form>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white dark:bg-stone-900 rounded-2xl p-8 md:p-10 border border-soft-beige/70 dark:border-stone-800 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-deep-emerald/10 dark:bg-warm-gold/15 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-deep-emerald dark:text-warm-gold" />
                  </div>
                  <h3 className="font-display text-2xl text-charcoal dark:text-ivory">Business Hours</h3>
                </div>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between items-center pb-3 border-b border-soft-beige/50 dark:border-stone-800">
                    <span className="text-stone-700 dark:text-stone-300 font-medium">Monday - Friday</span>
                    <span className="text-charcoal dark:text-ivory font-medium">10:00 AM - 7:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-soft-beige/50 dark:border-stone-800">
                    <span className="text-stone-700 dark:text-stone-300 font-medium">Saturday</span>
                    <span className="text-charcoal dark:text-ivory font-medium">10:00 AM - 5:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-stone-700 dark:text-stone-300 font-medium">Sunday</span>
                    <span className="text-accent dark:text-warm-gold font-medium">Closed</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-deep-emerald text-ivory rounded-2xl p-8 md:p-10 shadow-sm">
                <h3 className="font-display text-2xl text-ivory mb-2">Follow Us</h3>
                <p className="text-ivory/80 text-sm mb-6 font-light">Explore curated gifting inspiration, seasonal hampers, and custom branding highlights.</p>
                <div className="flex gap-4">
                  <a href={siteContent.social.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 text-ivory flex items-center justify-center hover:bg-ivory hover:text-deep-emerald transition-colors duration-200" aria-label="Facebook">
                    <Facebook className="w-5 h-5" />
                  </a>
                  <a href={siteContent.social.instagram} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 text-ivory flex items-center justify-center hover:bg-ivory hover:text-deep-emerald transition-colors duration-200" aria-label="Instagram">
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a href={siteContent.social.pinterest} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 text-ivory flex items-center justify-center hover:bg-ivory hover:text-deep-emerald transition-colors duration-200" aria-label="Pinterest">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.356 9.318-.088-.792-.167-2.006.035-2.868.182-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 01.069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
