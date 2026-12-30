import type { ListItem } from "../items";

export type StatusFilter = "all" | ListItem["status"];
export type PriorityFilter = "all" | ListItem["priority"];
export type CategoryFilter = "all" | ListItem["category"];

export interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  priority: PriorityFilter;
  onPriorityChange: (value: PriorityFilter) => void;
  category: CategoryFilter;
  onCategoryChange: (value: CategoryFilter) => void;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  category,
  onCategoryChange,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onClearFilters,
}: FilterBarProps) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="header-title-row">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              VS
            </span>
            <h1 className="app-title">Team Tasks</h1>
          </div>

          <div className="result-counter" aria-live="polite">
            Showing <strong>{filteredCount.toLocaleString()}</strong> of{" "}
            <strong>{totalCount.toLocaleString()}</strong> tasks
          </div>
        </div>

        <div className="filter-bar" role="search" aria-label="Filter tasks">
          <div className="filter-controls">
            <div className="search-wrapper">
              <span className="search-icon" aria-hidden="true">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>
              <input
                type="search"
                className="filter-input"
                placeholder="Search title, description, assignee, or tag..."
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Search tasks by title, description, assignee, or tag"
              />
            </div>

            <select
              className="filter-select"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
              <option value="closed">Closed</option>
            </select>

            <select
              className="filter-select"
              value={priority}
              onChange={(e) =>
                onPriorityChange(e.target.value as PriorityFilter)
              }
              aria-label="Filter by priority"
            >
              <option value="all">All priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              className="filter-select"
              value={category}
              onChange={(e) =>
                onCategoryChange(e.target.value as CategoryFilter)
              }
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              <option value="bug">Bug</option>
              <option value="feature">Feature</option>
              <option value="improvement">Improvement</option>
              <option value="task">Task</option>
            </select>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClearFilters}
              disabled={!hasActiveFilters}
              aria-label="Clear all filters"
            >
              Clear filters
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
