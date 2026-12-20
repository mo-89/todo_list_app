/** 優先度は 1（最高）〜 5（最低）。 */
export const PRIORITIES = [1, 2, 3, 4, 5] as const;

export type Priority = (typeof PRIORITIES)[number];

export const DEFAULT_PRIORITY: Priority = 3;

export const PRIORITY_LABELS: Record<Priority, string> = {
  1: "最高",
  2: "高",
  3: "中",
  4: "低",
  5: "最低",
};

export interface Task {
  id: string;
  /** 必須。前後の空白は保存時に取り除く。 */
  title: string;
  /** 任意の複数行メモ。 */
  notes: string;
  priority: Priority;
  completed: boolean;
  /** ISO 8601 形式の作成日時。 */
  createdAt: string;
}

/** 登録・編集フォームが扱う、ユーザー入力のみのタスク情報。 */
export interface TaskDraft {
  title: string;
  notes: string;
  priority: Priority;
}

export function isPriority(value: unknown): value is Priority {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    PRIORITIES.includes(value as Priority)
  );
}
