import React from 'react';
import { CONTACT_EMAIL, PRODUCT_NAME, SITE_URL } from '../data/websiteData';
import { PageHero } from '../components/PageHero';
import { Mail, Globe, ExternalLink } from 'lucide-react';

export const ContactPage: React.FC = () => (
  <div className="border-t border-line dark:border-line-dark">
    <PageHero
      eyebrow="Contact"
      title={<>Contact <span className="text-gradient-accent">{PRODUCT_NAME}</span></>}
      description="For support, feedback and business enquiries, contact the TypoDocs team."
    />
    <section className="container-narrow py-12">
      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="card-base card-hover group relative mx-auto flex max-w-xl flex-col gap-3 overflow-hidden p-7"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-soft text-fg-accent dark:bg-accent/20 dark:text-violet-200">
          <Mail className="h-5 w-5" />
        </span>
        <h2 className="font-display font-bold tracking-tight text-ink dark:text-paper">Email support</h2>
        <p className="text-sm leading-relaxed text-ink-soft dark:text-paper/60">
          Send installation questions, bug reports, feedback or partnership enquiries.
        </p>
        <span className="inline-flex items-center gap-1 text-xs font-mono text-fg-accent group-hover:underline">
          {CONTACT_EMAIL}
          <ExternalLink className="h-3 w-3" />
        </span>
      </a>
      <div className="card-base mt-4 p-6 space-y-2">
        <h3 className="flex items-center gap-2 font-display font-bold tracking-tight text-ink dark:text-paper">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-fg-accent dark:bg-accent/20 dark:text-violet-200">
            <Globe className="h-4 w-4" />
          </span>
          Official website
        </h3>
        <p className="text-sm leading-relaxed text-ink-soft dark:text-paper/60">
          The official TypoDocs website is{' '}
          <a href={`${SITE_URL}/`} className="font-mono text-fg-accent hover:underline">
            {SITE_URL.replace(/^https?:\/\//, '')}
          </a>
          . Pro payments use the manual process shown on the Pricing page. Always verify the recipient before sending a transfer.
        </p>
      </div>
    </section>
  </div>
);
