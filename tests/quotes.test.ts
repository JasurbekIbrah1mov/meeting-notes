import { describe, expect, it } from "vitest";
import { findQuote, splitByRanges } from "@/lib/quotes";

describe("findQuote", () => {
  const text = "Аня: Я ещё подготовлю макет.\nБорис: «Форму» проверю (завтра).";
  const found = (quote: string) => {
    const range = findQuote(text, quote);
    return range && text.slice(range.start, range.end);
  };

  it("находит точную фразу", () => {
    expect(found("подготовлю макет")).toBe("подготовлю макет");
  });

  it("прощает регистр, пробелы, кавычки и ё", () => {
    expect(found("я  еще подготовлю")).toBe("Я ещё подготовлю");
    expect(found('"форму" проверю')).toBe("«Форму» проверю");
  });

  it("не ломается на спецсимволах", () => {
    expect(found("проверю (завтра).")).toBe("проверю (завтра).");
  });

  it("возвращает null, если фразы нет в тексте", () => {
    expect(findQuote(text, "Вера напишет отчёт")).toBeNull();
    expect(findQuote(text, "  ")).toBeNull();
  });
});

describe("splitByRanges", () => {
  it("помечает пересекающиеся цитаты обеими задачами", () => {
    const segments = splitByRanges("абвгде", [{ start: 1, end: 4 }, { start: 3, end: 5 }, null]);

    expect(segments).toEqual([
      { text: "а", tasks: [] },
      { text: "бв", tasks: [0] },
      { text: "г", tasks: [0, 1] },
      { text: "д", tasks: [1] },
      { text: "е", tasks: [] },
    ]);
  });

  it("возвращает весь текст одним куском, если цитат нет", () => {
    expect(splitByRanges("текст", [])).toEqual([{ text: "текст", tasks: [] }]);
  });
});
