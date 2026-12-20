import type { Task } from "../types";
import { PRIORITY_LABELS } from "../types";
import { formatDateTime } from "../lib/taskUtils";
import { Modal } from "./Modal";

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
}: TaskDetailModalProps) {
  return (
    <Modal title="タスクの詳細" onClose={onClose}>
      <div className="detail-status-row">
        <span className={`status-pill${task.completed ? " is-completed" : ""}`}>
          {task.completed ? "完了" : "未完了"}
        </span>
        <span className={`priority-badge priority-${task.priority}`}>
          P{task.priority}・{PRIORITY_LABELS[task.priority]}
        </span>
      </div>

      <h3 className={`detail-title${task.completed ? " is-completed" : ""}`}>
        {task.title}
      </h3>

      <dl className="detail-meta">
        <div>
          <dt>作成日時</dt>
          <dd>
            <time dateTime={task.createdAt}>{formatDateTime(task.createdAt)}</time>
          </dd>
        </div>
        <div>
          <dt>優先度</dt>
          <dd>
            P{task.priority}（{PRIORITY_LABELS[task.priority]}）
          </dd>
        </div>
      </dl>

      <section className="detail-section" aria-labelledby="detail-notes-heading">
        <h4 id="detail-notes-heading">詳細メモ</h4>
        <p className={`detail-notes${task.notes === "" ? " is-empty" : ""}`}>
          {task.notes === "" ? "詳細メモはありません。" : task.notes}
        </p>
      </section>

      <div className="form-actions detail-actions">
        <button
          type="button"
          className="button danger-outline"
          onClick={() => onDelete(task)}
        >
          削除
        </button>
        <button type="button" className="button ghost" onClick={() => onEdit(task)}>
          編集
        </button>
        <button type="button" className="button primary" onClick={onClose} data-autofocus>
          閉じる
        </button>
      </div>
    </Modal>
  );
}
