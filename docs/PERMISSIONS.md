# Project Permissions & Guardrails

This document defines what agents and contributors are permitted to do in `virtual-scroll`.

## Allowed (Autonomous)

- Read any project file in the workspace (excluding `node_modules` and `dist` unless diagnosing a specific issue).
- Create and edit application source files under `src/` (components, hooks, types, styles).
- Create and edit documentation under `docs/` and workspace rules/skills under `.agents/`.
- Update `README.md` to answer the 3 required submission questions at the end of implementation.
- Run read-only and verification commands: `yarn dev`, `yarn lint`, `yarn build`, `yarn preview`, `git status`, `git diff`, `git log`.

## Strictly Prohibited

- Installing or using any virtualization library (`react-window`, `react-virtualized`, `@tanstack/react-virtual`, `react-virtuoso`, `virtua`, etc.).
- Rendering all 10,000 items into the DOM and hiding them via CSS (`display: none`, `visibility: hidden`, `content-visibility` as a substitute for virtualization).
- Replacing virtualization with pagination or append-only infinite scroll.
- Deleting files or folders outside explicit user approval.
- Modifying `package.json` or `yarn.lock` unless explicitly requested by the user.
- Committing `node_modules/`, `dist/`, secrets, or `.env` files.
- Running `git push --force`, rewriting shared git history, or pushing without user confirmation when unrequested.

## Ask First Before Doing

- Adding or removing any npm/yarn dependency.
- Changing `tsconfig*.json`, `eslint.config.js`, or `vite.config.ts`.
- Modifying `src/items.ts` (data generator contract and `ListItem` interface should stay intact).
- Choosing a variable-height virtualization strategy instead of fixed-height.
- Running destructive git commands (`git reset --hard`, `git clean -fd`, branch deletion).
