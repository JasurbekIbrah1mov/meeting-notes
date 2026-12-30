import type { MeetingNotes, Task } from "./types";

/** «Аня — подготовить макет», но «Подготовить макет», если ответственного нет. */
export function taskTitle({ assignee, title }: Task): string {
  const [first = "", second = ""] = title;
  const rest = title.slice(first.length);

  if (!assignee) return first.toUpperCase() + rest;
  // Сокращения вроде «ТЗ» оставляем заглавными
  const isAbbreviation = second !== second.toLowerCase();
  return isAbbreviation ? title : first.toLowerCase() + rest;
}

/** Текст для кнопки «Скопировать»: можно вставить в чат или письмо. */
export function notesToText({ summary, tasks }: MeetingNotes): string {
  const taskLines = tasks.map((task) => {
    const owner = task.assignee ? `${task.assignee} — ` : "";
    const deadline = task.due ? ` (срок: ${task.due})` : "";
    return `• ${owner}${taskTitle(task)}${deadline}`;
  });

  return [
    "Резюме встречи",
    summary,
    "",
    "Задачи",
    ...(taskLines.length > 0 ? taskLines : ["На встрече не обсуждали задачи."]),
  ].join("\n");
}
