/** Место в исходном тексте: позиции первого символа и символа после последнего. */
export type TextRange = { start: number; end: number };

export type Task = {
  title: string;
  /** null, если ответственного на встрече не назвали */
  assignee: string | null;
  /** null, если срок именно этой задачи не назвали */
  due: string | null;
  /** Фраза, из которой взята задача. null, если сервер не нашёл её в тексте */
  source: TextRange | null;
};

export type MeetingNotes = {
  summary: string;
  tasks: Task[];
};

/** Примерно два часа разговора. */
export const MAX_TEXT_LENGTH = 100_000;
