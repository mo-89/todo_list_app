import type { Task } from "../types";
import { PRIORITY_LABELS } from "../types";
import { formatDateTime } from "../lib/taskUtils";

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onOpen: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItem({ task, onToggle, onOpen, onEdit, onDelete }: TaskItemProps) {
  return (
    <li
      className={`task-item priority-${task.priority}${task.completed ? " is-completed" : ""}`}
    >
      <label className="task-checkbox">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`「${task.title}」を${task.completed ? "未完了" : "完了"}にする`}
        />
        <span className="task-checkbox-box" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="12" height="12">
            <path
              d="M3 8.5l3.2 3L13 4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </label>

      <div className="task-content">
        <div className="task-heading">
          <span
            className="priority-badge"
            title={`優先度 ${task.priority}（${PRIORITY_LABELS[task.priority]}）`}
          >
            P{task.priority}
          </span>
          <button
            type="button"
            className="task-title-button"
            onClick={() => onOpen(task)}
          >
            {task.title}
          </button>
          {task.completed && <span className="completed-badge">完了</span>}
        </div>

        {task.notes !== "" && <p className="task-notes">{task.notes}</p>}

        <p className="task-meta">
          <time dateTime={task.createdAt}>{formatDateTime(task.createdAt)}</time>
          <span aria-hidden="true">・</span>
          <span>優先度 {PRIORITY_LABELS[task.priority]}</span>
        </p>
      </div>

      <div className="task-actions">
        <button type="button" className="task-action" onClick={() => onOpen(task)}>
          詳細
        </button>
        <button type="button" className="task-action" onClick={() => onEdit(task)}>
          編集
        </button>
        <button
          type="button"
          className="task-action task-action-danger"
          onClick={() => onDelete(task)}
        >
          削除
        </button>
      </div>
    </li>
  );
}
