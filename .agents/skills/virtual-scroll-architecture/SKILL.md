---
name: virtual-scroll-architecture
description: Technical blueprint and verification checklist for building the custom fixed-height Virtual Scrolling hook and integrating it with filtering and ResizeObserver.
---

# Virtual Scroll Architecture Skill

Use this skill when implementing or reviewing `useVirtualList` and the list container.

## 1. Core Math (Fixed Height)
Given:
- `itemCount`: length of the currently filtered array (`>= 0`)
- `itemHeight`: fixed pixel height of each row (single shared constant)
- `overscan`: extra buffer rows rendered above and below viewport (recommended: `6`)
- `scrollTop`: container's current vertical scroll offset
- `viewportHeight`: container's current `clientHeight` (tracked via `ResizeObserver`)

Compute:
```ts
const totalHeight = itemCount * itemHeight;
const rawStart = Math.floor(scrollTop / itemHeight);
const rawEnd = Math.ceil((scrollTop + viewportHeight) / itemHeight);

const startIndex = itemCount === 0 ? 0 : Math.max(0, rawStart - overscan);
const endIndex = itemCount === 0 ? 0 : Math.min(itemCount, rawEnd + overscan);
const offsetY = startIndex * itemHeight;
```

Invariants:
- When `itemCount === 0`: render 0 rows, `totalHeight = 0`.
- Rendered slice is always `items.slice(startIndex, endIndex)`.
- Never duplicate or skip indices; keys must be `item.id` (stable unique ID).

## 2. Container & DOM Structure
```tsx
<div ref={containerRef} className="virtual-scroll-container" onScroll={handleScroll}>
  <div style={{ height: totalHeight, position: "relative", width: "100%" }}>
    <div style={{ transform: `translateY(${offsetY}px)`, willChange: "transform" }}>
      {visibleItems.map((item, idx) => (
        <TaskRow
          key={item.id}
          item={item}
          height={itemHeight}
          ariaPosInSet={startIndex + idx + 1}
          ariaSetSize={itemCount}
        />
      ))}
    </div>
  </div>
</div>
```

## 3. Scroll & Resize Performance
- Use `requestAnimationFrame` in the `onScroll` handler so rapid events coalesce to at most one range update per frame.
- Only trigger `setState` if `startIndex` or `endIndex` actually changed.
- Observe `containerRef.current` with `ResizeObserver` to update `viewportHeight`.
- Clean up both pending `requestAnimationFrame` (`cancelAnimationFrame`) and `ResizeObserver` (`disconnect`) on unmount.

## 4. Clamping on Filter & Resize
- **When filter changes:** Reset `containerRef.current.scrollTop = 0` and reset range state to top so shrinking the list while near `#10000` never leaves an empty viewport.
- **When container resizes:** Re-read `clientHeight` and `scrollTop`; if `scrollTop > Math.max(0, totalHeight - clientHeight)`, clamp it safely so item `#10000` remains reachable without blank space below it.

## 5. Verification Checklist
1. Drag scrollbar to bottom (`#10000` visible) and back to top (`#1` visible).
2. Inspect Elements in DevTools at `#1`, `~#5000`, and `#10000`: mounted `[role="listitem"]` count stays bounded (~`ceil(viewportHeight / itemHeight) + 2 * overscan`).
3. Apply a restrictive filter while scrolled to `#10000` -> results appear immediately from top, no blank view.
4. Clear filter -> all 10,000 items return and remain scrollable end-to-end.
5. Resize window height & width mid-list and scroll rapidly -> no overlaps, gaps, duplicates, or skipped items.
6. Run `yarn lint` and `yarn build` -> both pass with exit code `0`.
