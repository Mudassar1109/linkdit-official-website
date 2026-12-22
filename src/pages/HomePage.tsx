import React from 'react';
import { ReviewsSection } from '../components/ReviewsSection';
import { motion } from 'motion/react';
import { PageId } from '../types';
import { DOWNLOAD_FILE_SIZE, PRODUCT_NAME } from '../data/websiteData';
import { CURRENT_VERSION } from '../config';
import { trackCta } from '../lib/analytics';
import {
  Download,
  ArrowRight,
  Check,
  FileText,
  FileCode,
  Sparkles,
  Zap,
  ShieldCheck,
  WifiOff,
  ArrowUpRight,
  Crown,
  Feather,
  FolderOpen,
  Laptop,
  AppWindow,
  Braces,
  RefreshCw,
  Minus,
  Square,
  X,
} from 'lucide-react';

interface HomePageProps {
  navigate: (page: PageId) => void;
  onOpenScreenshot: (id: string) => void;
}

/* ------------------------------------------------------------------ */
/* Content data                                                        */
/* ------------------------------------------------------------------ */

const marqueeItems = [
  'No account required',
  'Runs fully offline',
  'Files stay on your PC',
  'No app telemetry',
  'Plain .md & .txt files',
  'Free plan forever',
];

const stats = [
  { value: '0', label: 'accounts required', detail: 'The Free plan never asks you to sign in.' },
  { value: '100%', label: 'local files', detail: 'Plain .md and .txt on your own disk.' },
  { value: '0', label: 'app telemetry', detail: 'The desktop app sends no usage analytics or telemetry.' },
  { value: DOWNLOAD_FILE_SIZE.replace(' MB', ''), label: 'MB installer', detail: 'A lean native Windows app.' },
];

const trustTechnologies = [
  { name: 'Windows 10/11', detail: 'Native app', icon: <AppWindow className="h-5 w-5" /> },
  { name: 'Markdown', detail: 'Plain .md & .txt', icon: <FileText className="h-5 w-5" /> },
  { name: 'Tauri + Rust', detail: 'Lean core', icon: <Zap className="h-5 w-5" /> },
  { name: 'WebView2', detail: 'Rendered UI', icon: <Laptop className="h-5 w-5" /> },
  { name: 'JSON config', detail: 'Readable settings', icon: <Braces className="h-5 w-5" /> },
  { name: 'Updates', detail: `${CURRENT_VERSION} current`, icon: <RefreshCw className="h-5 w-5" /> },
];

const featureCards = [
  {
    title: 'Distraction-Free Writing',
    desc: 'A frameless window, a calm status bar with live word counts, and per-document focus modes — nothing competes with your text.',
    icon: <Feather className="h-5 w-5" />,
  },
  {
    title: 'Markdown Powered',
    desc: 'Write Markdown or switch to a rich-text surface per document — headings, tables, task lists, highlights, links, and images.',
    icon: <FileCode className="h-5 w-5" />,
  },
  {
    title: 'Organize & Manage',
    desc: 'Multi-tab editing, a sidebar with recent and pinned files, bookmarks, document outline, and a local Trash with recovery.',
    icon: <FolderOpen className="h-5 w-5" />,
  },
  {
    title: 'Built for Windows',
    desc: `A lean native app on Tauri with a Rust core — a ${DOWNLOAD_FILE_SIZE} installer, offline from launch, with no background services.`,
    icon: <AppWindow className="h-5 w-5" />,
  },
];

const showcaseFeatures = [
  {
    id: '01-editor-workspace',
    index: '01',
    kicker: 'Editor workspace',
    title: 'A calm surface for focused writing.',
    description: 'See the split-view editor, document tabs, and writing tools in the TypoDocs workspace.',
    image: '/images/software/01-editor-workspace.png',
    alt: 'TypoDocs split-view editor workspace',
    bullets: ['Split editor', 'Document tabs', 'Writing tools'],
  },
];

const showcaseCards = [
  {
    id: '02-themes-vip',
    title: 'VIP Workspace Themes',
    desc: 'Browse premium workspace designs and theme options in TypoDocs settings.',
    image: '/images/software/02-vip-themes.png',
    alt: 'VIP Workspace Themes in TypoDocs',
  },
  {
    id: '03-page-setup',
    title: 'Page Setup',
    desc: 'Set paper size, orientation, margins, headers, footers, and printed page numbers.',
    image: '/images/software/03-page-setup.png',
    alt: 'Page Setup in TypoDocs',
  },
  {
    id: '04-pro-tools',
    title: 'Pro Workspace Tools',
    desc: 'Compare documents, start from premium templates, process batches, view local writing stats, and export.',
    image: '/images/software/04-pro-tools.png',
    alt: 'Pro Workspace Tools in TypoDocs',
  },
  {
    id: '05-plan-entitlements',
    title: 'Plan & Entitlements',
    desc: 'Review the current Pro plan, paid plans, and included feature entitlements.',
    image: '/images/software/05-plan-entitlements.png',
    alt: 'Plan & Entitlements in TypoDocs',
  },
  {
    id: '06-document-templates',
    title: 'Document Templates',
    desc: 'Start with a blank page or browse resume, letter, invoice, report, and other templates.',
    image: '/images/software/06-document-templates.png',
    alt: 'Document Templates in TypoDocs',
  },
];

/* ------------------------------------------------------------------ */

export const HomePage: React.FC<HomePageProps> = ({ navigate, onOpenScreenshot }) => {
  return (
    <div className="font-sans">
      {/* ============================ HERO ============================ */}
      {/* Full-bleed deep-navy aurora band with purple + blue ambient light */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(46rem 26rem at 12% -12%, rgba(147,51,255,0.38), transparent 62%), radial-gradient(40rem 22rem at 88% -6%, rgba(192,38,255,0.2), transparent 60%), radial-gradient(36rem 20rem at 70% 30%, rgba(71,123,255,0.14), transparent 65%)',
          }}
        />
        <div
          aria-hidden="true"
          className="bg-grid-dots pointer-events-none absolute inset-x-0 top-0 h-[480px] opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent"
        />

        <div className="container-site relative mx-auto grid w-full items-center gap-12 pb-14 pt-12 sm:pt-16 lg:min-h-[min(720px,calc(100svh-8rem))] lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:py-14 xl:gap-14" style={{ maxWidth: "96rem" }}>
          {/* Editorial copy column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-2xl space-y-6 lg:space-y-7"
          >
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-violet-300/20 bg-white/[0.055] py-1.5 pl-1.5 pr-4 text-xs font-medium text-zinc-200 shadow-[0_8px_32px_rgba(0,0,0,0.16)] backdrop-blur-xl">
              <span className="inline-flex items-center rounded-full gradient-violet px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_0_22px_rgba(147,51,255,0.35)]">
                Latest release
              </span>
              <span className="font-semibold text-white">v{CURRENT_VERSION}</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-violet-300" />
              <span className="text-zinc-300">Free for Windows 10 &amp; 11</span>
            </div>

            <div className="space-y-5">
              <h1 className="max-w-[760px] text-[2.75rem] font-semibold leading-[0.99] tracking-[-0.055em] text-white sm:text-6xl lg:text-[3.55rem] xl:text-[4.15rem]">
                Write, Document &amp;
                <br className="hidden sm:block" /> Publish with{' '}
                <span className="relative inline-block text-gradient-accent" style={{ WebkitTextFillColor: 'transparent' }}>
                  TypoDocs
                  <span aria-hidden="true" className="absolute -bottom-1 left-1 right-1 h-[3px] rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-blue-400 opacity-80" />
                </span>
              </h1>
              <p className="max-w-[610px] text-[15px] leading-[1.85] text-zinc-300 sm:text-base lg:text-[16px]">
                A fast, offline-first Markdown and rich-text editor. Multi-tab editing, live word counts, and every document stays a plain file on your own computer — with Urdu and right-to-left writing support.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <a
                href="/download"
                onClick={() => trackCta('home_hero_download', 'home', 'Open latest download')}
                className="btn-accent btn-lg min-h-14 justify-center px-7 shadow-[0_12px_35px_rgba(91,54,230,0.3)] transition-transform hover:-translate-y-0.5"
              >
                <Download className="h-4 w-4" />
                <span>Download latest version</span>
              </a>
              <button
                onClick={() => {
                  trackCta('home_hero_live_demo', 'home', 'Live Demo');
                  navigate('screenshots');
                }}
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-violet-300/25 bg-white/[0.045] px-7 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-violet-300/50 hover:bg-violet-500/10"
              >
                Live Demo
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
              {['Free to use', 'Open formats', 'Regular updates'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-violet-400/30 bg-violet-400/10">
                    <Check className="h-3 w-3 text-violet-300" />
                  </span>
                  {t}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Product stage: authentic Windows app screenshot with floating feature glass cards */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-3xl lg:max-w-none"
          >
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[76%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/25 shadow-[0_0_65px_rgba(139,62,255,0.18),inset_0_0_50px_rgba(139,62,255,0.08)]" />
            <div aria-hidden="true" className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.24),transparent_68%)] blur-2xl" />

            <div className="relative z-10 mx-auto w-[94%] overflow-hidden rounded-[1.35rem] border border-violet-200/25 bg-[#090d22] p-1.5 shadow-[0_0_0_1px_rgba(147,51,255,0.14),0_30px_90px_-28px_rgba(124,58,237,0.55),0_35px_80px_-38px_rgba(0,0,0,0.95)] ring-1 ring-white/[0.06] [transform:perspective(1400px)_rotateY(-3deg)_rotateX(1deg)]">
              <div className="flex items-center justify-between gap-3 rounded-t-[0.95rem] border-b border-white/[0.09] bg-gradient-to-r from-white/[0.07] to-white/[0.025] px-4 py-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md gradient-violet text-[10px] font-bold text-white">T</span>
                  <span className="truncate font-mono text-[11px] text-zinc-300">TypoDocs — Editor Workspace</span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="rounded-md border border-emerald-300/15 bg-emerald-400/10 px-2 py-1 font-mono text-[10px] text-emerald-200">Saved</span>
                  <span className="flex items-center gap-2.5 text-zinc-300" aria-label="Windows window controls">
                    <Minus className="h-3 w-3" aria-hidden="true" />
                    <Square className="h-2.5 w-2.5" aria-hidden="true" />
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </span>
              </div>
              <button
                onClick={() => onOpenScreenshot('01-editor-workspace')}
                className="group block w-full cursor-zoom-in overflow-hidden rounded-b-[0.95rem] bg-[#eaf0f8] p-1"
                aria-label="Open the full-size TypoDocs editor screenshot"
              >
                <img
                  src="/images/software/01-editor-workspace.png"
                  alt="Authentic TypoDocs Windows editor workspace with split-view document editing"
                  className="block h-auto max-h-[54vh] w-full object-contain object-center transition-transform duration-700 group-hover:scale-[1.015]"
                  loading="eager"
                  decoding="async"
                />
              </button>
            </div>

            <div className="relative z-20 -mt-3 grid grid-cols-2 gap-2.5 sm:absolute sm:-left-5 sm:top-[18%] sm:mt-0 sm:w-[158px] sm:grid-cols-1">
              <div className="flex items-center gap-2.5 rounded-xl border border-violet-300/25 bg-[#171332]/85 px-3 py-3 text-left shadow-[0_12px_35px_rgba(0,0,0,0.28)] backdrop-blur-xl">
                <WifiOff className="h-5 w-5 shrink-0 text-violet-300" />
                <span className="text-[11px] font-semibold leading-tight text-white">Offline<br />First</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-violet-300/25 bg-[#171332]/85 px-3 py-3 text-left shadow-[0_12px_35px_rgba(0,0,0,0.28)] backdrop-blur-xl">
                <FileCode className="h-5 w-5 shrink-0 text-violet-300" />
                <span className="text-[11px] font-semibold leading-tight text-white">Markdown<br />&amp; Rich Text</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-violet-300/25 bg-[#171332]/85 px-3 py-3 text-left shadow-[0_12px_35px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:hidden">
                <Feather className="h-5 w-5 shrink-0 text-violet-300" />
                <span className="text-[11px] font-semibold leading-tight text-white">Urdu &amp; RTL<br />Support</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-violet-300/25 bg-[#171332]/85 px-3 py-3 text-left shadow-[0_12px_35px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:hidden">
                <Zap className="h-5 w-5 shrink-0 text-violet-300" />
                <span className="text-[11px] font-semibold leading-tight text-white">Local Writing<br />Stats</span>
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-7 right-[4%] z-20 hidden items-center gap-2 rounded-full border border-blue-300/20 bg-[#101a38]/90 px-4 py-2 text-[11px] font-medium text-blue-100 shadow-[0_10px_30px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:inline-flex">
              <ShieldCheck className="h-4 w-4 text-blue-300" />
              Your files stay on your PC
            </div>
            <p className="mt-5 text-center font-mono text-[10px] tracking-wide text-zinc-500">A real look at the TypoDocs Windows workspace</p>
          </motion.div>
        </div>

        {/* Marquee trust strip */}
        <div className="relative border-t border-white/[0.07] bg-white/[0.02]">
          <div className="flex overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
            <div className="animate-kd-marquee flex shrink-0 items-center gap-10 pr-10">
              {[...marqueeItems, ...marqueeItems].map((item, i) => (
                <span key={i} className="inline-flex shrink-0 items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                  <span className="h-1 w-1 rounded-full bg-violet-400" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== TRUST / TECHNOLOGY ===================== */}
      <section className="border-b border-line dark:border-line-dark">
        <div className="container-site py-10 sm:py-12">
          <p className="mb-8 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-ink-mute dark:text-zinc-500">
            Built on technologies you already trust
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {trustTechnologies.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.45 }}
                className="group flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3 py-3 transition-all hover:border-accent/40 hover:shadow-card-hover dark:border-line-dark dark:bg-ink-850/60"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl gradient-violet text-white shadow-glow opacity-90 transition-opacity group-hover:opacity-100">
                  {t.icon}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-semibold text-ink dark:text-paper">{t.name}</span>
                  <span className="block truncate text-[10.5px] text-ink-mute dark:text-zinc-500">{t.detail}</span>
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= STAT BAND ========================== */}
      <section className="border-b border-line dark:border-line-dark">
        <div className="container-site grid grid-cols-2 gap-x-6 gap-y-8 py-12 lg:grid-cols-4 sm:py-14">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.5 }}
              className="min-w-0 space-y-1.5 border-l-2 border-line pl-5 dark:border-line-dark"
            >
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-4xl font-bold tracking-tight text-ink sm:text-[2.75rem] dark:text-paper">
                  {s.value}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-mute dark:text-zinc-500">{s.label}</span>
              </div>
              <p className="max-w-[220px] text-xs leading-relaxed text-ink-soft dark:text-zinc-400">{s.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================== FOUR PREMIUM FEATURE CARDS ================= */}
      <section className="border-b border-line dark:border-line-dark">
        <div className="container-site py-16 sm:py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
            <div className="max-w-2xl space-y-3">
              <p className="eyebrow text-fg-accent">Why TypoDocs</p>
              <h2 className="text-3xl tracking-[-0.025em] text-ink sm:text-4xl dark:text-paper">
                A focused editor for the writing you actually do.
              </h2>
              <p className="text-sm leading-relaxed text-ink-soft sm:text-base dark:text-zinc-400">
                No plugin stores to browse, no cloud dashboards to sign in to. {PRODUCT_NAME} keeps everything in one
                fast, native window. Write in Urdu with right-to-left (RTL) text support alongside your Markdown documents.
              </p>
            </div>
            <button
              onClick={() => {
                trackCta('home_learn_features', 'home', 'All features');
                navigate('features');
              }}
              className="btn-secondary"
            >
              All features
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featureCards.map((card, i) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
                className="card-base card-hover group relative flex flex-col space-y-3.5 overflow-hidden p-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-[linear-gradient(180deg,rgba(147,51,255,0.07),transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-2xl gradient-violet text-white shadow-glow">
                  {card.icon}
                </span>
                <h3 className="relative text-[15px] font-bold tracking-tight text-ink dark:text-paper">{card.title}</h3>
                <p className="relative text-[13px] leading-relaxed text-ink-soft dark:text-zinc-400">{card.desc}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PRODUCT SHOWCASE — modern documentation ========== */}
      <section className="overflow-hidden border-b border-line dark:border-line-dark">
        <div className="container-site py-16 sm:py-24">
          <div className="mb-12 max-w-2xl space-y-3 sm:mb-16">
            <p className="eyebrow text-fg-accent">Product showcase</p>
            <h2 className="text-3xl tracking-[-0.025em] text-ink sm:text-4xl dark:text-paper">
              A Modern Documentation Experience.
            </h2>
            <p className="text-sm leading-relaxed text-ink-soft sm:text-base dark:text-zinc-400">
              Real screens from the current Windows build — no mockups, no marketing renders.
            </p>
          </div>

          {/* Large product preview */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="group relative"
          >
            <div
              aria-hidden="true"
              className="absolute -inset-6 -z-10 rounded-[2rem] bg-violet-500/15 opacity-60 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-2xl border border-line shadow-card-elevated dark:border-line-dark">
              <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2.5 dark:border-line-dark dark:bg-white/[0.03]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-400/70" />
                </span>
                <span className="font-mono text-[11px] text-ink-mute dark:text-zinc-500">
                  {showcaseFeatures[0].kicker} — readme.md
                </span>
              </div>
              <img
                src={showcaseFeatures[0].image}
                alt={showcaseFeatures[0].alt}
                loading="lazy"
                decoding="async"
                onClick={() => onOpenScreenshot(showcaseFeatures[0].id)}
                className="h-auto w-full cursor-zoom-in bg-[#eef2f8] object-contain object-center"
              />
            </div>
          </motion.div>

          {/* Feature descriptions with real thumbnails */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {showcaseCards.map((card, i) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="card-base card-hover group overflow-hidden"
              >
                <button
                  onClick={() => onOpenScreenshot(card.id)}
                  className="relative block w-full cursor-zoom-in border-b border-line dark:border-line-dark"
                  aria-label={`Open ${card.title} screenshot`}
                >
                  <img
                    src={card.image}
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full bg-[#eef2f8] object-contain object-center"
                  />
                </button>
                <div className="space-y-1.5 p-5">
                  <h3 className="flex items-center gap-2 text-[15px] font-bold tracking-tight text-ink dark:text-paper">
                    <span className="font-mono text-[10px] tracking-[0.14em] text-ink-mute dark:text-zinc-600">
                      {String(i + 2).padStart(2, '0')}
                    </span>
                    {card.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-ink-soft dark:text-zinc-400">{card.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                trackCta('home_showcase_gallery', 'home', 'Open interface gallery');
                navigate('screenshots');
              }}
              className="btn-secondary"
            >
              View the interface gallery
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <span className="inline-flex items-center gap-2 text-sm text-ink-soft dark:text-zinc-400">
              <Sparkles className="h-4 w-4 text-fg-accent dark:text-violet-300" />
              Every preview is the shipping app
            </span>
          </div>
        </div>
      </section>

      <ReviewsSection />

      {/* ==================== SPLIT PROMO (two cards) ================== */}
      <section className="border-b border-line dark:border-line-dark">
        <div className="container-site grid gap-4 py-16 sm:py-20 lg:grid-cols-2">
          {/* Privacy — dark glass card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-950 p-8 shadow-card-elevated sm:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_80%_at_20%_0%,rgba(147,51,255,0.28),transparent_70%)]"
            />
            <div className="relative space-y-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-violet-300">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-white sm:text-[1.75rem]">
                Private software shouldn&apos;t be a luxury.
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-zinc-400">
                {PRODUCT_NAME} keeps your words on your disk. The Free plan needs no account, nothing is synced, and
                no usage data leaves your machine.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {['No account', 'No cloud', 'No app telemetry'].map((chip) => (
                  <span key={chip} className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {chip}
                  </span>
                ))}
              </div>
              <button
                onClick={() => {
                  trackCta('home_privacy_download', 'home', 'Get the free editor');
                  navigate('download');
                }}
                className="btn-accent btn-lg mt-2"
              >
                <Download className="h-4 w-4" />
                Get the free editor
              </button>
            </div>
          </motion.div>

          {/* Pro — gradient card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="gradient-violet relative overflow-hidden rounded-3xl p-8 shadow-card-elevated sm:p-10"
          >
            <div
              aria-hidden="true"
              className="bg-grid-dots pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(70%_70%_at_100%_0%,black,transparent)]"
            />
            <div className="relative space-y-4 text-white">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white">
                <Crown className="h-6 w-6" />
              </span>
              <h3 className="font-display text-2xl font-bold tracking-[-0.025em] sm:text-[1.75rem]">
                Pro tools for more demanding document workflows.
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-white/80">
                Pro adds advanced Print &amp; PDF tools, imported fonts, and image tools for $5.99/month or $47.99/year.
                Payment is handled manually and access is enabled after administrator verification.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {['$5.99/mo · $47.99/yr', 'Manual payment', 'Admin verified'].map((chip) => (
                  <span key={chip} className="rounded-full border border-white/25 bg-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white/90">
                    {chip}
                  </span>
                ))}
              </div>
              <button
                onClick={() => {
                  trackCta('home_pro_pricing', 'home', 'See pricing');
                  navigate('pricing');
                }}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-violet-700 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-violet-50"
              >
                See Free and Pro plans
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ========================= FINAL CTA =========================== */}
      <section className="container-site py-16 sm:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[2rem] border border-line bg-paper-2/60 px-6 py-16 text-center sm:px-12 sm:py-24 dark:border-line-dark dark:bg-ink-900/60"
        >
          <div aria-hidden="true" className="hero-mesh pointer-events-none absolute inset-0" />
          <div className="relative space-y-6">
            <p className="eyebrow text-fg-accent">Your next document starts here.</p>
            <h2 className="mx-auto max-w-2xl text-4xl leading-[1.02] tracking-[-0.03em] text-ink sm:text-6xl dark:text-paper">
              Ready to write?
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-soft sm:text-base dark:text-zinc-400">
              Download the installer, open a document, and start writing. That is the whole setup.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
              <a
                href="/download"
                onClick={() => trackCta('home_final_download', 'home', `Open latest ${PRODUCT_NAME} download`)}
                className="btn-download"
              >
                <Download className="h-5 w-5" />
                <span>Download latest version</span>
              </a>
              <button
                onClick={() => {
                  trackCta('home_final_pricing', 'home', 'See pricing');
                  navigate('pricing');
                }}
                className="btn-secondary btn-lg"
              >
                See Free and Pro plans
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 font-mono text-[11px] uppercase tracking-wider text-ink-mute dark:text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-fg-positive" /> {DOWNLOAD_FILE_SIZE} installer
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-fg-positive" /> Windows 10 &amp; 11
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-fg-positive" /> No account required
              </span>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
};