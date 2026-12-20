import type { Task } from "../types";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  task: Task;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ task, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal title="タスクを削除" onClose={onCancel} size="sm">
      <p className="confirm-message">
        <strong>「{task.title}」</strong>を削除しますか？
        <br />
        この操作は取り消せません。
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="button ghost"
          onClick={onCancel}
          data-autofocus
        >
          キャンセル
        </button>
        <button type="button" className="button danger" onClick={onConfirm}>
          削除する
        </button>
      </div>
    </Modal>
  );
}
