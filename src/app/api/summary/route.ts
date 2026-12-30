import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { z } from "zod";
import { allowRequest } from "@/lib/rate-limit";
import { summarizeMeeting } from "@/lib/summarize";
import { MAX_TEXT_LENGTH } from "@/lib/types";

/** Модели нужно время на длинную встречу. */
export const maxDuration = 120;

const NO_TEXT = "Вставьте текст встречи.";

const requestSchema = z.object(
  {
    text: z
      .string(NO_TEXT)
      .max(MAX_TEXT_LENGTH, "Текст слишком длинный. Разделите встречу на части.")
      .refine((text) => text.trim() !== "", NO_TEXT),
  },
  NO_TEXT,
);

export async function POST(request: Request) {
  const body = requestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return errorResponse(400, body.error.issues[0].message);
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("Не задана переменная окружения ANTHROPIC_API_KEY");
    return errorResponse(500, "Сервис ещё не настроен: на сервере нет ключа модели.");
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowRequest(ip)) {
    return errorResponse(429, "Слишком много запросов подряд. Подождите 10 минут и повторите.");
  }

  try {
    return NextResponse.json(await summarizeMeeting(body.data.text));
  } catch (error) {
    console.error("Не удалось обработать встречу:", error);
    return errorResponse(502, describeError(error));
  }
}

function errorResponse(status: number, message: string) {
  return NextResponse.json({ message }, { status });
}

function describeError(error: unknown): string {
  if (error instanceof Anthropic.APIConnectionTimeoutError) {
    return "Модель отвечает слишком долго. Повторите запрос или сократите текст.";
  }
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) {
    return "Сервис обработки сейчас перегружен. Повторите через минуту.";
  }
  return "Не удалось составить резюме. Повторите запрос.";
}
