import type { Task } from "../types";
import { PRIORITIES, PRIORITY_LABELS } from "../types";
import { TaskItem } from "./TaskItem";

interface TaskListProps {
  tasks: Task[];
  groupByPriority: boolean;
  emptyTitle: string;
  emptyMessage: string;
  onToggle: (id: string) => void;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({
  tasks,
  groupByPriority,
  emptyTitle,
  emptyMessage,
  onToggle,
  onOpen,
  onEdit,
  onDelete,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28">
            <path
              d="M8 6h11M8 12h11M8 18h7M4.5 6l1 1 2-2M4.5 12l1 1 2-2M4.5 18l1 1 2-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="empty-state-title">{emptyTitle}</p>
        <p className="empty-state-message">{emptyMessage}</p>
      </div>
    );
  }

  const renderTask = (task: Task) => (
    <TaskItem
      key={task.id}
      task={task}
      onToggle={onToggle}
      onOpen={onOpen}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );

  if (groupByPriority) {
    return (
      <div className="priority-groups">
        {PRIORITIES.map((priority) => {
          const groupTasks = tasks.filter((task) => task.priority === priority);
          if (groupTasks.length === 0) {
            return null;
          }

          const headingId = `priority-group-heading-${priority}`;
          return (
            <section
              key={priority}
              className={`priority-group priority-${priority}`}
              aria-labelledby={headingId}
            >
              <div className="priority-group-header">
                <h2 id={headingId} className="priority-group-title">
                  <span className="priority-group-badge">P{priority}</span>
                  <span>{PRIORITY_LABELS[priority]}</span>
                </h2>
                <span className="priority-group-count">
                  {groupTasks.length}件
                </span>
              </div>
              <ul className="task-list">
                {groupTasks.map(renderTask)}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <ul className="task-list" aria-label="タスク一覧">
      {tasks.map(renderTask)}
    </ul>
  );
}
