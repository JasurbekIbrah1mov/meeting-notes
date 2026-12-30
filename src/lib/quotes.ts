import type { TextRange } from "./types";

/**
 * Ищет цитату модели в исходном тексте.
 * Модель иногда меняет пробелы, регистр, кавычки или «ё», поэтому такие
 * различия прощаем. Остальное должно совпасть, иначе возвращаем null.
 */
export function findQuote(text: string, quote: string): TextRange | null {
  const trimmed = quote.trim();
  if (!trimmed) return null;

  const pattern = trimmed
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+")
    .replace(/[её]/gi, "[её]")
    .replace(/["«»“”„]/g, '["«»“”„]')
    .replace(/[-–—]/g, "[-–—]");

  const match = new RegExp(pattern, "iu").exec(text);
  return match ? { start: match.index, end: match.index + match[0].length } : null;
}

export type Segment = {
  text: string;
  /** Номера задач, к которым относится этот кусок текста */
  tasks: number[];
};

/**
 * Режет текст на куски для подсветки. Цитаты могут пересекаться
 * (две задачи в одном предложении), поэтому у куска может быть несколько задач.
 */
export function splitByRanges(text: string, ranges: (TextRange | null)[]): Segment[] {
  const borders = new Set([0, text.length]);
  for (const range of ranges) {
    if (range) borders.add(range.start).add(range.end);
  }

  const points = [...borders].sort((a, b) => a - b);

  return points.slice(0, -1).map((start, i) => {
    const end = points[i + 1];
    const tasks = ranges.flatMap((range, index) =>
      range && range.start <= start && range.end >= end ? [index] : [],
    );
    return { text: text.slice(start, end), tasks };
  });
}
