import { isTauri } from "@tauri-apps/api/core";
import { appConfigDir, join } from "@tauri-apps/api/path";
import { exists, mkdir, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { DEFAULT_PRIORITY, isPriority, type Task } from "../types";

const TASKS_FILE_NAME = "tasks.json";
const WEB_STORAGE_KEY = "todo-list.tasks.v1";

/**
 * Tauri 上では `appConfigDir()/tasks.json` を使う。
 * `npm run dev` でブラウザとして開いた場合だけ localStorage にフォールバックする。
 */
function isDesktopRuntime(): boolean {
  return isTauri();
}

async function tasksFilePath(): Promise<string> {
  return join(await appConfigDir(), TASKS_FILE_NAME);
}

export async function loadTasks(): Promise<Task[]> {
  if (!isDesktopRuntime()) {
    const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
    return raw === null ? [] : parseTasks(raw);
  }

  const path = await tasksFilePath();
  if (!(await exists(path))) {
    return [];
  }
  return parseTasks(await readTextFile(path));
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  const json = `${JSON.stringify(tasks, null, 2)}\n`;

  if (!isDesktopRuntime()) {
    window.localStorage.setItem(WEB_STORAGE_KEY, json);
    return;
  }

  const dir = await appConfigDir();
  if (!(await exists(dir))) {
    await mkdir(dir, { recursive: true });
  }
  await writeTextFile(await tasksFilePath(), json);
}

export function createTaskId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function parseTasks(raw: string): Task[] {
  if (raw.trim() === "") {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("保存データ（tasks.json）の JSON を解析できませんでした。");
  }

  if (!Array.isArray(parsed)) {
    throw new Error("保存データ（tasks.json）がタスクの配列になっていません。");
  }

  // 壊れたエントリは読み飛ばし、読めるタスクだけを復元する。
  return parsed.flatMap((entry) => {
    const task = normalizeTask(entry);
    return task ? [task] : [];
  });
}

function normalizeTask(value: unknown): Task | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title.trim() : "";
  if (title === "") {
    return null;
  }

  const createdAt =
    typeof record.createdAt === "string" && !Number.isNaN(Date.parse(record.createdAt))
      ? new Date(record.createdAt).toISOString()
      : new Date().toISOString();

  return {
    id:
      typeof record.id === "string" && record.id !== ""
        ? record.id
        : createTaskId(),
    title,
    notes: typeof record.notes === "string" ? record.notes : "",
    priority: isPriority(record.priority) ? record.priority : DEFAULT_PRIORITY,
    completed: record.completed === true,
    createdAt,
  };
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  if (error && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") {
      return message;
    }
  }
  return "不明なエラーが発生しました。";
}
