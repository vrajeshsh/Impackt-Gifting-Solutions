import { Metadata } from 'next';

export const generateMetadata = (): Metadata => {
  return {
    title: 'Gift Guides and Ideas | Impackt Gifting',
    description: 'Curated inspiration for every occasion. Discover thoughtful gift guides, corporate gifting ideas, personalized gift suggestions, and luxury employee gifts.',
    alternates: {
      canonical: '/blog',
    },
  };
};

const posts = [
  { title: '10 Thoughtful Corporate Gifts for Your Team', category: 'Corporate Gifting', date: 'Aug 10, 2026', readTime: '5 min read', image: '/images/hero-corporate.jpg' },
  { title: 'The Ultimate Diwali Gifting Guide 2026', category: 'Festival Gifts', date: 'Aug 5, 2026', readTime: '7 min read', image: '/images/festive-hamper.jpg' },
  { title: 'Personalized Gifts That Truly Matter', category: 'Personalized Gifts', date: 'Jul 28, 2026', readTime: '4 min read', image: '/images/journal-pen-set.jpg' },
  { title: 'Client Appreciation Gifts That Build Relationships', category: 'Corporate Gifting', date: 'Jul 20, 2026', readTime: '6 min read', image: '/images/hero-executive.jpg' },
  { title: 'Birthday Gifts for Every Personality', category: 'Birthday Gifts', date: 'Jul 15, 2026', readTime: '5 min read', image: '/images/copper-bottle.jpg' },
  { title: 'Onboarding Kits That Welcome New Employees', category: 'Employee Gifts', date: 'Jul 10, 2026', readTime: '4 min read', image: '/images/laptop-bag.jpg' },
];

export default function BlogPage() {
  return (
    <div className="bg-ivory dark:bg-obsidian transition-colors duration-300">
      <section className="relative bg-charcoal text-ivory py-20 md:py-28 px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-warm-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 w-80 h-80 rounded-full bg-deep-emerald/40 blur-3xl" />
        <div className="relative max-w-7xl mx-auto">
          <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
            Journal
          </p>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-ivory mb-4">
            Gift Guides and Ideas
          </h1>
          <p className="text-ivory/80 text-lg font-light max-w-2xl">
            Curated inspiration for every occasion
          </p>
        </div>
      </section>
      
      <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <article
                key={post.title}
                className="group cursor-pointer bg-white dark:bg-stone-900 rounded-2xl border border-soft-beige/70 dark:border-stone-800 shadow-sm overflow-hidden hover:border-accent/50 dark:hover:border-warm-gold/40 transition-all duration-300"
              >
                <div className="aspect-[16/10] bg-cream dark:bg-stone-800 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <p className="text-accent dark:text-warm-gold text-xs font-medium mb-3 uppercase tracking-[0.2em]">{post.category}</p>
                  <h3 className="font-display text-xl text-charcoal dark:text-ivory mb-3 group-hover:text-accent dark:group-hover:text-warm-gold transition-colors duration-200">{post.title}</h3>
                  <p className="text-stone-600 dark:text-stone-400 text-sm font-light">{post.date} • {post.readTime}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
