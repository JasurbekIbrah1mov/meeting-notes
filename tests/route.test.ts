import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/summary/route";
import { summarizeMeeting } from "@/lib/summarize";
import { MAX_TEXT_LENGTH } from "@/lib/types";

vi.mock("@/lib/summarize", () => ({ summarizeMeeting: vi.fn() }));
const summarize = vi.mocked(summarizeMeeting);

function send(body: unknown, ip = crypto.randomUUID()) {
  return POST(
    new Request("http://localhost/api/summary", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "test");
  vi.spyOn(console, "error").mockImplementation(() => {});
  summarize.mockReset().mockResolvedValue({ summary: "Итог", tasks: [] });
});
afterEach(() => vi.unstubAllEnvs());

describe("POST /api/summary", () => {
  it("возвращает резюме", async () => {
    const response = await send({ text: "Договорились о релизе" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ summary: "Итог", tasks: [] });
  });

  it.each([{ text: "" }, { text: " \n " }, { text: "а".repeat(MAX_TEXT_LENGTH + 1) }, {}, null])(
    "не вызывает модель для неподходящего текста",
    async (body) => {
      const response = await send(body);
      expect(response.status).toBe(400);
      expect((await response.json()).message).toMatch(/^(Вставьте текст|Текст слишком длинный)/);
      expect(summarize).not.toHaveBeenCalled();
    },
  );

  it("при сбое модели отвечает понятным сообщением без деталей", async () => {
    summarize.mockRejectedValue(new Error("secret details"));
    const response = await send({ text: "Встреча" });
    expect(response.status).toBe(502);
    expect((await response.json()).message).toBe("Не удалось составить резюме. Повторите запрос.");
  });

  it("ограничивает число запросов с одного адреса", async () => {
    for (let i = 0; i < 10; i++) expect((await send({ text: "Встреча" }, "1.1.1.1")).status).toBe(200);
    expect((await send({ text: "Встреча" }, "1.1.1.1")).status).toBe(429);
    expect((await send({ text: "Встреча" }, "2.2.2.2")).status).toBe(200);
  });
});
