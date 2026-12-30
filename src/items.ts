export interface ListItem {
  id: string;
  title: string;
  description: string;
  category: "bug" | "feature" | "improvement" | "task";
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in-progress" | "done" | "closed";
  assignee: string;
  createdAt: string;
  commentCount: number;
  tags: string[];
}

const TITLES = [
  "Fix authentication timeout on slow connections",
  "Add dark mode support to dashboard",
  "Refactor user profile API to REST standards",
  "Investigate memory leak in WebSocket handler",
  "Implement CSV export for analytics",
  "Update dependencies to latest versions",
  "Add end-to-end tests for checkout flow",
  "Optimize image loading with lazy loading",
  "Create onboarding wizard for new users",
  "Fix race condition in concurrent form submissions",
  "Add keyboard navigation to dropdown menus",
  "Migrate from CRA to Vite",
  "Implement infinite scroll in notifications panel",
  "Resolve CORS issue in staging environment",
  "Add rate limiting to public API endpoints",
  "Improve error messages in form validation",
  "Build reusable table component with sorting",
  "Add telemetry for performance monitoring",
  "Fix broken pagination on mobile viewports",
  "Implement role-based access control",
];

const DESCRIPTIONS = [
  "Users on 3G connections get logged out after 30s. Need to increase the JWT refresh window and handle token expiry gracefully in the client.",
  "Several customers have requested a dark theme. Design tokens are already set up — need to wire the toggle and persist the preference.",
  "Current API mixes REST and RPC conventions. Standardise all user-profile endpoints to follow REST semantics before v2 launch.",
  "Memory usage climbs ~20MB/hour when WebSocket is active. Likely a listener not being cleaned up. Reproduce with DevTools Memory profiler.",
  "Finance team needs raw data exports. Build a streaming CSV endpoint and a download button in the reports UI.",
  "Running npm audit shows 12 moderate vulnerabilities. Update in a separate branch and run full regression suite.",
  "The happy path is tested but no E2E coverage on payment failures or address validation. Use Playwright.",
  "Product images add 3s to LCP on the PDP. Implement native lazy loading and serve WebP via the CDN.",
  "New users churn within 10 min. Add a 4-step wizard guiding them through profile setup and first action.",
  "Submitting the same form twice quickly creates duplicate records. Add an idempotency key on the client.",
];

const ASSIGNEES = [
  "Ali Mohammadi",
  "Sara Hosseini",
  "Reza Ahmadi",
  "Mina Karimi",
  "Dara Sadeghi",
  "Neda Jafari",
  "Omid Rezaei",
  "Leila Mousavi",
];

const ALL_TAGS = [
  "frontend",
  "backend",
  "ux",
  "performance",
  "security",
  "testing",
  "accessibility",
  "mobile",
  "api",
  "database",
  "devops",
  "design",
  "typescript",
  "react",
  "node",
  "ci-cd",
  "documentation",
  "refactor",
];

const CATEGORIES: ListItem["category"][] = [
  "bug",
  "feature",
  "improvement",
  "task",
];
const PRIORITIES: ListItem["priority"][] = [
  "low",
  "medium",
  "high",
  "critical",
];
const STATUSES: ListItem["status"][] = [
  "open",
  "in-progress",
  "done",
  "closed",
];

// Generate repeatable sample data for each index.
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0x100000000;
  };
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function pickTags(rng: () => number): string[] {
  const count = Math.floor(rng() * 5) + 1;
  const shuffled = [...ALL_TAGS].sort(() => rng() - 0.5);
  return shuffled.slice(0, count);
}

function generateItem(index: number): ListItem {
  const rng = seededRandom(index * 2654435761);
  const date = new Date(2024, 0, 1);
  date.setDate(date.getDate() + Math.floor(rng() * 500));

  return {
    id: `item-${index}`,
    title: `#${index + 1} — ${pick(TITLES, rng)}`,
    description: pick(DESCRIPTIONS, rng),
    category: pick(CATEGORIES, rng),
    priority: pick(PRIORITIES, rng),
    status: pick(STATUSES, rng),
    assignee: pick(ASSIGNEES, rng),
    createdAt: date.toISOString().split("T")[0],
    commentCount: Math.floor(rng() * 40),
    tags: pickTags(rng),
  };
}

export async function fetchItems(): Promise<ListItem[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return Array.from({ length: 10_000 }, (_, index) => generateItem(index));
}
