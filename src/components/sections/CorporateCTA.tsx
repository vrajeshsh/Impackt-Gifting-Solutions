'use client';

import { useState } from 'react';
import { ArrowRight, Package, Award, Sparkles } from 'lucide-react';
import QuickQuoteModal from '@/components/sections/QuickQuoteModal';
import { ParallaxLayer, RevealBlock } from '@/components/ui/MotionPrimitives';

export default function CorporateCTA() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <section className="relative py-24 md:py-32 bg-charcoal text-ivory overflow-hidden">
        <ParallaxLayer speed={-40} className="pointer-events-none absolute -top-28 right-0 w-[30rem] h-[30rem] rounded-full bg-warm-gold/15 blur-3xl">
          <div className="w-full h-full" />
        </ParallaxLayer>
        <ParallaxLayer speed={40} className="pointer-events-none absolute -bottom-28 -left-16 w-[26rem] h-[26rem] rounded-full bg-deep-emerald/40 blur-3xl">
          <div className="w-full h-full" />
        </ParallaxLayer>

        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <RevealBlock className="lg:col-span-7">
              <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
                For Enterprises
              </p>
              <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-ivory mb-6 leading-tight">
                Planning Gifting for Your Enterprise Team?
              </h2>
              <p className="text-ivory/75 text-lg font-light max-w-2xl leading-relaxed mb-8">
                Get custom branding, bulk pricing, and dedicated support for your corporate gifting needs.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn-primary bg-ivory text-charcoal hover:bg-warm-gold hover:text-charcoal rounded-lg whitespace-nowrap"
              >
                Get Quick Quote <ArrowRight className="w-4 h-4" />
              </button>
            </RevealBlock>

            {/* Tasteful isometric spatial showcase */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end perspective-stage">
              <div className="iso-showcase grid grid-cols-2 gap-4 w-full max-w-sm">
                <div className="glass-dark rounded-2xl p-5">
                  <Package className="w-6 h-6 text-warm-gold mb-3" />
                  <p className="font-display text-2xl text-ivory mb-1">50K+</p>
                  <p className="text-xs text-ivory/70 font-light">Gifts delivered across India</p>
                </div>
                <div className="glass-dark rounded-2xl p-5 translate-y-4">
                  <Award className="w-6 h-6 text-warm-gold mb-3" />
                  <p className="font-display text-2xl text-ivory mb-1">25+</p>
                  <p className="text-xs text-ivory/70 font-light">Free logo branding MOQ</p>
                </div>
                <div className="glass-dark rounded-2xl p-5 col-span-2 translate-y-2">
                  <div className="flex items-center gap-3 mb-2">
                    <Sparkles className="w-5 h-5 text-warm-gold" />
                    <span className="text-xs uppercase tracking-[0.2em] text-warm-gold">Dedicated Concierge</span>
                  </div>
                  <p className="text-sm text-ivory/85 font-light">
                    Curated onboarding kits, festive hampers, and executive gift boxes tailored to your brand.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <QuickQuoteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
