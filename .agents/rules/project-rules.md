---
trigger: always_on
description: Core engineering rules, TypeScript constraints, and virtualization invariants for the virtual-scroll project.
---

# Virtual Scroll Project Rules

## 1. Non-Negotiable Assignment Constraints
- Implement Virtual Scrolling from scratch using React, TypeScript, and native browser APIs only.
- NEVER install or import virtualization libraries (`react-window`, `react-virtualized`, `@tanstack/react-virtual`, etc.).
- Use the existing React Query call in `src/App.tsx` (`queryKey: ["items"]`, `queryFn: fetchItems`, `staleTime: Infinity`) as the single data source.
- Do not modify the `ListItem` shape or `fetchItems` behavior in `src/items.ts`.

## 2. TypeScript & ESLint Discipline
- `verbatimModuleSyntax` is enabled: ALWAYS use `import type { ... }` for type-only imports.
- `erasableSyntaxOnly` is enabled: DO NOT use `enum` or TypeScript parameter properties; prefer string literal unions and `as const` objects.
- Keep types strict even though `strict: true` is not explicitly set in `tsconfig.app.json` (no `any`, handle `null`/`undefined` explicitly).
- Respect `noUnusedLocals`, `noUnusedParameters`, and `eslint-plugin-react-hooks` flat recommended rules.
- Every phase touching code must pass both `yarn lint` and `yarn build` with zero errors.

## 3. Virtualization Invariants
- DOM node count for list rows must remain bounded to `visibleRows + 2 * overscan` regardless of list length or scroll position.
- Never allow out-of-bounds array indexing (`startIndex >= 0`, `endIndex <= items.length`).
- Never leave stale `scrollTop` after a filter change shrinks the list or after a resize shortens max scroll; reset or clamp cleanly.
- Use `ResizeObserver` on the scroll container and always call `observer.disconnect()` on cleanup.
- Throttle/batch scroll updates with `requestAnimationFrame` and avoid calling `setState` when `[startIndex, endIndex]` has not changed.
- Position rows using GPU-friendly `transform: translateY(...)` with strict fixed height and overflow clipping so rows never overlap.

## 4. UI & Code Quality
- Follow `.agents/skills/ui-ux-pro-max/SKILL.md` for all styling and interaction work.
- Keep components focused, small, and readable: separate virtualization hook, filter bar, task row, and styles.
- Wrap `TaskRow` in `React.memo` and avoid creating unnecessary inline object/function allocations inside the visible render loop.
- Maintain WCAG AA contrast, visible `:focus-visible` outlines, and clean responsive layout across desktop and narrow viewports.
- Do not write comments that merely narrate the code; document *why* for non-obvious math or edge-case guards.
