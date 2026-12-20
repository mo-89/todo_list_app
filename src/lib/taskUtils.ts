import type { Task } from "../types";

export type StatusFilter = "all" | "active" | "completed";
export type SortMode = "priority" | "created" | "title";

const dateTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? "不明" : dateTimeFormatter.format(date);
}

/**
 * 未完了を先、完了を後に並べたうえで、指定された順序で並べ替える。
 */
export function sortTasks(tasks: Task[], mode: SortMode): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    switch (mode) {
      case "priority":
        if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }
        return b.createdAt.localeCompare(a.createdAt);
      case "title":
        return a.title.localeCompare(b.title, "ja");
      case "created":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
}
