import { useCallback, useEffect, useRef, useState } from "react";
import {
  createTaskId,
  loadTasks,
  saveTasks,
  toErrorMessage,
} from "../lib/taskStorage";
import type { Task, TaskDraft } from "../types";

export type SaveState = "initial" | "saving" | "saved" | "error";

/**
 * タスクの CRUD と JSON ファイルへの永続化をまとめたフック。
 *
 * - マウント時に `appConfigDir()/tasks.json` を読み込む
 * - タスクが変わるたびに自動保存する（書き込みは直列化して順序を保証）
 * - 読み込み直後の保存はスキップし、起動時に不要な書き込みをしない
 */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("initial");

  const hydratedRef = useRef(false);
  const loadedSnapshotRef = useRef<Task[] | null>(null);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let cancelled = false;

    loadTasks()
      .then((loaded) => {
        if (cancelled) {
          return;
        }
        loadedSnapshotRef.current = loaded;
        setTasks(loaded);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(`タスクの読み込みに失敗しました。${toErrorMessage(cause)}`);
        }
      })
      .finally(() => {
        if (!cancelled) {
          hydratedRef.current = true;
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || tasks === loadedSnapshotRef.current) {
      return;
    }

    setSaveState("saving");
    saveQueueRef.current = saveQueueRef.current
      .then(() => saveTasks(tasks))
      .then(() => {
        setSaveState("saved");
      })
      .catch((cause: unknown) => {
        setSaveState("error");
        setError(`タスクの保存に失敗しました。${toErrorMessage(cause)}`);
      });
  }, [tasks]);

  const addTask = useCallback((draft: TaskDraft) => {
    const title = draft.title.trim();
    if (title === "") {
      return;
    }

    const task: Task = {
      id: createTaskId(),
      title,
      notes: draft.notes.trim(),
      priority: draft.priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((previous) => [task, ...previous]);
  }, []);

  const updateTask = useCallback((id: string, draft: TaskDraft) => {
    const title = draft.title.trim();
    if (title === "") {
      return;
    }

    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              title,
              notes: draft.notes.trim(),
              priority: draft.priority,
            }
          : task,
      ),
    );
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    tasks,
    isLoading,
    error,
    saveState,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    clearError,
  };
}
