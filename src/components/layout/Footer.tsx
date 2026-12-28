'use client';

import Link from 'next/link';
import { siteContent } from '@/data/content';
import { useEffect, useState } from 'react';

const SocialIcon = ({ href, label, children }: { href: string; label: string; children: React.ReactNode }) => (
  <a 
    href={href} 
    className="w-11 h-11 border border-ivory/20 flex items-center justify-center hover:bg-ivory hover:text-charcoal transition-all duration-300 group"
    aria-label={label}
    target="_blank"
    rel="noopener noreferrer"
  >
    {children}
  </a>
);

export default function Footer() {
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="bg-charcoal text-ivory dark:bg-obsidian dark:text-stone-200 pt-20 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-12 gap-12 mb-16">
          <div className="md:col-span-5">
            <Link href="/" className="inline-block mb-6 bg-transparent">
              <img
                src="/logo-light.png"
                alt="Impackt Gifting Solutions"
                className="h-14 md:h-16 lg:h-[72px] w-auto object-contain bg-transparent"
              />
            </Link>
            <p className="text-ivory/60 dark:text-stone-400 max-w-sm leading-relaxed font-light mb-8">
              {siteContent.brand.description}
            </p>
            <div className="flex gap-3">
              <SocialIcon href={siteContent.social.facebook} label="Facebook">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                </svg>
              </SocialIcon>
              <SocialIcon href={siteContent.social.instagram} label="Instagram">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                </svg>
              </SocialIcon>
              <SocialIcon href={siteContent.social.pinterest} label="Pinterest">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.356 9.318-.088-.792-.167-2.006.035-2.868.182-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 01.069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
                </svg>
              </SocialIcon>
            </div>
          </div>
          
           <div className="md:col-span-3">
             <h4 className="font-display text-lg mb-6 text-ivory dark:text-ivory">Browse</h4>
             <ul className="space-y-3">
               <li><Link href="/shop" className="text-ivory/60 dark:text-stone-400 hover:text-ivory dark:hover:text-ivory transition-colors text-sm font-light">All Products</Link></li>
               <li><p className="text-xs text-ivory/40 dark:text-stone-500 uppercase tracking-wider mb-2">Categories</p></li>
               <li><Link href="/shop?category=drinkware" className="text-ivory/60 dark:text-stone-400 hover:text-ivory dark:hover:text-ivory transition-colors text-sm font-light pl-2">Drinkware</Link></li>
               <li><Link href="/shop?category=bags" className="text-ivory/60 dark:text-stone-400 hover:text-ivory dark:hover:text-ivory transition-colors text-sm font-light pl-2">Bags</Link></li>
               <li><Link href="/shop?category=electronics-tech" className="text-ivory/60 dark:text-stone-400 hover:text-ivory dark:hover:text-ivory transition-colors text-sm font-light pl-2">Electronics</Link></li>
               <li><Link href="/shop?category=promotional-gifting" className="text-ivory/60 dark:text-stone-400 hover:text-ivory dark:hover:text-ivory transition-colors text-sm font-light pl-2">Promotional Gifting</Link></li>
             </ul>
           </div>
          
          <div className="md:col-span-3">
            <h4 className="font-display text-lg mb-6 text-ivory dark:text-ivory">Contact</h4>
            <ul className="space-y-3 text-ivory/60 dark:text-stone-400 text-sm font-light">
              <li>
                <span>19A, Ram Mohan Dutta Rd, Sreepally, Bhowanipore, Kolkata, West Bengal 700020</span>
              </li>
              <li><a href={`tel:${siteContent.contact.phone}`} className="hover:text-ivory dark:hover:text-ivory transition-colors block">{siteContent.contact.phone}</a></li>
              <li><a href={`mailto:${siteContent.contact.email}`} className="hover:text-ivory dark:hover:text-ivory transition-colors block">{siteContent.contact.email}</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-ivory/10 dark:border-stone-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-ivory/40 dark:text-stone-500 text-sm font-light">
            &copy; {year} Impackt Gifting Solutions. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="text-ivory/40 dark:text-stone-500 hover:text-ivory dark:hover:text-ivory text-sm transition-colors">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="text-ivory/40 dark:text-stone-500 hover:text-ivory dark:hover:text-ivory text-sm transition-colors">Terms and Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}