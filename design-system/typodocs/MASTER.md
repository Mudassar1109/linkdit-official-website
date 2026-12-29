# TypoDocs Design System — UI/UX Pro Max Baseline

> Status: design guidance only. This document does not authorize a visual redesign, component replacement, font swap, theme change, or production deployment.

## 1. Product classification and source basis

TypoDocs is a desktop-first Notes & Writing App with a companion SaaS marketing website. The desktop application is a Tauri 2 + React + TypeScript product; the website is React + TypeScript + Vite.

This baseline adapts the public UI/UX Pro Max design intelligence for the actual TypoDocs product. Upstream source inspected on 2026-12-29:
- Repository: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Source commit: c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6
- Product category: Notes & Writing App
- Recommended product direction: Minimalism & Swiss Style + Flat Design
- Recommended page pattern: Minimal & Direct
- UX emphasis: clarity, speed, keyboard shortcuts, typography-first editing, distraction-free writing.

The upstream product dataset also identifies folder/tag organization, full-text search, Markdown/rich-text switching, cloud sync, zen mode, and command palettes as relevant product considerations. These are design considerations, not authorization to add or remove product features.

## 2. Existing TypoDocs visual identity — preserve

The current website source defines an established warm editorial SaaS identity ("Aurora"). Preserve these existing tokens and approved layouts unless a separate request explicitly authorizes a change:

### Website light theme
- Canvas: `#f7f5f2`
- Section surface: `#efede8`
- Raised surface: `#fffdfa`
- Primary text: `#191320`
- Secondary text: `#5c5566`
- Border: `#e7e3dc`
- Primary accent: `#9333ff`
- Deep accent: `#7c22f5`
- Accent soft: `#f3efff`

### Website dark theme
- Page: `#080b20`
- Section: `#0c1029`
- Raised surface: `#111633`
- Elevated surface: `#171d42`
- Strong border: `#2a3468`

### Typography
- Body/interface: Inter
- Display: Space Grotesk
- Code/metadata: JetBrains Mono
- Keep existing homepage-specific font treatment and the approved hero composition. Do not replace fonts based only on generic recommendations.

### Geometry and layout
- Card radius: 20px
- Control radius: 12px
- Pill radius: 9999px
- Site content width: 68rem
- Narrow reading width: 48rem
- Use the existing semantic CSS variables; do not introduce raw hex values into individual components when a semantic token exists.

The upstream Notes & Writing App palette (warm cream, stone ink, amber accent) is a category recommendation, not a replacement for TypoDocs branding. The existing Aurora palette takes precedence.

## 3. Product UX direction

Apply the upstream Minimal & Direct / Minimalism & Swiss / Flat Design principles to the editor and productivity workflows:

- Keep the document canvas and writing surface visually dominant.
- Keep toolbars, sidebars, status information, and secondary controls subordinate to document content.
- Prefer clear hierarchy, whitespace, restrained borders, and consistent surface elevation.
- Avoid decorative gradients, excessive glass blur, ornamental shadows, 3D effects, and motion that competes with writing.
- Use color to communicate semantic state and action, not as decoration.
- Maintain a consistent icon language using the existing Lucide icon set; never use emoji as interface icons.
- Preserve existing features, navigation, editor behavior, and approved glass UI.

## 4. Accessibility and interaction requirements

These are release-quality checks for every touched UI surface:

1. Normal text contrast must meet WCAG AA 4.5:1; large text 3:1.
2. Every interactive control must have a visible keyboard focus state.
3. Icon-only controls require an accessible name; decorative icons should be hidden from assistive technology.
4. Keyboard navigation order must follow the visual hierarchy. Preserve existing keyboard shortcuts.
5. Inputs need persistent labels; validation feedback belongs beside the relevant field.
6. Loading, success, error, disabled, and destructive states must be distinguishable without relying on color alone.
7. Controls must provide immediate feedback and remain operable by keyboard; hover must never be the only interaction.
8. Respect `prefers-reduced-motion`; motion must not block interaction or determine application correctness.
9. Text must reflow at narrow viewports and browser zoom without clipping or horizontal page overflow.
10. Prefer wrapping over truncation. If truncation is unavoidable, provide an accessible full-value path.

## 5. Responsive and performance requirements

- Validate website layouts at 375px, 768px, 1024px, and 1440px.
- Keep body text readable; target at least 16px on mobile content surfaces.
- Keep reading measure comfortable (approximately 60–75 characters on desktop).
- Reserve image dimensions to avoid layout shift; use optimized formats and lazy-load below-the-fold media.
- Load only critical fonts eagerly; use `font-display: swap`.
- Animate transform and opacity rather than layout dimensions.
- Avoid unnecessary dependencies and expensive blur/animation on large surfaces.

## 6. Design review workflow

Before a UI implementation:
1. Identify the exact surface and its current approved state.
2. Read this master baseline and any existing page-specific override.
3. Inspect the current component and its actual stack before choosing implementation patterns.
4. Make the smallest change that addresses the requested UX issue.
5. Preserve unrelated features, tokens, and layout decisions.

Before reporting UI work complete:
1. Review light and dark themes.
2. Check keyboard-only operation and visible focus.
3. Check contrast and accessible names.
4. Check mobile/reflow behavior and reduced-motion behavior.
5. Run the relevant typecheck, lint, tests, and production build when source code changes.
6. Inspect the rendered result in a browser at representative viewport sizes. A source-only review is not visual verification.

## 7. Change-control boundaries

- This file is guidance; it does not itself change runtime UI.
- Do not redesign the homepage, global navigation, editor shell, or approved glass UI as a side effect of applying these rules.
- Do not remove or simplify existing functionality without explicit approval.
- Do not deploy to production without explicit approval.
- Page-specific decisions belong in `design-system/typodocs/pages/<page-name>.md` and must not silently contradict this master baseline.
