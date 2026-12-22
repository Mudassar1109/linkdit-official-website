import React from 'react';
import { Download, ArrowRight, BookOpen, Languages, FileText } from 'lucide-react';
import type { PageId } from '../types';
import { DOWNLOAD_PATH } from '../config';

type ArticleKey = 'markdown-editor' | 'markdown-formatting-guide' | 'urdu-writing-guide';
const articles: Record<ArticleKey, { eyebrow: string; title: string; intro: string; readTime: string; sections: { heading: string; paragraphs?: string[]; bullets?: string[]; code?: string }[] }> = {
  'markdown-editor': {
    eyebrow: 'Markdown editor for Windows', title: 'A Practical Markdown and Rich-Text Editor for Windows', readTime: '5 min read',
    intro: 'Write structured documents in a clean desktop workspace. TypoDocs combines Markdown-style document workflows, plain-text files, and a formatted rich-text canvas in one offline-first Windows application.',
    sections: [
      { heading: 'What is a Markdown editor?', paragraphs: ['Markdown is a lightweight way to structure writing with headings, lists, links, quotations, and code. A Markdown editor helps you create documents that remain readable and portable.', 'Some editors focus on raw Markdown syntax. Others provide a formatted canvas and let you apply structure through a toolbar or keyboard shortcuts. Know which workflow an app supports before choosing it.'] },
      { heading: 'How TypoDocs handles Markdown-style writing', paragraphs: ['TypoDocs is a Windows desktop editor with separate plain-text and rich-text document modes. Its formatted workspace supports headings, bold and italic text, bulleted and numbered lists, task lists, tables, block quotes, inline code, links, and images.', 'The formatted canvas is not a raw Markdown source editor. If your workflow requires editing Markdown punctuation character by character, choose a source-focused editor. If you prefer applying structure in a live formatted workspace and keeping files locally, TypoDocs may fit.'] },
      { heading: 'Why work with local documents?', paragraphs: ['Local files are easy to back up, move, and open with other applications. TypoDocs keeps documents on your computer instead of requiring a cloud document vault. The Free plan can be used without creating an account, and writing works offline after installation.'], bullets: ['Open and save plain-text and Markdown-related files through Windows file dialogs.', 'Keep multiple documents open in tabs.', 'Use live word and character counts while drafting.', 'Choose a light or dark workspace theme.', 'Use search, replace, bookmarks, and a document outline.'] },
      { heading: 'Who may benefit from TypoDocs?', paragraphs: ['Students organizing notes, writers drafting structured documents, and developers keeping lightweight notes or project documentation may value a focused local editor. The best fit depends on whether you need a formatted writing canvas or a raw Markdown source workflow.'] },
      { heading: 'Try TypoDocs on Windows', paragraphs: ['The Free Windows version is available without an account or payment. Review the installation guide on the download page before installing, and keep your documents in folders you can back up.'] }
    ]
  },
  'markdown-formatting-guide': {
    eyebrow: 'Markdown tutorial', title: 'Markdown Formatting Guide: Headings, Lists, Links and Code', readTime: '7 min read',
    intro: 'Learn the common Markdown building blocks used in notes, README files, technical documentation, and structured writing. This guide explains portable syntax and clarifies how the TypoDocs formatted canvas differs from a raw-source editor.',
    sections: [
      { heading: 'Start with headings', paragraphs: ['Headings divide a long document into scannable sections. In standard Markdown, a hash sign marks a heading level. Use one main heading, then organize related topics under smaller headings.'], code: '# Main title\n## Section\n### Subsection' },
      { heading: 'Emphasis and inline code', paragraphs: ['Use emphasis sparingly to draw attention to key terms. Inline code is useful for filenames, commands, variables, and short technical references.'], code: '**Important text**\n*Emphasized text*\n\u0060config.json\u0060' },
      { heading: 'Create unordered and ordered lists', paragraphs: ['Lists make procedures and grouped ideas easier to scan. Use unordered lists when order does not matter and numbered lists when sequence matters.'], code: '- First item\n- Second item\n\n1. First step\n2. Second step' },
      { heading: 'Add links and quotations', paragraphs: ['Links connect readers to source material or related documentation. Block quotes distinguish referenced passages from your own explanation.'], code: '[Documentation](https://example.com)\n\n> A quoted passage goes here.' },
      { heading: 'Include code blocks', paragraphs: ['Fenced code blocks preserve spacing and make examples easier to read. Add a language label after the opening fence when your Markdown renderer supports syntax highlighting.'], code: '\u0060\u0060\u0060js\nconst message = "Hello, world";\nconsole.log(message);\n\u0060\u0060\u0060' },
      { heading: 'How to use these concepts in TypoDocs', paragraphs: ['TypoDocs provides a formatted editing canvas for headings, emphasis, lists, tables, quotes, inline code, links, and images. Apply formatting with the editor controls rather than treating the canvas as a raw Markdown source view. For exact source-level Markdown editing, use a dedicated source editor.', 'For a quick start, open TypoDocs, create a document, choose the appropriate document mode, and use the formatting toolbar to structure your content. Save the file to a folder you control.'] },
      { heading: 'A simple document checklist', bullets: ['Use one clear title and a logical heading hierarchy.', 'Keep paragraphs focused on one idea.', 'Use numbered lists for ordered instructions.', 'Use code formatting for filenames and technical tokens.', 'Add descriptive link text instead of unexplained URLs.', 'Save and back up the original document file.'] }
    ]
  },
  'urdu-writing-guide': {
    eyebrow: 'Urdu writing on Windows', title: 'Urdu Writing and Mixed Urdu-English Documents in TypoDocs', readTime: '5 min read',
    intro: 'اردو نوٹس، مضامین اور اردو + English documentation کو ایک منظم desktop workspace میں لکھنے کے لیے یہ رہنمائی استعمال کریں۔ TypoDocs میں اردو اور دائیں سے بائیں (RTL) تحریر کے لیے بنیادی سپورٹ موجود ہے۔',
    sections: [
      { heading: 'اردو میں لکھنے سے پہلے', paragraphs: ['اپنے Windows میں Urdu keyboard فعال کریں اور ایسا فونٹ منتخب کریں جو اردو حروف کو درست انداز میں دکھا سکے۔ TypoDocs کے موجودہ ریلیز میں Noto Nastaliq Urdu فونٹ شامل ہے۔', 'اگر آپ اردو اور English ایک ہی document میں لکھ رہے ہیں تو ہر پیراگراف کی سمت اور punctuation کو محفوظ رکھنے کے لیے document دوبارہ کھول کر بھی چیک کریں۔'] },
      { heading: 'اردو اور English کو ایک document میں منظم کریں', paragraphs: ['اردو متن کو دائیں سے بائیں پڑھا جاتا ہے، جبکہ English اور code عموماً بائیں سے دائیں ہوتے ہیں۔ دونوں زبانوں کو ایک ہی پیراگراف میں ملانے کے بجائے الگ جملوں یا واضح حصوں میں رکھنا اکثر زیادہ قابلِ مطالعہ نتیجہ دیتا ہے۔', 'Technical terms، filenames، URLs اور code کو الگ inline segments یا code formatting میں رکھیں تاکہ mixed-direction متن پڑھنے میں آسان رہے۔'], bullets: ['اردو عنوانات کے لیے واضح heading hierarchy استعمال کریں۔', 'English filenames اور commands کو اصل spelling میں لکھیں۔', 'URLs کو الگ link کے طور پر شامل کریں۔', 'Lists کو مختصر رکھیں تاکہ RTL ترتیب واضح رہے۔', 'PDF یا print کرنے سے پہلے output کا جائزہ لیں۔'] },
      { heading: 'TypoDocs میں اردو لکھنے کا workflow', paragraphs: ['TypoDocs کھولیں، نیا document بنائیں، Windows Urdu keyboard سے متن لکھیں اور formatting toolbar سے headings، bold، lists یا tables لگائیں۔ App میں local save اور Auto Save کی سہولت موجود ہے؛ اہم کام کا backup بھی رکھیں۔', 'TypoDocs کا formatted editor raw Markdown source editor نہیں ہے۔ یہ toolbar کے ذریعے formatted writing کے لیے بنایا گیا ہے، جبکہ plain-text mode الگ دستیاب ہے۔'] },
      { heading: 'طلبہ، writers اور developers کے لیے استعمال', paragraphs: ['طلبہ lecture notes اور assignments منظم کر سکتے ہیں۔ Writers مضامین اور drafts بنا سکتے ہیں۔ Developers Urdu explanations کے ساتھ English code references یا project notes محفوظ کر سکتے ہیں۔ Final file کو دوبارہ کھول کر formatting verify کریں۔'] },
      { heading: 'اکثر پوچھے جانے والے سوالات', paragraphs: ['کیا TypoDocs offline کام کرتا ہے؟ جی ہاں، installation کے بعد بنیادی writing اور local saving کے لیے internet ضروری نہیں۔', 'کیا Urdu Nastaliq font موجود ہے؟ موجودہ desktop release میں Noto Nastaliq Urdu bundled ہے۔', 'کیا TypoDocs مکمل raw Markdown editor ہے؟ نہیں، اس کا formatted canvas toolbar-based ہے؛ plain-text mode الگ دستیاب ہے۔'] }
    ]
  }
};

export const SEOResourcePage: React.FC<{ pageId: ArticleKey; navigate: (page: PageId) => void }> = ({ pageId, navigate }) => {
  const article = articles[pageId];
  const isUrdu = pageId === 'urdu-writing-guide';
  return <article className="border-t border-line dark:border-line-dark">
    <div className="container-site max-w-4xl py-12 sm:py-16">
      <div className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-fg-accent">
        {isUrdu ? <Languages className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}<span>{article.eyebrow}</span><span className="text-ink-mute">· {article.readTime}</span>
      </div>
      <header className="max-w-3xl space-y-5">
        <h1 dir={isUrdu ? 'rtl' : undefined} className="font-display text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-ink dark:text-paper sm:text-5xl">{article.title}</h1>
        <p dir={isUrdu ? 'rtl' : undefined} className="text-lg leading-relaxed text-ink-soft dark:text-paper/70">{article.intro}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href={DOWNLOAD_PATH} className="btn-accent btn-lg"><Download className="h-4 w-4" /> Download TypoDocs</a>
          <a href="/docs" onClick={e => { e.preventDefault(); navigate('docs'); }} className="btn-secondary btn-lg"><FileText className="h-4 w-4" /> Browse documentation</a>
        </div>
      </header>
      <div className="my-10 h-px bg-line dark:bg-line-dark" />
      <div className="space-y-9">
        {article.sections.map(section => <section key={section.heading} dir={isUrdu ? 'rtl' : undefined} className="space-y-4">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink dark:text-paper">{section.heading}</h2>
          {section.paragraphs?.map((p, i) => <p key={i} className="text-[15px] leading-8 text-ink-soft dark:text-paper/70">{p}</p>)}
          {section.bullets && <ul className="list-disc space-y-2 pl-6 text-[15px] leading-7 text-ink-soft dark:text-paper/70">{section.bullets.map(item => <li key={item}>{item}</li>)}</ul>}
          {section.code && <pre dir="ltr" className="overflow-x-auto rounded-2xl border border-line bg-surface-2 p-5 text-sm leading-7 text-ink dark:border-line-dark dark:bg-ink-900 dark:text-paper"><code>{section.code}</code></pre>}
        </section>)}
      </div>
      <aside className="mt-12 rounded-3xl border border-line bg-surface p-6 dark:border-line-dark dark:bg-ink-900 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fg-accent">Continue with TypoDocs</p>
        <h2 className="mt-3 font-display text-2xl font-bold text-ink dark:text-paper">Put your next document on a local workspace.</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft dark:text-paper/65">Explore the editor, review the Windows installation steps, and keep your writing in files you control.</p>
        <a href={DOWNLOAD_PATH} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-fg-accent hover:underline">Download the Free Windows app <ArrowRight className="h-4 w-4" /></a>
      </aside>
      <nav aria-label="Related guides" className="mt-10 border-t border-line pt-6 dark:border-line-dark">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-mute">Related guides</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-fg-accent">
          {(['markdown-editor', 'markdown-formatting-guide', 'urdu-writing-guide'] as ArticleKey[]).filter(id => id !== pageId).map(id => <a key={id} href={`/${id}`} className="hover:underline">{articles[id].title}</a>)}
        </div>
      </nav>
    </div>
  </article>;
};
export default SEOResourcePage;
