import React from 'react';
import { PageId } from '../types';
import { PRODUCT_NAME } from '../data/websiteData';
import { PageHero } from '../components/PageHero';
import { ArrowRight, BookOpen, LifeBuoy } from 'lucide-react';

interface ContactProps {
  navigate: (page: PageId) => void;
}

export const ContactPage: React.FC<ContactProps> = ({ navigate }) => (
  <div className="border-t border-line dark:border-line-dark">
    <PageHero
      eyebrow="Help & Resources"
      title={<>{PRODUCT_NAME} <span className="text-gradient-accent">help center</span></>}
      description="Browse the support FAQs and product documentation for answers about using TypoDocs."
    />
    <section className="container-narrow py-12">
      <div className="grid gap-4 sm:grid-cols-2">
        <button onClick={() => navigate('support')} className="card-base card-hover flex items-start gap-4 p-6 text-left">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-fg-accent dark:bg-accent/20 dark:text-violet-200"><LifeBuoy className="h-5 w-5" /></span>
          <span><span className="block font-display font-bold text-ink dark:text-paper">Support FAQs</span><span className="mt-1 block text-sm leading-relaxed text-ink-soft dark:text-paper/60">Browse common answers about installation, features, privacy, and plans.</span><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-fg-accent">Open support <ArrowRight className="h-3.5 w-3.5" /></span></span>
        </button>
        <button onClick={() => navigate('docs')} className="card-base card-hover flex items-start gap-4 p-6 text-left">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-2-soft text-fg-accent dark:bg-accent/20 dark:text-violet-200"><BookOpen className="h-5 w-5" /></span>
          <span><span className="block font-display font-bold text-ink dark:text-paper">Documentation</span><span className="mt-1 block text-sm leading-relaxed text-ink-soft dark:text-paper/60">Find product guides and step-by-step instructions.</span><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-fg-accent">Open docs <ArrowRight className="h-3.5 w-3.5" /></span></span>
        </button>
      </div>
    </section>
  </div>
);
