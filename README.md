# Rendering 10,000 Items with Virtual Scroll

A custom fixed-height virtual scrolling implementation built with React 19, TypeScript, and browser APIs—rendering a filterable dataset of 10,000 team tasks with a bounded DOM footprint and zero external virtualization or UI libraries.

## What Was Built

### Core Virtualization Engine (`src/hooks/useVirtualList.ts`)
- **Fixed-Height Windowing (`96px` rows, `overscan = 6`):** Computes the total scroll height (`itemCount * itemHeight`) and visible slice in $O(1)$ time, keeping scrollbar proportions exact during direct jumps across all 10,000 items.
- **Minimal Re-renders on Scroll:** Reads `scrollTop` inside `requestAnimationFrame` and stores only `firstVisibleIndex` in React state—avoiding per-pixel re-renders until the scroll position crosses a row boundary.
- **Responsive Viewport Tracking:** Uses `ResizeObserver` on the scroll container to track `clientHeight` dynamically (with full `disconnect()` cleanup on unmount).
- **Bounds Safety & Scroll Clamping:** Derives `safeFirstVisible`, `startIndex`, and `endIndex` safely during render and clamps `el.scrollTop` to `maxScrollTop` in `useLayoutEffect` whenever the dataset shrinks or the viewport resizes.

### UI & Client-Side Filtering
- **`src/components/TaskRow.tsx`:** Memoized (`React.memo`) fixed-height (`96px`) row component displaying the indexed task title (`#1`–`#10000`), single-line truncated description, color-coded `category`, `priority`, and `status` badges, assignee, creation date, comment count, and up to 3 tags (`+N` overflow). Each row exposes `data-virtual-item="true"` and `data-index` attributes for DOM inspection.
- **`src/components/FilterBar.tsx`:** Sticky top bar featuring accessible (`aria-label`) controls for text search (title, description, assignee, tags), `status`, `priority`, and `category` filters, a live match counter, and a `Clear filters` action.
- **`src/App.tsx`:** Fetches the dataset once via React Query (`useQuery` with `staleTime: Infinity`), applies full-dataset filtering with `useDeferredValue(search)` and `useMemo`, handles loading/error states (including a Retry button), resets scroll via `scrollToTop()` on filter changes, and displays a clear Empty State while keeping the scroll container mounted (`hidden`) so `ResizeObserver` stays attached.
- **`src/index.css`:** Responsive dark-mode layout (`100dvh`) using CSS variables, `tabular-nums`, custom scrollbars, strict overflow clipping to prevent row overlap, and `prefers-reduced-motion` support.

## Getting Started

Tested with **Node.js 22.16+** and **Yarn Classic 1.22.22**.

```sh
yarn install --frozen-lockfile
yarn dev
```

### Quality Checks

```sh
yarn lint   # Passed: 0 errors, 0 warnings
yarn build  # Passed: tsc -b && vite build (0 errors, 0 warnings)
```

## Verification & Measurements

All scenarios were verified against `yarn dev` using Playwright by inspecting `[data-virtual-item="true"]` nodes in the DOM across scroll positions, filters, and viewport resizes:

| Scenario | Window (`viewportHeight`) | `scrollTop` | Rendered DOM Rows | Visible Range | Result |
| --- | --- | ---: | ---: | --- | --- |
| Top (unfiltered) | `1280×800` (`697px`) | `0` | **15** | `#1` – `#15` | Contiguous, no overlap |
| Middle (unfiltered) | `1280×800` (`697px`) | `480000` | **21** | `#4995` – `#5015` | Contiguous, no overlap |
| Bottom (unfiltered) | `1280×800` (`697px`) | `959303` | **14** | `#9987` – `#10000` | Contiguous, no overlap |
| Filter `status = open` from bottom | `1280×800` (`697px`) | `0` | **15** | 2,498 matches (`239,808px` height) | No blank viewport |
| No-match search | `1280×800` (`697px`) | — | **0** | 0 of 10,000 (Empty State) | `Clear filters` active |
| After `Clear filters` | `1280×800` (`697px`) | `0` | **15** | `#1` – `#15` (`#10000` reachable) | Contiguous, no overlap |
| Resize at middle | `700×520` (`333px`) | `480000` | **17** | `#4995` – `#5011` | Contiguous, no overlap |
| Fast jump to bottom / top (resized) | `700×520` (`333px`) | `959667` / `0` | **10** / **11** | `#9991`–`#10000` / `#1`–`#11` | Contiguous, no overlap |

## Technical Design Decisions

### 1. How are rendered items selected, and why this approach?
The list uses **fixed-height virtualization** (`rowHeight = 96px`, `overscan = 6`). An inner spacer sets the scrollable height to `itemCount * itemHeight`, and the scroll handler computes `firstVisibleIndex = Math.floor(el.scrollTop / itemHeight)` inside `requestAnimationFrame`—updating state only when the index changes. From `safeFirstVisible` and `visibleCount = Math.ceil(viewportHeight / itemHeight) + 1`, only `filteredItems.slice(startIndex, endIndex)` is mounted and positioned via `transform: translate3d(0, ${offsetTop}px, 0)` with `key={item.id}`. Fixed-height calculation guarantees $O(1)$ indexing, simple state, and zero scrollbar jitter during direct thumb drags to any point in the list.

### 2. What happens on filter changes or window resizes, and what are the limitations?
- **Filter changes:** Filtering runs across all 10,000 items via `useMemo` and `useDeferredValue(search)`. Any filter change or reset triggers `scrollToTop()`, preventing a blank screen when narrowing results from near the bottom of the list. When zero items match, an Empty State renders while keeping the scroll container in the DOM (`hidden`) to preserve the `ResizeObserver` subscription.
- **Window resizes:** `ResizeObserver` updates `viewportHeight` from `clientHeight`, and `useLayoutEffect` clamps `el.scrollTop` to `Math.max(0, totalHeight - viewportHeight)` so `#10000` remains reachable without empty trailing space.
- **Limitations:** Fixed `96px` rows enforce strict single-line truncation (`ellipsis`) for long titles and descriptions, cap visible tags at 3 (`+N`), and hide secondary metadata on narrow screens to prevent overlap. Variable-height or expandable multi-line rows are not supported in this version.

### 3. How were scroll smoothness and bounded DOM size verified?
All four verification scenarios were executed against the running app with Playwright, counting `[data-virtual-item="true"]` elements at each stage. At `1280×800` (`697px` viewport height), rendered rows remained bounded at **15** (top), **21** (middle, ~`#5000`), and **14** (bottom, `#10000`) across the entire `960,000px` scroll range. After resizing to `700×520` (`333px` viewport height) and performing rapid jumps in both directions, DOM row counts stayed between **10 and 17** with strict item ordering and zero overlap.