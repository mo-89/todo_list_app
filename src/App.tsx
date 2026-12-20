import { useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { Modal } from "./components/Modal";
import { TaskDetailModal } from "./components/TaskDetailModal";
import { TaskForm } from "./components/TaskForm";
import { TaskList } from "./components/TaskList";
import { useTasks } from "./hooks/useTasks";
import { sortTasks, type SortMode, type StatusFilter } from "./lib/taskUtils";
import {
  PRIORITIES,
  PRIORITY_LABELS,
  type Priority,
  type Task,
  type TaskDraft,
} from "./types";
import "./styles.css";

type FormState = { mode: "create" } | { mode: "edit"; task: Task };

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "すべて" },
  { value: "active", label: "未完了" },
  { value: "completed", label: "完了" },
];

function App() {
  const {
    tasks,
    isLoading,
    error,
    saveState,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    clearError,
  } = useTasks();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [sortMode, setSortMode] = useState<SortMode>("priority");
  const [form, setForm] = useState<FormState | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "n" ||
        !event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey
      ) {
        return;
      }

      // WebView 側で新規ウィンドウなどが開かれないようにする。
      event.preventDefault();

      if (isLoading || form !== null || pendingDeleteId !== null) {
        return;
      }

      setDetailTaskId(null);
      setForm({ mode: "create" });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [form, isLoading, pendingDeleteId]);

  const counts = useMemo(() => {
    let active = 0;
    for (const task of tasks) {
      if (!task.completed) {
        active += 1;
      }
    }
    return { all: tasks.length, active, completed: tasks.length - active };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (statusFilter === "active" && task.completed) {
        return false;
      }
      if (statusFilter === "completed" && !task.completed) {
        return false;
      }
      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }
      return true;
    });
    return sortTasks(filtered, sortMode);
  }, [tasks, statusFilter, priorityFilter, sortMode]);

  const detailTask = tasks.find((task) => task.id === detailTaskId) ?? null;
  const pendingDeleteTask =
    tasks.find((task) => task.id === pendingDeleteId) ?? null;

  const saveLabel =
    saveState === "saving"
      ? "保存中…"
      : saveState === "saved"
        ? "自動保存済み"
        : saveState === "error"
          ? "保存に失敗しました"
          : "変更は自動保存されます";

  const openEdit = (task: Task) => {
    setDetailTaskId(null);
    setForm({ mode: "edit", task });
  };

  const requestDelete = (task: Task) => {
    setDetailTaskId(null);
    setPendingDeleteId(task.id);
  };

  const handleSubmit = (draft: TaskDraft) => {
    if (form?.mode === "edit") {
      updateTask(form.task.id, draft);
    } else {
      addTask(draft);
      // 追加したタスクが必ず一覧に表示されるようにフィルターを調整する。
      setStatusFilter((current) => (current === "completed" ? "all" : current));
      setPriorityFilter((current) =>
        current !== "all" && current !== draft.priority ? "all" : current,
      );
    }
    setForm(null);
  };

  const handleConfirmDelete = () => {
    if (pendingDeleteId !== null) {
      deleteTask(pendingDeleteId);
    }
    setPendingDeleteId(null);
  };

  const emptyState =
    tasks.length === 0
      ? {
          title: "タスクはまだありません",
          message: "「新しいタスク」から最初のタスクを追加しましょう。",
        }
      : {
          title: "条件に一致するタスクがありません",
          message: "完了状態や優先度のフィルターを変えてみてください。",
        };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-text">
          <p className="eyebrow">Tauri + React</p>
          <h1>TODO リスト</h1>
        </div>
        <button
          type="button"
          className="button primary add-button"
          onClick={() => setForm({ mode: "create" })}
          disabled={isLoading}
        >
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
            <path
              d="M8 3v10M3 8h10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          新しいタスク
        </button>
      </header>

      <main>
        {error !== null && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" onClick={clearError}>
              閉じる
            </button>
          </div>
        )}

        <div className="toolbar">
          <div className="segmented" role="group" aria-label="完了状態で絞り込み">
            {STATUS_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={statusFilter === value}
                onClick={() => setStatusFilter(value)}
              >
                {label}
                <span className="segmented-count">{counts[value]}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-selects">
            <label className="select-field">
              <span>優先度</span>
              <select
                value={priorityFilter}
                onChange={(event) => {
                  const value = event.target.value;
                  setPriorityFilter(
                    value === "all" ? "all" : (Number(value) as Priority),
                  );
                }}
              >
                <option value="all">すべて</option>
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    P{priority}（{PRIORITY_LABELS[priority]}）
                  </option>
                ))}
              </select>
            </label>

            <label className="select-field">
              <span>並び順</span>
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value as SortMode)}
              >
                <option value="priority">優先度順</option>
                <option value="created">新しい順</option>
                <option value="title">タイトル順</option>
              </select>
            </label>
          </div>
        </div>

        {isLoading ? (
          <div className="loading-state" role="status">
            <span className="spinner" aria-hidden="true" />
            タスクを読み込んでいます…
          </div>
        ) : (
          <>
            <TaskList
              tasks={visibleTasks}
              groupByPriority={sortMode === "priority"}
              emptyTitle={emptyState.title}
              emptyMessage={emptyState.message}
              onToggle={toggleTask}
              onOpen={(task) => setDetailTaskId(task.id)}
              onEdit={openEdit}
              onDelete={requestDelete}
            />

            <details className="shortcut-help">
              <summary>キーボードショートカット</summary>
              <div className="shortcut-help-panel">
                <p className="shortcut-help-title">一覧画面で使えるショートカット</p>
                <dl className="shortcut-list">
                  <div>
                    <dt className="shortcut-keys">
                      <kbd className="shortcut-key">⌘</kbd>
                      <span>+</span>
                      <kbd className="shortcut-key">N</kbd>
                    </dt>
                    <dd>新しいタスク作成画面を表示</dd>
                  </div>
                </dl>
              </div>
            </details>
          </>
        )}
      </main>

      <footer className="app-footer">
        <span className={`save-indicator save-${saveState}`} aria-live="polite">
          <span className="save-dot" aria-hidden="true" />
          {saveLabel}
        </span>
        <span>データは AppConfig 内の tasks.json に保存されます</span>
      </footer>

      {form !== null && (
        <Modal
          title={form.mode === "edit" ? "タスクを編集" : "新しいタスク"}
          onClose={() => setForm(null)}
        >
          <TaskForm
            key={form.mode === "edit" ? form.task.id : "new-task"}
            initialTask={form.mode === "edit" ? form.task : null}
            onSubmit={handleSubmit}
            onCancel={() => setForm(null)}
          />
        </Modal>
      )}

      {detailTask !== null && (
        <TaskDetailModal
          task={detailTask}
          onClose={() => setDetailTaskId(null)}
          onEdit={openEdit}
          onDelete={requestDelete}
        />
      )}

      {pendingDeleteTask !== null && (
        <ConfirmDialog
          task={pendingDeleteTask}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDeleteId(null)}
        />
      )}
    </div>
  );
}

export default App;
