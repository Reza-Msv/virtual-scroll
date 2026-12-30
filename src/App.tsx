import { useQuery } from "@tanstack/react-query";
import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { FilterBar } from "./components/FilterBar";
import type {
  CategoryFilter,
  PriorityFilter,
  StatusFilter,
} from "./components/FilterBar";
import { TaskRow } from "./components/TaskRow";
import { useVirtualList } from "./hooks/useVirtualList";
import { fetchItems } from "./items";
import type { ListItem } from "./items";

const ROW_HEIGHT = 96;
const OVERSCAN = 6;
const BACK_TO_TOP_THRESHOLD_INDEX = 20;

export default function App() {
  const {
    data: items,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["items"],
    queryFn: fetchItems,
    staleTime: Infinity,
  });

  if (isPending) {
    return (
      <main className="app-shell">
        <div className="state-container" role="status" aria-live="polite">
          <div className="state-card">
            <div className="spinner" aria-hidden="true" />
            <h1 className="state-title">Loading items...</h1>
            <p className="state-description">
              Preparing 10,000 tasks for virtualized scrolling.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="app-shell">
        <div className="state-container" role="alert">
          <div className="state-card">
            <h1 className="state-title">Could not load items.</h1>
            <p className="state-description">
              Something went wrong while fetching the task list.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void refetch()}
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  return <TaskWorkspace items={items} />;
}

interface TaskWorkspaceProps {
  items: ListItem[];
}

function TaskWorkspace({ items }: TaskWorkspaceProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const deferredSearch = useDeferredValue(search);

  const filteredItems = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    if (
      query === "" &&
      status === "all" &&
      priority === "all" &&
      category === "all"
    ) {
      return items;
    }

    return items.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (priority !== "all" && item.priority !== priority) return false;
      if (category !== "all" && item.category !== category) return false;

      if (query !== "") {
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDescription = item.description
          .toLowerCase()
          .includes(query);
        const matchesAssignee = item.assignee.toLowerCase().includes(query);
        const matchesTag = item.tags.some((tag) =>
          tag.toLowerCase().includes(query),
        );

        if (
          !matchesTitle &&
          !matchesDescription &&
          !matchesAssignee &&
          !matchesTag
        ) {
          return false;
        }
      }

      return true;
    });
  }, [items, deferredSearch, status, priority, category]);

  const {
    containerRef,
    totalHeight,
    startIndex,
    endIndex,
    offsetTop,
    scrollToTop,
    handleScroll,
  } = useVirtualList({
    itemCount: filteredItems.length,
    itemHeight: ROW_HEIGHT,
    overscan: OVERSCAN,
  });

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleStatusChange = useCallback(
    (value: StatusFilter) => {
      setStatus(value);
      scrollToTop();
    },
    [scrollToTop],
  );

  const handlePriorityChange = useCallback(
    (value: PriorityFilter) => {
      setPriority(value);
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleCategoryChange = useCallback(
    (value: CategoryFilter) => {
      setCategory(value);
      scrollToTop();
    },
    [scrollToTop],
  );

  const handleClearFilters = useCallback(() => {
    setSearch("");
    setStatus("all");
    setPriority("all");
    setCategory("all");
    scrollToTop();
  }, [scrollToTop]);

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "all" ||
    priority !== "all" ||
    category !== "all";

  const visibleItems = filteredItems.slice(startIndex, endIndex);
  const isEmpty = filteredItems.length === 0;
  const showBackToTop = !isEmpty && startIndex > BACK_TO_TOP_THRESHOLD_INDEX;

  return (
    <main className="app-shell">
      <FilterBar
        search={search}
        onSearchChange={handleSearchChange}
        status={status}
        onStatusChange={handleStatusChange}
        priority={priority}
        onPriorityChange={handlePriorityChange}
        category={category}
        onCategoryChange={handleCategoryChange}
        totalCount={items.length}
        filteredCount={filteredItems.length}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      <section className="list-viewport-wrapper" aria-label="Task list">
        {isEmpty && (
          <div className="state-container" role="status" aria-live="polite">
            <div className="state-card">
              <h2 className="state-title">No matching tasks found</h2>
              <p className="state-description">
                Try adjusting your search query or clearing active filters to
                see all {items.length.toLocaleString()} tasks.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleClearFilters}
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        {/* Keep scroll container mounted so ResizeObserver stays attached across empty states. */}
        <div
          ref={containerRef}
          className="virtual-scroll-container"
          onScroll={handleScroll}
          role="list"
          aria-label="Virtualized team tasks"
          hidden={isEmpty}
        >
          <div
            className="virtual-list-inner"
            style={{ height: totalHeight, position: "relative" }}
          >
            <div
              className="virtual-list-window"
              style={{ transform: `translate3d(0, ${offsetTop}px, 0)` }}
            >
              {visibleItems.map((item, idx) => (
                <TaskRow
                  key={item.id}
                  item={item}
                  index={startIndex + idx}
                  height={ROW_HEIGHT}
                />
              ))}
            </div>
          </div>
        </div>

        {showBackToTop && (
          <button
            type="button"
            className="back-to-top-btn"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
          >
            ↑ Back to top
          </button>
        )}
      </section>
    </main>
  );
}
