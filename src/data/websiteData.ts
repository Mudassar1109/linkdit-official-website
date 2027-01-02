import {
  ScreenshotItem,
  FeatureCategory,
  DownloadOption,
  DocArticle,
  ChangelogItem,
  FAQItem,
} from '../types';
import { CURRENT_VERSION, CURRENT_VERSION_LABEL, DOWNLOAD_FILENAME, DOWNLOAD_FILE_SIZE, DOWNLOAD_SHA256 } from '../config';

export {
  DOMAIN_NAME,
  SITE_URL,
  APP_NAME,
  PRODUCT_NAME,
  TAGLINE,
  BRAND_DESCRIPTION,
  CURRENT_VERSION,
  CURRENT_VERSION_LABEL,
  DOWNLOAD_FILENAME,
  DOWNLOAD_FILE_SIZE,
  DOWNLOAD_SHA256,
  DOWNLOAD_PATH,
} from '../config';

// Product screenshots supplied for the TypoDocs website gallery.
export const SCREENSHOTS: ScreenshotItem[] = [
  {
    id: '01-editor-workspace',
    filename: '01-editor-workspace.png',
    imageSrc: '/images/software/01-editor-workspace.png',
    title: 'Editor Workspace',
    category: 'Interface',
    description: 'See TypoDocs’ split editor, formatting toolbar, document tabs, and writing canvas.',
    sceneTone: 'light',
    mockContent: { title: 'Editor Workspace', subtext: 'See TypoDocs’ split editor, formatting toolbar, document tabs, and writing canvas.', details: [] },
  },
  {
    id: '02-themes-vip',
    filename: '02-vip-themes.png',
    imageSrc: '/images/software/02-vip-themes.png',
    title: 'VIP Workspace Themes',
    category: 'Themes',
    description: 'Browse premium workspace designs and theme options in TypoDocs settings.',
    sceneTone: 'light',
    mockContent: { title: 'VIP Workspace Themes', subtext: 'Browse premium workspace designs and theme options in TypoDocs settings.', details: [] },
  },
  {
    id: '03-page-setup',
    filename: '03-page-setup.png',
    imageSrc: '/images/software/03-page-setup.png',
    title: 'Page Setup',
    category: 'Tools',
    description: 'Set paper size, orientation, margins, headers, footers, and printed page numbers.',
    sceneTone: 'light',
    mockContent: { title: 'Page Setup', subtext: 'Set paper size, orientation, margins, headers, footers, and printed page numbers.', details: [] },
  },
  {
    id: '04-pro-tools',
    filename: '04-pro-tools.png',
    imageSrc: '/images/software/04-pro-tools.png',
    title: 'Pro Workspace Tools',
    category: 'Tools',
    description: 'Compare documents, start from premium templates, process batches, view analytics, and export.',
    sceneTone: 'light',
    mockContent: { title: 'Pro Workspace Tools', subtext: 'Compare documents, start from premium templates, process batches, view analytics, and export.', details: [] },
  },
  {
    id: '05-plan-entitlements',
    filename: '05-plan-entitlements.png',
    imageSrc: '/images/software/05-plan-entitlements.png',
    title: 'Plan & Entitlements',
    category: 'Interface',
    description: 'Review the current Pro plan, paid plans, and included feature entitlements.',
    sceneTone: 'light',
    mockContent: { title: 'Plan & Entitlements', subtext: 'Review the current Pro plan, paid plans, and included feature entitlements.', details: [] },
  },
  {
    id: '06-document-templates',
    filename: '06-document-templates.png',
    imageSrc: '/images/software/06-document-templates.png',
    title: 'Document Templates',
    category: 'Tools',
    description: 'Start with a blank page or browse resume, letter, invoice, report, and other templates.',
    sceneTone: 'light',
    mockContent: { title: 'Document Templates', subtext: 'Start with a blank page or browse resume, letter, invoice, report, and other templates.', details: [] },
  },
];

export const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: 'text-editing',
    title: 'Core Editing',
    description: 'A fast editor for plain text, Markdown, and rich-text documents.',
    iconName: 'FileText',
    features: [
      { name: 'Capture & Share Your Notes', description: 'Capture the visible editor area, preview it, save it as a PNG, or copy it to your clipboard. Runs locally — no AI, cloud, or account.' },
      { name: 'Multiple Tabs', description: 'Keep many documents open at once and switch instantly between them. Unsaved tabs are clearly marked.' },
      { name: 'Markdown & Plain Text', description: 'Open and edit .md and .txt documents that stay on your machine in open formats.' },
      { name: 'Rich Text Workspace', description: 'A rich-text surface for headings, bold, emphasis, tables, task lists, quotes, links, and images.' },
      { name: 'Code & Config Files', description: 'Open .js, .ts, .py, .html, .css, .sql, .yaml, .json, and .log files and edit them as plain text alongside your documents.' },
      { name: 'Search & Replace', description: 'Basic find and replace in the active document with match navigation. Replace All is best used in plain-text documents.' },
      { name: 'Document Outline', description: 'A headings outline panel lets you jump around a long document without scrolling.' },
      { name: 'Undo & Redo', description: 'Rely on dependable undo/redo history while you draft, restructure, or experiment.' },
      { name: 'RTL & Multilingual Text', description: 'Layout prepared for right-to-left scripts such as Arabic and Urdu.' },
    ],
  },
  {
    id: 'writing',
    title: 'Distraction-Free Writing',
    description: 'Writer-focused controls that keep you on the page, not in the settings.',
    iconName: 'PenTool',
    features: [
      { name: 'Live Word Count', description: 'Word and character counts update on every keystroke in the status bar.' },
      { name: 'Quiet Status Bar', description: 'Document mode, word count, and character count — without notification noise.' },
      { name: 'Per-Document Mode', description: 'Choose plain text or rich text for each open document, not the whole app.' },
      { name: 'Command Palette', description: 'A keyboard-first command palette for actions like new file, open, search, settings, and themes.' },
      { name: 'Clean Typography', description: 'Readable line heights and spacing tuned for long writing sessions.' },
    ],
  },
  {
    id: 'organization',
    title: 'Files & Navigation',
    description: 'A simple sidebar that keeps your documents easy to find, organize, and reopen.',
    iconName: 'Sliders',
    features: [
      { name: 'Files & Recent', description: 'The sidebar lists recent documents so a draft you worked on yesterday is one click away.' },
      { name: 'Bookmarks & Pinned', description: 'Pin the files you use most, or bookmark a position inside a document, for instant access.' },
      { name: 'Native Open / Save', description: 'Open and save through standard Windows file dialogs, so files live exactly where you put them.' },
      { name: 'Trash', description: 'Deleted documents go to a local Trash where you can restore them or empty it.' },
    ],
  },
  {
    id: 'control',
    title: 'Save & Recovery',
    description: 'Local save tooling designed to keep work on disk.',
    iconName: 'FileText',
    features: [
      { name: 'Auto Save', description: 'Writes changes through the same save pipeline as manual Save after a configurable idle delay.' },
      { name: 'Save Status', description: 'The status bar reports Saving, Saved, Auto-save failed, and Auto Save off.' },
      { name: 'Recovery Workspace', description: 'Local recovery support after an unexpected shutdown, with no cloud or account dependency.' },
    ],
  },
  {
    id: 'themes',
    title: 'Themes',
    description: 'Six themes and six accent colors for light and dark writing.',
    iconName: 'Palette',
    features: [
      { name: 'Six Themes', description: 'Choose from six built-in themes, including warm light and dark palettes for long sessions.' },
      { name: 'Six Accents', description: 'Pair a theme with one of six accent colors for focus and highlights.' },
      { name: 'Consistent Canvas', description: 'Editor, tabs, sidebar, and status bar share one design language across themes.' },
    ],
  },
  {
    id: 'performance',
    title: 'Performance & Footprint',
    description: 'A lean native app without Electron-scale overhead.',
    iconName: 'Zap',
    features: [
      { name: 'Native Windows App', description: 'Built with Tauri — a small Rust core driving the WebView2-rendered interface.' },
      { name: 'Small Installer', description: `The current Windows setup package is ${DOWNLOAD_FILE_SIZE}.` },
      { name: 'No Background Services', description: 'Nothing runs in the background and nothing phones home when you are not using it.' },
      { name: 'Works Offline', description: 'Launch, write, and save with no internet connection at all.' },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy & Ownership',
    description: 'Your documents belong to you. TypoDocs keeps them on your disk.',
    iconName: 'Shield',
    features: [
      { name: 'Local Files Only', description: 'Documents are stored as files on your computer. There is no cloud vault or forced sync.' },
      { name: 'Free Plan: No Account', description: 'Install, open, and write with no sign-up or profile. Pro will require an account only when it launches.' },
      { name: 'No Telemetry', description: 'The app contains no analytics, error trackers, or background usage reporting.' },
      { name: 'Open Formats', description: 'Plain text and Markdown files you can open with any other tool, now or years from now.' },
    ],
  },
];

export const DOWNLOAD_OPTIONS: DownloadOption[] = [
  {
    id: 'exe',
    title: 'Windows Setup (.exe)',
    filename: DOWNLOAD_FILENAME,
    downloadUrl: 'https://github.com/Mudassar1109/linkdit-pad/releases/latest/download/TypoDocs_0.1.5_x64-setup.exe',
    format: '.exe',
    version: CURRENT_VERSION_LABEL,
    releaseDate: 'December 2026',
    fileSize: DOWNLOAD_FILE_SIZE,
    sha256: DOWNLOAD_SHA256,
    requirements: 'Windows 10 / 11 (64-bit)',
    isAvailable: true,
    isCurrent: true,
    type: 'Installer',
    tagline: 'The current release. A standard per-machine setup wizard for individual users and workstations.',
  },
  {
    id: 'msi',
    title: 'Enterprise MSI',
    filename: 'TypoDocs_0.1.5_x64_en-US.msi',
    downloadUrl: 'https://github.com/Mudassar1109/linkdit-pad/releases/latest/download/TypoDocs_0.1.4_x64_en-US.msi',
    format: '.msi',
    version: CURRENT_VERSION_LABEL,
    releaseDate: 'December 2026',
    fileSize: '5.44 MB',
    sha256: '404FF107DB71C66F8A6BBEAB415952C71E2E76F99D05379322FE302C6B297F14',
    requirements: 'Windows 10 / 11 (64-bit)',
    isAvailable: true,
    type: 'Enterprise MSI',
    tagline: 'Windows Installer (MSI) package for system administrators and enterprise deployment.',
  },
  {
    id: 'legacy-setup',
    title: 'Windows Setup — Legacy (v1.0.0)',
    filename: 'LinkDit-Pad-Setup.exe',
    format: '.exe',
    version: 'v1.0.0',
    releaseDate: 'July 2026',
    fileSize: '2.10 MB',
    sha256: '32e8119b8d9bee6942cc368714dc90992c1c3611b64a2e13d8df8a45529e8cdc',
    requirements: 'Windows 10/11 (64-bit)',
    isAvailable: true,
    type: 'Installer',
    tagline: 'The earlier setup wizard, kept for anyone who needs to reinstall the previous build.',
    note: `Legacy release — it predates the current v${CURRENT_VERSION_LABEL} build. New installs should use the v${CURRENT_VERSION_LABEL} setup (.exe).`,
  },
];

export const DOC_ARTICLES: DocArticle[] = [
  {
    id: 'getting-started',
    categoryId: 'overview',
    categoryName: 'Getting Started',
    title: 'Quick Start & Interface Guide',
    description: 'Meet the workspace and write your first document in less than a minute.',
    lastUpdated: '2026-07',
    readTime: '3 min read',
    content: `
# Getting Started with TypoDocs

TypoDocs is a desktop editor for Windows that keeps words on your disk and
nothing else. The Free plan needs no account, uses no cloud storage, and runs
nothing in the background.

## The workspace

- **Tab bar** (top) — every open document is a tab. Unsaved changes are marked
  with a small dot.
- **Sidebar** (left) — recent files, pinned documents, search, and settings.
- **Editor** (center) — where you write.
- **Status bar** (bottom) — live word and character counts, plus the current
  editing mode.

## Write your first document

1. Open TypoDocs.
2. Start typing — a new tab is ready immediately.
3. Use the status bar to follow your word count as you go.

## Open and save

Use the standard open and save dialogs (Ctrl+O / Ctrl+S on Windows) to work
with plain \`.md\` and \`.txt\` files that live wherever you keep them.
    `,
  },
  {
    id: 'markdown-guide',
    categoryId: 'editing',
    categoryName: 'Editing & Formatting',
    title: 'Markdown & Plain Text',
    description: 'Use the formatted editor for Markdown-style documents, or keep a file as plain text.',
    lastUpdated: '2026-10',
    readTime: '4 min read',
    content: `
# Markdown-Style Editing in TypoDocs

TypoDocs uses a formatted editing canvas rather than a raw Markdown source
view. You apply formatting with the toolbar or keyboard shortcuts, and the
document is edited as rendered text.

## Formatting you can apply

- **Bold** and *italic* text.
- Headings from level 1 to 6.
- Bulleted and numbered lists, including checkbox task lists.
- Tables with editable cells.
- Block quotes and inline code.
- Links and images.

## Plain text

TypoDocs opens \`.txt\` files as-is. What you type is what is saved — no
hidden formatting, no surprise encoding changes. If you need to read or edit
raw Markdown source line by line, use a source-code editor.
    `,
  },
  {
    id: 'rich-text-guide',
    categoryId: 'editing',
    categoryName: 'Editing & Formatting',
    title: 'Rich Text Formatting',
    description: 'Tables, task lists, highlights, and links without touching Markdown.',
    lastUpdated: '2026-07',
    readTime: '4 min read',
    content: `
# Rich Text Formatting

Switch a document to rich text to format with a toolbar instead of syntax.

## What you can format

- Heading levels for structure.
- Bold, italic, underline, and highlighted text.
- Bulleted and numbered lists, including task lists with checkboxes.
- Tables with editable cells.
- Text alignment, plus subscript and superscript.
- Links and images.

## When to choose which mode

Use **Markdown** when you want portable, version-control-friendly source.
Use **Rich text** when a document benefits from a live formatted canvas.
Each document remembers its own mode.
    `,
  },
  {
    id: 'themes',
    categoryId: 'customization',
    categoryName: 'Themes & Customization',
    title: 'Light & Dark Themes',
    description: 'Choose from six themes and six accent colors in Settings.',
    lastUpdated: '2026-10',
    readTime: '2 min read',
    content: `
# Themes and Accents

TypoDocs ships with six themes and six accent colors built around the same
layout, including light and dark palettes for daytime and evening writing.

Both the theme and the accent are designed to be easy on the eyes during long
sessions. Switch them anywhere from **Settings** in the sidebar.
    `,
  },
];

export const CHANGELOG_ITEMS: ChangelogItem[] = [
  {
    version: CURRENT_VERSION,
    date: 'December 2026',
    title: 'Current release',
    summary: 'TypoDocs v0.1.5 adds voice typing, Roman Urdu output options, tighter local file access controls, and more reliable save handling.',
    badge: 'Current',
    status: 'current',
    highlights: [
      'Added voice typing with language and output-format controls.',
      'Added a best-effort Urdu-to-Roman-Urdu output option.',
      'Hardened native file access with scoped filesystem permissions.',
      'Improved save reliability so a failed save keeps the unsaved tab open.',
      'Refined sidebar and toolbar controls, including moving search, replace, and bookmarks into Tools.',
    ],
    featuresAdded: [
      'Voice typing control in the editor toolbar.',
      'Roman Urdu transliteration for supported voice-typing output.',
    ],
    improvements: [
      'Removed unrestricted filesystem scopes and enforced scoped access in native document commands.',
      'Refined the editor sidebar and toolbar controls.',
    ],
    bugFixes: [
      'Keep unsaved tabs open when a save operation fails.',
      'Report save success before closing tabs.',
    ],
  },
  {
    version: '0.1.4',
    date: 'December 2026',
    title: 'Previous release',
    summary: 'TypoDocs v0.1.4 completed Windows validation and fixed paragraph formatting and Focus Mode writing width issues.',
    badge: 'Previous',
    status: 'previous',
    highlights: [
      'Completed Windows validation for the v0.1.4 release.',
      'Fixed isolated paragraph alignment and list formatting.',
      'Fixed the Focus Mode writing width.',
    ],
    featuresAdded: [],
    improvements: [
      'Validated the Windows release build and installer assets.',
    ],
    bugFixes: [
      'Kept paragraph alignment and list-formatting changes scoped to selected content.',
      'Corrected writing width behavior in Focus Mode.',
    ],
  },
  {
    version: '0.1.3',
    date: 'December 2026',
    title: 'Previous release',
    summary: 'TypoDocs v0.1.3 introduced screenshot capture, more dependable Auto Save, Urdu Nastaliq font support, and improved Print & PDF output. It was superseded by v0.1.4.',
    badge: 'Previous',
    status: 'previous',
    highlights: [
      'Capture Screenshot — capture the visible document area or the entire document, preview it, save it as PNG, or copy it to the clipboard',
      'Improved Auto Save reliability',
      'Automatic saving now writes changes through the real document save pipeline',
      'Clear save status feedback: Saving, Saved, Auto-save failed, and Auto Save off',
      'Improved save handling for focused split-editor panes',
      'Preserved .ldp document support and offline/local-first workflow',
      'Urdu Nastaliq typography with a bundled Noto Nastaliq Urdu font, plus custom font import',
      'Reliable Print & PDF output that preserves your selected and imported fonts',
    ],
    featuresAdded: [
      'Capture Screenshot: snapshot the visible editor area or the entire document, preview the result, save it as a PNG, or copy it straight to the clipboard',
      'Screenshot capture works entirely on your machine — no AI, no cloud upload, no account or login required',
      'Dependable Auto Save that writes to the document file on disk after a configurable idle delay',
      'Auto Save shares the exact save pipeline as File > Save for identical output (.ldp serialization included)',
      'Status bar Auto Save indicator: Saving, Saved, Auto-save failed, and Auto Save off',
      'Auto Save follows the focused pane in split-editor view',
      'Import custom fonts (TTF/OTF) and use them in the editor and in printed output',
      'Urdu Nastaliq support: ship a bundled Noto Nastaliq Urdu font and apply the Nastaliq stack to Urdu text',
      'Multipage Print & PDF export with correct page margins, multi-column pagination, and N-up sheet layouts',
    ],
    improvements: [
      'Serialized write queue prevents manual Save and Auto Save from ever overlapping on the same file',
      'Retired the legacy, unused localStorage auto-save drafts',
    ],
    bugFixes: [
      'Fixed Auto Save reliability for documents with unsaved changes',
      'Fixed selected and imported fonts (including Urdu Nastaliq) falling back to a default font in Print Preview and exported PDFs',
      'Fixed print pagination, per-page margins, and N-up page grouping',
    ],
  },
  {
    version: '0.1.1',
    date: 'September 2026',
    title: 'Previous release',
    summary: `The previous release of TypoDocs: the rebuilt, offline-first Markdown and rich-text editor for Windows 10 and 11. Version numbering restarted from 0.1 when the product line was rebuilt on a new codebase.`,
    badge: 'Previous',
    status: 'previous',
    highlights: [
      'Multi-tab editor with dirty-state indicators',
      'Markdown / plain text and rich text (tables, task lists, highlights, links)',
      'Sidebar with files, recent, bookmarks, search, and settings',
      'Search & replace and local Trash',
      'Local files only — Free plan needs no account; no telemetry, no cloud',
    ],
    featuresAdded: [
      'Tabbed document workspace with dirty-state indicators',
      'Per-document switching between Markdown / plain text and rich text',
      'Basic search and replace in the active document',
      'Local Trash with restore and empty actions',
      'Document outline panel',
      'Command palette for keyboard-first actions',
      'Bookmarks and pinned documents in the sidebar',
      'Live word and character counts in the status bar',
      'Light and dark themes',
      'SQLite-backed local index for documents and recent files',
      'RTL (Arabic / Urdu) layout readiness',
    ],
    improvements: [
      'Rebuilt from scratch on a new codebase with a smaller footprint',
    ],
    bugFixes: [],
  },
  {
    version: '1.0.0',
    date: 'July 22, 2026',
    title: 'Legacy release',
    summary: 'An earlier release of TypoDocs built on the previous codebase. It is superseded by the rebuilt v' + CURRENT_VERSION_LABEL + '.',
    badge: 'Legacy',
    status: 'legacy',
    highlights: [
      'Belongs to the previous TypoDocs codebase',
      'Superseded by the current v' + CURRENT_VERSION_LABEL + ' release',
    ],
    featuresAdded: [],
    improvements: ['Replaced by the rebuilt v' + CURRENT_VERSION_LABEL + ' product line'],
    bugFixes: [],
  },
  {
    version: '0.9.5',
    date: 'June 15, 2026',
    title: 'Legacy beta',
    summary: 'A beta of the original TypoDocs concept. Superseded by the current v' + CURRENT_VERSION_LABEL + ' release.',
    badge: 'Legacy',
    status: 'legacy',
    highlights: [
      'Early beta of the original product concept',
      'Superseded by the current v' + CURRENT_VERSION_LABEL + ' release',
    ],
    featuresAdded: [],
    improvements: ['Replaced by the rebuilt v' + CURRENT_VERSION_LABEL + ' product line'],
    bugFixes: [],
  },
];

export const FAQS: FAQItem[] = [
  {
    category: 'General',
    question: 'What is TypoDocs?',
    answer: 'TypoDocs is a desktop Markdown and rich-text editor for Windows 10 and 11. It is tabbed, fast, works fully offline, and keeps every document as a normal file on your own computer.',
  },
  {
    category: 'Privacy',
    question: 'Does TypoDocs track or log my writing?',
    answer: 'No. The desktop application has no analytics, no error trackers, and no background usage reporting. Documents are stored as files on your local drive and are never uploaded.',
  },
  {
    category: 'Licensing',
    question: 'Is TypoDocs free to use?',
    answer: 'The Free plan is free to download and use for personal, academic, and commercial writing. It requires no account. Pro is available at $5.99/month or $47.99/year through manual payment and administrator verification; access is not activated automatically.',
  },
  {
    category: 'Licensing',
    question: 'Is there a Pro plan?',
    answer: 'Pro is available through manual payment and administrator verification. It adds advanced Print & PDF tools, imported fonts, image tools, and Pro updates while subscribed. Payment is not processed automatically; see the Pricing page for current prices and payment steps.',
  },
  {
    category: 'Installation',
    question: 'Does TypoDocs need an internet connection?',
    answer: 'No. Install it once, and it runs entirely offline. There is no cloud dependency, no login for the Free plan, and nothing waiting for a connection.',
  },
  {
    category: 'Installation',
    question: 'Which installer should I choose?',
    answer: `Use the current Windows Setup (.exe), v${CURRENT_VERSION_LABEL}, for everyone. The current Enterprise MSI is also v${CURRENT_VERSION_LABEL}. The older Setup.exe is a v1.0.0 legacy build kept for reinstallation only. New installs should use the current setup. A Microsoft Store-style MSIX package is not published yet.`,
  },
  {
    category: 'Features',
    question: 'Can I write both Markdown and rich text?',
    answer: 'Yes. Each document can run in a plain-text mode or a formatted rich-text mode, with headings, tables, task lists, highlights, links, and images. The formatted editor is not a raw Markdown source view.',
  },
  {
    category: 'General',
    question: 'Where can I get support or request a feature?',
    answer: 'Open the Support page or browse the documentation for questions and feature requests.',
  },
];
