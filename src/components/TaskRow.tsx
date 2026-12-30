import { memo } from "react";
import type { ListItem } from "../items";

export interface TaskRowProps {
  item: ListItem;
  index: number;
  height: number;
}

const MAX_VISIBLE_TAGS = 3;

function TaskRowComponent({ item, index, height }: TaskRowProps) {
  const visibleTags = item.tags.slice(0, MAX_VISIBLE_TAGS);
  const remainingTagCount = item.tags.length - visibleTags.length;

  return (
    <article
      className="task-row"
      role="listitem"
      data-virtual-item="true"
      data-index={index}
      style={{ height }}
    >
      <div className="task-row-top">
        <h2 className="task-title" title={item.title}>
          {item.title}
        </h2>

        <div className="task-badges">
          <span className={`badge badge-category badge-category-${item.category}`}>
            {item.category}
          </span>
          <span className={`badge badge-priority-${item.priority}`}>
            {item.priority}
          </span>
          <span className={`badge badge-status-${item.status}`}>
            {item.status.replace("-", " ")}
          </span>
        </div>
      </div>

      <div className="task-row-bottom">
        <p className="task-description" title={item.description}>
          {item.description}
        </p>

        <div className="task-meta">
          <span className="task-meta-item" title={`Assignee: ${item.assignee}`}>
            {item.assignee}
          </span>
          <span
            className="task-meta-item task-meta-date"
            title={`Created: ${item.createdAt}`}
          >
            {item.createdAt}
          </span>
          <span
            className="task-meta-item"
            title={`${item.commentCount} comments`}
            aria-label={`${item.commentCount} comments`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {item.commentCount}
          </span>

          {visibleTags.length > 0 && (
            <div className="task-tags" aria-label="Tags">
              {visibleTags.map((tag) => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
              {remainingTagCount > 0 && (
                <span className="tag-chip tag-chip-more">
                  +{remainingTagCount}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export const TaskRow = memo(TaskRowComponent);
