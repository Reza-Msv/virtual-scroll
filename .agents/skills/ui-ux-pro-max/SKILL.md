---
name: ui-ux-pro-max
description: Modern high-craft UI/UX design system and implementation guidelines for the 10,000-item Virtual Scroll task management dashboard. Activate when designing or building CSS, layout, components, states, badges, filters, or responsiveness.
---

# UI/UX Pro Max — Modern Task Tracker Design System

Use this skill whenever designing or building the visual interface for `virtual-scroll`.

## 1. Visual Direction & Craft Principles
- **Aesthetic:** Clean, modern, Linear/Raycast-inspired engineering task workspace — crisp light neutral surfaces (with well-structured CSS custom properties so theming stays clean), sharp 1px hairlines, subtle elevation, high scannability, zero clutter.
- **Density with breathing room:** Show rich task information efficiently inside a fixed-height row without feeling cramped. Every pixel of vertical height must be predictable.
- **Zero layout shift (CLS = 0):** Use fixed row heights, explicit container dimensions, `tabular-nums` for `#1`–`#10000`, dates, and comment counts so digits never jitter while scrolling.

## 2. Design Tokens (CSS Custom Properties)
Define tokens at `:root` in `src/index.css`:
- **Surfaces:**
  - `--bg-app`: `#f8fafc` (subtle cool canvas)
  - `--bg-surface`: `#ffffff` (cards, header, list rows)
  - `--bg-surface-hover`: `#f1f5f9`
  - `--bg-subtle`: `#f1f5f9` (inputs, chips, muted pills)
- **Borders:**
  - `--border-subtle`: `#e2e8f0`
  - `--border-strong`: `#cbd5e1`
- **Typography:**
  - System UI font stack (`Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`)
  - `--text-primary`: `#0f172a`
  - `--text-secondary`: `#475569`
  - `--text-muted`: `#64748b`
  - Always apply `font-variant-numeric: tabular-nums` on IDs, counts, and dates.
- **Brand / Accent:**
  - `--accent`: `#2563eb`
  - `--accent-hover`: `#1d4ed8`
  - `--accent-soft`: `#eff6ff`
- **Semantic Status Colors (WCAG AA compliant foreground/background pairs):**
  - `open`: blue (`#1d4ed8` on `#eff6ff`)
  - `in-progress`: amber (`#b45309` on `#fffbeb`)
  - `done`: emerald (`#047857` on `#ecfdf5`)
  - `closed`: slate (`#475569` on `#f1f5f9`)
- **Semantic Priority Indicators:**
  - `critical`: rose/red (`#be123c` on `#fff1f2`)
  - `high`: orange (`#c2410c` on `#fff7ed`)
  - `medium`: amber (`#a16207` on `#fefce8`)
  - `low`: slate (`#475569` on `#f8fafc`)
- **Category Accents:**
  - `bug`, `feature`, `improvement`, `task` — compact muted pill or dot indicator distinct from status pills.

## 3. Page Architecture & Spatial Rhythm
- **Full-height app shell:** `height: 100dvh; display: flex; flex-direction: column; overflow: hidden;`
- **Sticky Top Header:**
  - Brand/title row: task board title + live counter pill (`10,000 tasks` or `2,487 of 10,000`).
  - Filter toolbar: clean search input (with icon & clear button), compact select dropdowns for `Status`, `Priority`, `Category`, and a clear-filters reset button when active.
  - Subtle bottom border (`1px solid var(--border-subtle)`) separating chrome from the scrollable canvas.
- **Scrollable List Region:**
  - Centered max-width container (e.g., `max-width: 1200px; width: 100%; margin: 0 auto;`) with subtle side borders or rounded card frame on desktop, seamless full-bleed on narrow screens.
  - Custom styled thin scrollbar (`scrollbar-width: thin`, crisp thumb) so dragging the thumb across 10,000 items feels effortless.
  - Floating subtle **Back to Top** button only when scrolled significantly past the top.

## 4. Virtualized Task Row Anatomy (Fixed Height)
- Fixed height (`height: 92px` or similar consistent constant shared between JS and CSS via a CSS variable or inline style) with `box-sizing: border-box`.
- Two clean internal lines:
  1. **Top line:** Monospace/tabular item index badge or bold `#N` title (single line, ellipsis) + right-aligned semantic `status` and `priority` pills.
  2. **Bottom line:** Single-line truncated `description` (flex: 1, ellipsis) + right-aligned compact metadata (`category`, `assignee`, `createdAt`, `commentCount` icon/count, and up to 2–3 tag chips with `+N` overflow indicator).
- Hover state: instant subtle background tint (`var(--bg-surface-hover)`), zero layout shift, no heavy drop shadows on rows (keeps GPU compositing fast during 60fps scrolling).
- **Avoid heavy effects inside scrolling rows:** No `backdrop-filter: blur(...)`, no expensive box-shadows, no CSS transitions on `transform` inside virtual rows.

## 5. States & Accessibility
- **Loading state:** Centered calm skeleton rows or minimal loading card matching final layout geometry.
- **Error state:** Clear, readable error card with icon and message.
- **Empty filtered state:** Centered icon, clear explanation ("No tasks match your current filters"), and a primary button ("Clear all filters").
- **Keyboard & A11y:**
  - Visible `:focus-visible` ring (`2px solid var(--accent)`, offset `2px`).
  - Proper `<label>` / `aria-label` on all search and filter controls.
  - Semantic roles (`role="list"` / `role="listitem"` with `aria-posinset` and `aria-setsize` where accurate).
  - Minimum contrast ratio `>= 4.5:1` for text and badges.
  - Respect `@media (prefers-reduced-motion: reduce)`.

## 6. Responsive Breakpoints
- **Desktop (`>= 1024px`):** Single-row filter bar, full metadata visible in each task row.
- **Tablet (`640px – 1023px`):** Filter controls wrap neatly; tags collapse smoothly before title truncates.
- **Mobile (`< 640px`):** Stacked compact search + filter row; hide secondary description/extra tags cleanly so `#N` title, status, and priority always remain legible inside the fixed row height.
