"use client";

import { useRef, useState } from "react";
import type { MeetingNotes } from "@/lib/types";
import { ResultPane } from "./ResultPane";
import { TranscriptPane } from "./TranscriptPane";

export type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  /** text: та версия текста, по которой составлено резюме */
  | { status: "done"; notes: MeetingNotes; text: string };

export function MeetingApp() {
  const [text, setText] = useState("");
  const [request, setRequest] = useState<RequestState>({ status: "idle" });
  const [activeTask, setActiveTask] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  async function summarize() {
    const controller = new AbortController();
    abortRef.current = controller;
    setActiveTask(null);
    setRequest({ status: "loading" });

    try {
      const notes = await requestNotes(text, controller.signal);
      setRequest({ status: "done", notes, text });
    } catch (error) {
      if (controller.signal.aborted) {
        setRequest({ status: "idle" });
        return;
      }
      const message =
        error instanceof ServerError
          ? error.message
          : "Нет связи с сервером. Проверьте интернет и повторите.";
      setRequest({ status: "error", message });
    }
  }

  function showTaskInText(index: number) {
    setActiveTask(index);
    document.querySelector(`mark[data-tasks~="${index}"]`)?.scrollIntoView({ block: "center" });
  }

  function editText() {
    setActiveTask(null);
    setRequest({ status: "idle" });
  }

  return (
    <main className="workspace">
      <TranscriptPane
        text={text}
        onTextChange={setText}
        request={request}
        activeTask={activeTask}
        onSubmit={summarize}
        onEdit={editText}
      />
      <ResultPane
        request={request}
        activeTask={activeTask}
        onSelectTask={showTaskInText}
        onRetry={summarize}
        onCancel={() => abortRef.current?.abort()}
      />
    </main>
  );
}

/** Сервер ответил ошибкой и прислал понятное сообщение. */
class ServerError extends Error {}

async function requestNotes(text: string, signal: AbortSignal): Promise<MeetingNotes> {
  const response = await fetch("/api/summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new ServerError(data?.message ?? "Сервер не ответил. Повторите запрос.");
  }
  return data;
}
