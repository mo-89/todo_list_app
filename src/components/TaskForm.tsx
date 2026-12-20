import { useId, useRef, useState, type FormEvent } from "react";
import {
  DEFAULT_PRIORITY,
  PRIORITIES,
  PRIORITY_LABELS,
  type Priority,
  type Task,
  type TaskDraft,
} from "../types";

interface TaskFormProps {
  /** 編集時は既存タスク、新規登録時は null。 */
  initialTask: Task | null;
  onSubmit: (draft: TaskDraft) => void;
  onCancel: () => void;
}

const TITLE_MAX_LENGTH = 120;
const NOTES_MAX_LENGTH = 2000;

export function TaskForm({ initialTask, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [notes, setNotes] = useState(initialTask?.notes ?? "");
  const [priority, setPriority] = useState<Priority>(
    initialTask?.priority ?? DEFAULT_PRIORITY,
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const notesId = useId();
  const notesCountId = useId();
  const errorId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();

    if (trimmedTitle === "") {
      setValidationError("タイトルを入力してください。");
      titleInputRef.current?.focus();
      return;
    }

    setValidationError(null);
    onSubmit({ title: trimmedTitle, notes, priority });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor={titleId}>
          タイトル
          <span className="field-required">必須</span>
        </label>
        <input
          ref={titleInputRef}
          id={titleId}
          type="text"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (validationError) {
              setValidationError(null);
            }
          }}
          maxLength={TITLE_MAX_LENGTH}
          placeholder="例: 買い物リストを作る"
          autoComplete="off"
          data-autofocus
          aria-invalid={validationError !== null}
          aria-describedby={validationError ? errorId : undefined}
        />
        {validationError && (
          <p id={errorId} className="field-error" role="alert">
            {validationError}
          </p>
        )}
      </div>

      <fieldset className="field field-fieldset">
        <legend>優先度</legend>
        <div className="priority-options">
          {PRIORITIES.map((value) => (
            <label
              key={value}
              className={`priority-option priority-${value}${
                priority === value ? " is-selected" : ""
              }`}
            >
              <input
                type="radio"
                name="priority"
                value={value}
                checked={priority === value}
                onChange={() => setPriority(value)}
              />
              <span className="priority-option-number">P{value}</span>
              <span className="priority-option-label">{PRIORITY_LABELS[value]}</span>
            </label>
          ))}
        </div>
        <p className="field-hint field-hint-left">P1 が最も優先度の高いタスクです。</p>
      </fieldset>

      <div className="field">
        <label htmlFor={notesId}>
          詳細メモ
          <span className="field-optional">任意</span>
        </label>
        <textarea
          id={notesId}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={5}
          maxLength={NOTES_MAX_LENGTH}
          placeholder="補足や手順などを自由に書けます"
          aria-describedby={notesCountId}
        />
        <p id={notesCountId} className="field-hint">
          {notes.length} / {NOTES_MAX_LENGTH}
        </p>
      </div>

      <div className="form-actions">
        <button type="button" className="button ghost" onClick={onCancel}>
          キャンセル
        </button>
        <button type="submit" className="button primary">
          {initialTask ? "保存する" : "追加する"}
        </button>
      </div>
    </form>
  );
}
