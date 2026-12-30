import { expect, it } from "vitest";
import { notesToText, taskTitle } from "@/lib/format";

it("пишет ответственного и срок, только если они есть", () => {
  const text = notesToText({
    summary: "Договорились о релизе.",
    tasks: [
      { title: "подготовить макет", assignee: "Аня", due: "до среды", source: null },
      { title: "проверить форму", assignee: null, due: null, source: null },
    ],
  });

  expect(text).toBe(
    "Резюме встречи\nДоговорились о релизе.\n\nЗадачи\n• Аня — подготовить макет (срок: до среды)\n• Проверить форму",
  );
});

it("прямо говорит, что задач не было", () => {
  expect(notesToText({ summary: "Итог", tasks: [] })).toContain("На встрече не обсуждали задачи.");
});

it("ставит заглавную букву только без ответственного", () => {
  const title = (text: string, assignee: string | null) =>
    taskTitle({ title: text, assignee, due: null, source: null });

  expect(title("Подготовить макет", "Аня")).toBe("подготовить макет");
  expect(title("подготовить макет", null)).toBe("Подготовить макет");
  expect(title("ТЗ согласовать", "Аня")).toBe("ТЗ согласовать");
});
